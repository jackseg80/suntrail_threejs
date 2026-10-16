import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { ROOT, runLocalDriver, NATIVE_READINESS } from './driver.mjs';
import { createFixture } from './fixture.mjs';

async function run(faults, action, pass = 'reference-fluidity', timeouts = {}) {
    const name = 'test-' + randomUUID();
    const fixture = await createFixture(name, faults);
    try {
        const report = await runLocalDriver({
            mode: 'local-fixture',
            pass,
            runName: name,
            io: fixture.io,
            timeouts,
        });
        await action(report, fixture);
    } finally {
        for (const folder of fixture.cleanupPaths) {
            const absolute = path.resolve(folder);
            assert(
                absolute.startsWith(path.join(ROOT, 'runs') + path.sep) &&
                    path.basename(absolute).startsWith('test-')
            );
            if (fs.existsSync(absolute))
                fs.rmSync(absolute, { recursive: true });
        }
    }
}

test('whole reference fluidity sequence reaches real offline accounting and exact restoration', async () => {
    await run({}, (report, fixture) => {
        assert.equal(report.status, 'local-reference-sequence-completed');
        assert.deepEqual(
            report.result.analysis.presentations
                .eligiblePresentationCountBounds,
            [2, 3]
        );
        assert.equal(report.result.analysis.traceParsed, false);
        assert.equal(report.result.request.anchors.length, 8);
        assert.equal(report.result.request.window.submissionCount, 2);
        assert.equal(report.result.memoryCollected, false);
        assert(!fixture.io.events.includes('memory'));
        assert(
            fixture.io.events.indexOf('traceFinish') <
                fixture.io.events.indexOf('verify')
        );
        assert(
            fixture.io.events.indexOf('analysis') <
                fixture.io.events.indexOf('cancel')
        );
        assert.deepEqual(fixture.state(), {
            settings: fixture.original,
            unloaded: true,
            closed: true,
            activeTrace: false,
            hookRestored: true,
        });
        assert.equal(report.nativeExecutionReady, false);
        assert.equal(report.methodAdmitted, false);
    });
});

test('memory pass uses actual prepared collector independently from trace and browser window', async () => {
    await run(
        {},
        (report, fixture) => {
            assert.equal(report.status, 'local-reference-sequence-completed');
            assert.equal(report.result.memory.result.rounds.length, 6);
            for (const forbidden of [
                'traceStart',
                'browser',
                'boot',
                'begin',
                'window',
                'end',
                'traceFinish',
                'analysis',
            ])
                assert(!fixture.io.events.includes(forbidden));
            assert.equal(fixture.state().settings, fixture.original);
            assert.equal(report.memoryComparisonAdmitted, false);
        },
        'reference-pss'
    );
});

test('actual last-failure threshold 5.6ms stops before 3D, trace, candidate or analysis', async () => {
    await run({ captureMs: 5.6 }, (report, fixture) => {
        assert.equal(report.status, 'refused');
        assert.equal(report.failure.phase, 'residence2D');
        for (const skipped of [
            'prepared3D',
            'traceStart',
            'analysis',
            'memory',
        ])
            assert(!fixture.io.events.includes(skipped));
        assert.equal(fixture.state().settings, fixture.original);
        assert(report.cleanupCompleted);
    });
});

test('profile mismatch stops before terrain', async () => {
    await run({ profile: true }, (report, fixture) => {
        assert.equal(report.failure.phase, 'profile');
        assert(!fixture.io.events.includes('residence2D'));
        assert.equal(fixture.state().settings, fixture.original);
    });
});

test('bad coverage stops before trace; altered content or submitted camera stops before analysis', async () => {
    for (const faults of [
        { coverage: 0.94 },
        { content: true },
        { scene: true },
    ])
        await run(faults, (report, fixture) => {
            assert.equal(report.status, 'refused');
            assert(!fixture.io.events.includes('analysis'));
            if (faults.coverage)
                assert(!fixture.io.events.includes('traceStart'));
            assert.equal(fixture.state().settings, fixture.original);
            assert(fixture.state().hookRestored);
        });
});

test('errors after trace start always stop owned trace and restore settings', async () => {
    for (const throwAt of [
        'boot',
        'begin',
        'window',
        'end',
        'traceFinish',
        'analysis',
    ])
        await run({ throwAt }, (report, fixture) => {
            assert.equal(report.status, 'refused');
            assert.equal(fixture.state().activeTrace, false);
            assert.equal(fixture.state().hookRestored, true);
            assert.equal(fixture.state().settings, fixture.original);
            assert(
                fixture.io.events.includes('cancel') &&
                    fixture.io.events.includes('close')
            );
        });
});

