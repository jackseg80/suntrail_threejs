import assert from 'node:assert/strict';
import { admitResidencePair } from '../../normal-residency-local-2026-10-12/residency.mjs';
export function requireCompleteResidence(value, mode2D) {
    assert(
        Number.isSafeInteger(value.fullObservations) &&
            value.fullObservations >= 3 &&
            value.fullObservations <= 110
    );
    assert.equal(value.samples.length, 3);
    assert.equal(value.captures.length, value.fullObservations);
    assert(
        Number.isFinite(value.elapsedMs) &&
            value.elapsedMs >= 0 &&
            value.elapsedMs < 60000
    );
    assert(
        Number.isFinite(value.maxFullMs) &&
            value.maxFullMs >= 0 &&
            value.maxFullMs <= 5
    );
    assert(value.samples.every((s) => s.profile.mode2D === mode2D));
    assert(
        value.captures.every(
            (c) =>
                c.decoded &&
                Number.isFinite(c.canonicalizationHostMs) &&
                c.canonicalizationHostMs >= 0
        )
    );
    const admitted = admitResidencePair(value.samples, value.samples);
    assert(admitted.residenceMatched, JSON.stringify(admitted));
    return admitted;
}

export const requireComplete2D = (value) =>
    requireCompleteResidence(value, true);
