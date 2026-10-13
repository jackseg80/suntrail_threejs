import { admitResidencePair } from '../../normal-residency-local-2026-10-12/residency.mjs';
export function requireNormalFormat(normal, variant) {
    const expected =
        variant === 'reference'
            ? 'bitmapTextures'
            : variant === 'candidate'
              ? 'rgTextures'
              : null;
    const other = expected === 'rgTextures' ? 'bitmapTextures' : 'rgTextures';
    if (
        !expected ||
        !Number.isSafeInteger(normal?.[expected]) ||
        normal[expected] <= 0 ||
        normal[other] !== 0
    )
        throw Error(
            'Visible normal format does not match the installed variant'
        );
}
export function validateObservation(s, mode2D) {
    if (
        s?.schema !== 1 ||
        !Number.isFinite(s.atMs) ||
        !Number.isFinite(s.observerMs) ||
        s.observerMs < 0 ||
        s.observerMs > 5 ||
        s.profile?.mode2D !== mode2D
    )
        throw Error('Invalid observation/mode or snapshot exceeds 5 ms');
    for (const k of ['loadKeys', 'buildKeys'])
        if (!Array.isArray(s.queue?.[k])) throw Error('Missing queue keys');
    for (const k of ['processingLoad', 'processingBuild'])
        if (typeof s.queue?.[k] !== 'boolean')
            throw Error('Missing queue processing flag');
    for (const [owner, keys] of [
        [s.queue, ['loading']],
        [
            s.workers,
            ['tasks', 'pending', 'inFlight', 'dispatched', 'busyWorkers'],
        ],
    ]) {
        for (const k of keys)
            if (!Number.isSafeInteger(owner?.[k]) || owner[k] < 0)
                throw Error('Missing/invalid work counter: ' + k);
    }
    if (typeof s.processing !== 'boolean')
        throw Error('Missing terrain processing flag');
    for (const key of ['active', 'fading', 'prefetch'])
        if (!Array.isArray(s[key])) throw Error('Missing terrain collection');
    if (
        !Array.isArray(s.cache?.entries) ||
        !Array.isArray(s.cache?.pinnedKeys) ||
        !Array.isArray(s.cache?.lru)
    )
        throw Error('Missing cache manifest');
}
export async function collectResidence({ read, wait, now, mode2D, onFailure }) {
    const started = now(),
        samples = [];
    let observations = 0,
        maxObserverMs = 0;
    while (now() - started < 60000) {
        const s = await read();
        validateObservation(s, mode2D);
        maxObserverMs = Math.max(maxObserverMs, s.observerMs);
        observations++;
        samples.push(s);
        if (samples.length > 3) samples.shift();
        const gate = admitResidencePair(samples, samples);
        if (gate.residenceMatched)
            return {
                samples,
                observations,
                maxObserverMs,
                elapsedMs: now() - started,
            };
        if (gate.reasons.includes('schema:missing-or-invalid'))
            throw Error('Invalid residence schema');
        await wait(550);
    }
    await onFailure({ samples, observations, maxObserverMs });
    throw Error(
        'Resident cache/work did not settle within the fixed 60s deadline'
    );
}