test('cooperative timeout restores safely and preserves original phase', async () => {
    await run(
        { hang: true },
        (report, fixture) => {
            assert.equal(report.failure.phase, 'window');
            assert.match(report.failure.error.message, /deadline/);
            assert(report.cleanupCompleted);
            assert.equal(fixture.state().settings, fixture.original);
        },
        'reference-fluidity',
        { window: 20 }
    );
});

test('uncooperative timeout refuses restoration while pending mutation could still run', async () => {
    await run(
        { hang: true, uncooperative: true },
        (report, fixture) => {
            assert.equal(report.status, 'refused');
            assert(report.pendingOperationsAtReturn > 0);
            assert(report.cleanupErrors.some((e) => e.phase === 'quiescence'));
            assert(report.cleanupErrors.some((e) => e.phase === 'restore'));
            assert(!fixture.io.events.includes('unload'));
            assert.notEqual(fixture.state().settings, fixture.original);
            assert(fixture.state().closed);
        },
        'reference-fluidity',
        { window: 20, quiescence: 20 }
    );
});

test('unload or unknown settings prevents blind overwrite and still closes resources', async () => {
    for (const faults of [{ throwAt: 'unload' }, { unknownSettings: true }])
        await run(faults, (report, fixture) => {
            assert.equal(report.status, 'refused');
            assert(report.cleanupErrors.some((e) => e.phase === 'restore'));
            assert.notEqual(fixture.state().settings, fixture.original);
            assert(fixture.state().closed);
        });
});

test('primary and cleanup failure are both preserved', async () => {
    await run({ captureMs: 5.6, throwAt: 'cancel' }, (report) => {
        assert.equal(report.failure.phase, 'residence2D');
        assert(report.cleanupErrors.some((e) => e.phase === 'cancel'));
        assert.equal(report.status, 'refused');
    });
});

test('no native, mixed or candidate entry point is reachable before any IO', async () => {
    const io = new Proxy(
        {},
        {
            get() {
                throw Error('IO was touched');
            },
        }
    );
    await assert.rejects(
        runLocalDriver({
            mode: 'native',
            pass: 'reference-fluidity',
            runName: 'not-created',
            io,
        }),
        /No native/
    );
    for (const pass of ['candidate-fluidity', 'mixed-memory-fluidity'])
        await assert.rejects(
            runLocalDriver({
                mode: 'local-fixture',
                pass,
                runName: 'not-created',
                io,
            }),
            /Reference-only/
        );
    assert(Object.values(NATIVE_READINESS).every((v) => v === false));
});

test('a disk error cannot prevent cleanup or erase an original clock-read error', async () => {
    const name = 'test-' + randomUUID(),
        fixture = await createFixture(name, { throwAt: 'boot' });
    const originalWrite = fs.writeFileSync;
    try {
        fs.writeFileSync = function (file, value, ...rest) {
            if (
                typeof file === 'number' &&
                Buffer.isBuffer(value) &&
                value.includes(Buffer.from('"kind": "boot"'))
            )
                throw Error('Injected disk failure for clock subcall');
            return originalWrite.call(this, file, value, ...rest);
        };
        await assert.rejects(
            runLocalDriver({
                mode: 'local-fixture',
                pass: 'reference-fluidity',
                runName: name,
                io: fixture.io,
            }),
            (error) => {
                assert(error instanceof AggregateError);
                const text = JSON.stringify(error.errors, (_, value) =>
                    value instanceof Error
                        ? { message: value.message, errors: value.errors }
                        : value
                );
                assert.match(text, /Injected boot/);
                assert.match(text, /disk failure/);
                return true;
            }
        );
        assert.equal(fixture.state().settings, fixture.original);
        assert(fixture.state().closed && fixture.state().hookRestored);
    } finally {
        fs.writeFileSync = originalWrite;
        for (const folder of fixture.cleanupPaths) {
            const absolute = path.resolve(folder);
            assert(
                absolute.startsWith(path.join(ROOT, 'runs') + path.sep) &&
                    path.basename(absolute).startsWith('test-')
            );
            if (fs.existsSync(absolute))
                fs.rmSync(absolute, { recursive: true });
        }
    }
});
