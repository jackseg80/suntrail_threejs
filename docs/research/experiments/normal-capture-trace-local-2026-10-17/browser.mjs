import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { captureMarked } from './call.mjs';
import { combinedFailure } from './failures.mjs';
const root =
    'outputs/progressive-terrain/normal-capture-trace-local-2026-10-17';
if (
    [
        'capture-reservation.json',
        'call.json',
        'capture.trace.json',
        'collection.json',
        'collection-failure.json',
        'cleanup.json',
    ].some((name) => fs.existsSync(root + '/' + name))
)
    throw Error('This one-shot fixture has already been consumed');
fs.writeFileSync(
    root + '/capture-reservation.json',
    JSON.stringify({ oneShot: true, phoneAccess: false }) + '\n',
    { flag: 'wx' }
);
const main = process.cwd();
const dir = path.resolve(
    'outputs/progressive-terrain/normal-reference-capture-wiring-local-2026-10-17/qualified-web-reference/dist'
);
const manifestFile = path.resolve(dir, '../manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestFile));
const sha = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
for (const file of manifest.files)
    assert.equal(sha(fs.readFileSync(dir + '/' + file.file)), file.sha256);
const save = (name, value) =>
    fs.writeFileSync(
        root + '/' + name + '.json',
        JSON.stringify(value, null, 2) + '\n',
        { flag: 'wx' }
    );
const server = http.createServer((req, res) => {
    const file = path.resolve(
        dir,
        decodeURIComponent(
            new URL(req.url, 'http://localhost').pathname
        ).replace(/^\//, '') || 'app.html'
    );
    if (
        !file.startsWith(dir + path.sep) ||
        !fs.existsSync(file) ||
        !fs.statSync(file).isFile()
    ) {
        res.writeHead(404);
        res.end();
        return;
    }
    res.setHeader(
        'Content-Type',
        file.endsWith('.html')
            ? 'text/html'
            : file.endsWith('.js')
              ? 'application/javascript'
              : file.endsWith('.css')
                ? 'text/css'
                : 'application/octet-stream'
    );
    res.end(fs.readFileSync(file));
});
let browser,
    context,
    session,
    stream,
    started = false,
    ended = false,
    startAttempted = false,
    primary = null;
const cleanupFailures = [];
const errors = [],
    chunks = [];
let bytes = 0,
    reads = 0,
    call = null,
    completion;
const label =
    'suntrail-capture-local-reference-' + crypto.randomBytes(6).toString('hex');
const deadlines = [];
async function limited(promise, ms, label) {
    let timer;
    try {
        return await Promise.race([
            promise,
            new Promise((_, reject) => {
                timer = setTimeout(
                    () => reject(Error('Deadline ' + label)),
                    ms
                );
                deadlines.push(timer);
            }),
        ]);
    } finally {
        clearTimeout(timer);
    }
}
try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({
        headless: true,
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
    context = await browser.newContext({ serviceWorkers: 'block' });
    await context.route('**/*', (route) =>
        route
            .request()
            .url()
            .startsWith(base + '/')
            ? route.continue()
            : route.abort()
    );
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(base + '/app.html?mode=test');
    await page.waitForFunction(() =>
        Boolean(window.__residencyDiagnostic?.view)
    );
    session = await context.newCDPSession(page);
    const complete = new Promise((resolve) =>
        session.once('Tracing.tracingComplete', resolve)
    );
    // This browser belongs entirely to this fixture; no user tracing session is touched.
    startAttempted = true;
    await limited(
        session.send('Tracing.start', {
            tracingBackend: 'chrome',
            transferMode: 'ReturnAsStream',
            streamFormat: 'json',
            streamCompression: 'none',
            traceConfig: {
                recordMode: 'recordUntilFull',
                traceBufferSizeInKb: 4096,
                enableSampling: false,
                enableSystrace: false,
                includedCategories: [
                    'blink.user_timing',
                    'devtools.timeline',
                    'v8',
                    'toplevel',
                ],
            },
        }),
        1000,
        'trace-start'
    );
    started = true;
    const began = Date.now();
    call = await limited(
        page.evaluate(captureMarked, label),
        1000,
        'single-capture'
    );
    save('call', call);
    await limited(session.send('Tracing.end'), 1000, 'trace-end');
    ended = true;
    completion = await limited(complete, 5000, 'trace-complete');
    if (
        completion.dataLossOccurred !== false ||
        !completion.stream ||
        completion.traceFormat !== 'json' ||
        completion.streamCompression !== 'none'
    )
        throw Error('Trace loss/format unknown or stream missing');
    stream = completion.stream;
    while (true) {
        if (++reads > 80 || Date.now() - began > 10000)
            throw Error('Trace stream time/read limit');
        const part = await limited(
            session.send('IO.read', { handle: stream, size: 65536 }),
            1000,
            'stream-read'
        );
        const chunk = Buffer.from(
            part.data,
            part.base64Encoded ? 'base64' : 'utf8'
        );
        bytes += chunk.length;
        if (bytes > 4 * 1024 * 1024) throw Error('Trace byte limit');
        chunks.push(chunk);
        if (part.eof) break;
    }
    await limited(
        session.send('IO.close', { handle: stream }),
        1000,
        'stream-close'
    );
    stream = null;
    const trace = Buffer.concat(chunks);
    fs.writeFileSync(root + '/capture.trace.json', trace, { flag: 'wx' });
    const parsed = JSON.parse(trace.toString('utf8'));
    const markers = parsed.traceEvents.filter(
        (event) =>
            event.name === label + '-start' || event.name === label + '-end'
    );
    const withCPU = parsed.traceEvents.filter(
        (event) => event.tts !== undefined || event.tdur !== undefined
    );
    save('raw-inventory', {
        markers,
        traceEvents: parsed.traceEvents.length,
        eventsWithThreadClock: withCPU.length,
        threadClockExamples: withCPU.slice(0, 4),
        eventNames: [...new Set(parsed.traceEvents.map((e) => e.name))].slice(
            0,
            120
        ),
    });
    assert.deepEqual(errors, []);
    save('collection', {
        label,
        completion,
        bytes,
        reads,
        traceSHA256: sha(trace),
        browserVersion: browser.version(),
        appManifest: {
            file: path.relative(main, manifestFile).replaceAll(path.sep, '/'),
            sha256: sha(fs.readFileSync(manifestFile)),
        },
        singleCaptureOnly: true,
        clockOverridden: false,
        appRebuilt: false,
        syntheticCacheEmpty: call.value?.cache.entries.length === 0,
        eventsWithThreadClock: withCPU.length,
        phoneAccess: false,
        nativeExecutionReady: false,
        performanceQualified: false,
    });
    console.log(
        JSON.stringify({
            traceBytes: bytes,
            events: parsed.traceEvents.length,
            markers: markers.map((e) => ({
                name: e.name,
                ph: e.ph,
                pid: e.pid,
                tid: e.tid,
                ts: e.ts,
            })),
            eventsWithThreadClock: withCPU.length,
        })
    );
} catch (error) {
    primary = error;
    try {
        if (chunks.length)
            fs.writeFileSync(
                root + '/capture.partial.bin',
                Buffer.concat(chunks),
                { flag: 'wx' }
            );
        save('collection-failure', {
            error: String(error.stack ?? error),
            started,
            ended,
            stream,
            bytes,
            reads,
            callRecorded: call !== null,
            phoneAccess: false,
        });
    } catch (preservationError) {
        primary = new AggregateError(
            [error, preservationError],
            'Collection and preservation failed',
            { cause: preservationError }
        );
    }
} finally {
    if (session && startAttempted && !ended)
        try {
            await limited(session.send('Tracing.end'), 1000, 'cleanup-end');
        } catch (error) {
            cleanupFailures.push(error);
        }
    if (session && stream)
        try {
            await limited(
                session.send('IO.close', { handle: stream }),
                1000,
                'cleanup-stream'
            );
        } catch (error) {
            cleanupFailures.push(error);
        }
    if (session)
        try {
            await session.detach();
        } catch (error) {
            cleanupFailures.push(error);
        }
    if (context)
        try {
            await context.close();
        } catch (error) {
            cleanupFailures.push(error);
        }
    if (browser)
        try {
            await browser.close();
        } catch (error) {
            cleanupFailures.push(error);
        }
    if (server.listening)
        try {
            await new Promise((resolve) => server.close(resolve));
        } catch (error) {
            cleanupFailures.push(error);
        }
    for (const timer of deadlines) clearTimeout(timer);
    try {
        save('cleanup', {
            failures: cleanupFailures.map((e) => String(e)),
            browserAndContextClosed: cleanupFailures.length === 0,
            ownedProfileOnly: true,
        });
    } catch (error) {
        cleanupFailures.push(error);
    }
}
const finalFailure = combinedFailure(primary, cleanupFailures);
if (finalFailure) throw finalFailure;
