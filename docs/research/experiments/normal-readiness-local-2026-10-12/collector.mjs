import { validateReadiness } from './runtime.mjs';
import { validateObservation } from '../normal-measurement-pilot-prepared-2026-10-12/settle.mjs';
import { admitResidencePair } from '../normal-residency-local-2026-10-12/residency.mjs';
export async function collectQuiescentResidence({
    readReady,
    readFull,
    wait,
    now,
    mode2D,
    onFailure,
}) {
    const started = now(),
        readySamples = [],
        samples = [];
    let lastHost = started,
        lastReady = -Infinity,
        lastFull = -Infinity,
        readyObservations = 0,
        fullObservations = 0,
        maxReadyMs = 0,
        maxFullMs = 0;
    function deadline() {
        const value = now();
        if (!Number.isFinite(value) || value < lastHost)
            throw Error('Invalid monotonic collector clock');
        lastHost = value;
        if (value - started >= 60000)
            throw Error('One 60s readiness/residence deadline exceeded');
    }
    try {
        if (!Number.isFinite(started) || started < 0)
            throw Error('Invalid collector clock');
        for (;;) {
            deadline();
            const ready = await readReady();
            deadline();
            const quiet = validateReadiness(ready, mode2D);
            if (ready.atMs <= lastReady)
                throw Error('Readiness browser clock did not advance');
            lastReady = ready.atMs;
            readyObservations++;
            maxReadyMs = Math.max(maxReadyMs, ready.observerMs);
            if (!quiet) {
                readySamples.length = 0;
                samples.length = 0;
            } else {
                readySamples.push(ready);
                if (readySamples.length > 3) readySamples.shift();
                if (
                    readySamples.length === 3 &&
                    readySamples.at(-1).atMs - readySamples[0].atMs >= 1000
                ) {
                    const full = await readFull();
                    deadline();
                    validateObservation(full, mode2D);
                    if (full.atMs < ready.atMs || full.atMs <= lastFull)
                        throw Error('Full snapshot browser clock changed');
                    lastFull = full.atMs;
                    fullObservations++;
                    maxFullMs = Math.max(maxFullMs, full.observerMs);
                    if (
                        full.processing ||
                        full.fading.length ||
                        full.prefetch.length ||
                        full.active.some((t) => t.status !== 'loaded') ||
                        full.queue.loadKeys.length ||
                        full.queue.buildKeys.length ||
                        full.queue.loading ||
                        full.queue.processingLoad ||
                        full.queue.processingBuild ||
                        [
                            'tasks',
                            'pending',
                            'inFlight',
                            'dispatched',
                            'busyWorkers',
                        ].some((k) => full.workers[k] !== 0)
                    ) {
                        readySamples.length = 0;
                        samples.length = 0;
                        await wait(550);
                        continue;
                    }
                    samples.push(full);
                    if (samples.length > 3) samples.shift();
                    const gate = admitResidencePair(samples, samples);
                    if (gate.residenceMatched)
                        return {
                            samples,
                            readySamples,
                            readyObservations,
                            fullObservations,
                            maxReadyMs,
                            maxFullMs,
                            elapsedMs: lastHost - started,
                            fullResidenceRequired: true,
                            memoryComparisonAdmitted: false,
                            performanceQualified: false,
                        };
                    if (gate.reasons.includes('schema:missing-or-invalid'))
                        throw Error('Invalid complete residence');
                    if (gate.reasons.some((x) => x.endsWith(':work-pending'))) {
                        readySamples.length = 0;
                        samples.length = 0;
                    }
                }
            }
            await wait(550);
        }
    } catch (e) {
        const failure = {
            reason: String(e.stack ?? e),
            readyObservations,
            fullObservations,
            maxReadyMs,
            maxFullMs,
            readySamples,
            samples,
            elapsedMs: Number.isFinite(lastHost - started)
                ? lastHost - started
                : null,
        };
        try {
            await onFailure(failure);
        } catch (recordError) {
            throw new AggregateError(
                [e, recordError],
                'Collector and evidence failure',
                { cause: recordError }
            );
        }
        throw e;
    }
}
