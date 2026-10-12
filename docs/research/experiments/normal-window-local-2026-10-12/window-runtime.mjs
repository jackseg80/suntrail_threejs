export function createWindowClock({ epoch, now = () => performance.now() }) {
    if (typeof epoch !== 'string' || !epoch || epoch.length > 128)
        throw new Error('Clock epoch required');
    let active = null,
        lastRead = -1;
    function stamp() {
        const value = now();
        if (!Number.isFinite(value) || value < 0 || value < lastRead)
            throw new Error('Invalid monotonic browser clock');
        lastRead = value;
        return value;
    }
    function sample() {
        return { epoch, clock: 'performance.now', nowMs: stamp() };
    }
    function restore(ctx) {
        if (ctx.scene.onBeforeRender !== ctx.hook) {
            ctx.faults++;
            return false;
        }
        if (ctx.descriptor)
            Object.defineProperty(ctx.scene, 'onBeforeRender', ctx.descriptor);
        else delete ctx.scene.onBeforeRender;
        return true;
    }
    return {
        sample,
        begin({ scene, renderer, camera }) {
            if (active) throw new Error('Measurement window already active');
            if (
                !scene ||
                !renderer ||
                !camera ||
                typeof scene.onBeforeRender !== 'function'
            )
                throw new Error('Actual render owners required');
            const descriptor = Object.getOwnPropertyDescriptor(
                    scene,
                    'onBeforeRender'
                ),
                original = scene.onBeforeRender;
            const ctx = {
                scene,
                renderer,
                camera,
                descriptor,
                original,
                startMs: stamp(),
                submissions: 0,
                firstSubmissionMs: null,
                lastSubmissionMs: null,
                faults: 0,
            };
            ctx.hook = function (r, s, c, g, m, group) {
                try {
                    original.call(this, r, s, c, g, m, group);
                    if (active !== ctx) return;
                    if (r !== renderer || s !== scene || c !== camera)
                        throw new Error('Measurement render owner drift');
                    const t = stamp();
                    if (ctx.submissions >= 1000000)
                        throw new Error('Submission counter bound exceeded');
                    ctx.firstSubmissionMs ??= t;
                    ctx.lastSubmissionMs = t;
                    ctx.submissions++;
                } catch (e) {
                    ctx.faults++;
                    throw e;
                }
            };
            Object.defineProperty(scene, 'onBeforeRender', {
                value: ctx.hook,
                writable: true,
                configurable: true,
                enumerable: descriptor?.enumerable ?? true,
            });
            active = ctx;
            return { epoch, clock: 'performance.now', startMs: ctx.startMs };
        },
        end() {
            if (!active) throw new Error('No active measurement window');
            const ctx = active;
            let endMs;
            try {
                endMs = stamp();
            } finally {
                active = null;
                restore(ctx);
            }
            return {
                epoch,
                clock: 'performance.now',
                startMs: ctx.startMs,
                endMs,
                submissionCount: ctx.submissions,
                firstSubmissionMs: ctx.firstSubmissionMs,
                lastSubmissionMs: ctx.lastSubmissionMs,
                faults: ctx.faults,
                completed:
                    ctx.faults === 0 &&
                    ctx.submissions > 0 &&
                    endMs > ctx.startMs,
                countsPresentedFrames: false,
                performanceQualified: false,
            };
        },
        cancel() {
            if (!active) return { cancelled: false };
            const ctx = active;
            active = null;
            return { cancelled: true, hookRestored: restore(ctx) };
        },
    };
}
