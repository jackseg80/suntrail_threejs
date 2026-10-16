import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { BrowserClockReader, Evidence } from './reader.mjs';
import { collectAnchors } from '../normal-window-local-2026-10-12/collector.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
if (process.argv[2] && process.argv[2] !== 'final')
    throw new Error('Exact final run or initial run required');
const target = path.join(
    root,
    process.argv[2] === 'final'
        ? 'installed-browser-final'
        : 'installed-browser'
);
fs.mkdirSync(target);
const profile = fs.mkdtempSync(path.join(root, 'browser-temp-'));
const runtime = fs.readFileSync(
    path.resolve(root, '../normal-window-local-2026-10-12/window-runtime.mjs')
);
const server = http.createServer((req, res) => {
    res.setHeader(
        'Content-Type',
        req.url === '/window-runtime.mjs'
            ? 'application/javascript'
            : 'text/html'
    );
    res.end(
        req.url === '/window-runtime.mjs'
            ? runtime
            : '<!doctype html><title>Owned clock fixture</title><script type="module">import {createWindowClock} from "/window-runtime.mjs"; globalThis.__residencyDiagnostic={clock:createWindowClock({epoch:"installed-browser-fixture"})};</script>'
    );
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
let context, reader;
try {
    context = await chromium.launchPersistentContext(profile, {
        headless: true,
        serviceWorkers: 'block',
        args: [
            '--remote-debugging-port=0',
            '--remote-debugging-address=127.0.0.1',
        ],
    });
    const url = `http://127.0.0.1:${server.address().port}/app.html?mode=test`;
    await context.route('**/*', (route) =>
        new URL(route.request().url()).origin === new URL(url).origin
            ? route.continue()
            : route.abort()
    );
    const page = context.pages()[0],
        errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    await page.waitForFunction(
        () => globalThis.__residencyDiagnostic?.clock?.sample
    );
    const session = await context.newCDPSession(page),
        contexts = [];
    session.on('Runtime.executionContextCreated', (event) =>
        contexts.push(event.context)
    );
    const tree = await session.send('Page.getFrameTree');
    await session.send('Runtime.enable');
    const defaultContext = contexts.find(
        (c) =>
            c.auxData?.isDefault &&
            c.auxData.frameId === tree.frameTree.frame.id
    );
    assert(defaultContext?.uniqueId);
    const port = fs
        .readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8')
        .split('\n')[0];
    const targets = await (
        await fetch(`http://127.0.0.1:${port}/json/list`)
    ).json();
    const pageTarget = targets.find((t) => t.type === 'page' && t.url === url);
    assert(pageTarget?.webSocketDebuggerUrl);
    const expected = {
        url,
        epoch: 'installed-browser-fixture',
        frameId: tree.frameTree.frame.id,
        uniqueContextId: defaultContext.uniqueId,
    };
    await session.detach();
    reader = new BrowserClockReader({
        endpoint: pageTarget.webSocketDebuggerUrl,
        expected,
        evidence: new Evidence(path.join(target, 'evidence')),
    });
    await reader.open();
    const first = await reader.read(),
        second = await reader.read();
    assert(first.nowMs <= second.nowMs && first.epoch === expected.epoch);
    const anchors = [];
    for (const phase of ['before', 'after'])
        anchors.push(
            ...(await collectAnchors({
                phase,
                hostClockId: reader.host.hostClockId,
                epoch: expected.epoch,
                bootId: 'synthetic-boot',
                io: {
                    hostNowNs: reader.host.hostNowNs,
                    readBrowser: () => reader.read(),
                    readBoot: async () => ({
                        bootId: 'synthetic-boot',
                        raw: '1.00 2.00',
                    }),
                },
            }))
        );
    assert.equal(anchors.length, 8);
    assert(anchors.every((a) => a.hostClockId === reader.host.hostClockId));
    await page.reload();
    await page.waitForFunction(
        () => globalThis.__residencyDiagnostic?.clock?.sample
    );
    let reloadedRefused = false;
    try {
        await reader.read();
    } catch {
        reloadedRefused = true;
    }
    assert(reloadedRefused);
    assert.deepEqual(errors, []);
    const report = {
        realInstalledChromium: true,
        minimalOwnedFixtureOnly: true,
        originalWindowRuntimeSHA256: crypto
            .createHash('sha256')
            .update(runtime)
            .digest('hex'),
        first,
        second,
        anchors,
        reloadedDocumentWithSameEpochRefused: reloadedRefused,
        pageErrors: errors,
        physicalClockBoundsQualified: false,
        AndroidBootSamplesSynthetic: true,
        nativeExecutionReady: false,
        performanceQualified: false,
        memoryComparisonAdmitted: false,
        phoneAccess: false,
    };
    fs.writeFileSync(
        path.join(target, 'result.json'),
        JSON.stringify(report, null, 2) + '\n',
        { flag: 'wx' }
    );
    console.log(
        JSON.stringify({
            realInstalledChromium: true,
            anchors: anchors.length,
            reloadedRefused,
            nativeExecutionReady: false,
        })
    );
} finally {
    reader?.close();
    await context?.close();
    await new Promise((resolve) => server.close(resolve));
    const absolute = path.resolve(profile);
    assert(
        absolute.startsWith(root + path.sep) &&
            path.basename(absolute).startsWith('browser-temp-')
    );
    fs.rmSync(absolute, { recursive: true });
}
