// Host adapter; transport and decoding stay inside the original 60s deadline.
import { collectQuiescentResidence } from '../normal-readiness-local-2026-10-12/collector.mjs';
import { decodeSnapshot } from './decode.mjs';
export async function collectCapturedResidence(options) {
    const captures = [],
        decodeNow = options.decodeNow ?? (() => performance.now());
    const result = await collectQuiescentResidence({
        ...options,
        readFull: async () => {
            if (captures.length >= 110)
                throw Error('Raw capture evidence bound exceeded');
            const raw = await options.readRaw();
            const receipt = {
                raw,
                canonicalizationHostMs: null,
                decoded: false,
            };
            captures.push(receipt);
            const start = decodeNow(),
                canonical = decodeSnapshot(raw),
                end = decodeNow();
            if (!Number.isFinite(start) || !Number.isFinite(end) || end < start)
                throw Error('Invalid host canonicalization clock');
            receipt.canonicalizationHostMs = end - start;
            receipt.decoded = true;
            return canonical;
        },
        onFailure: (failure) =>
            options.onFailure({
                ...failure,
                captures,
                canonicalizationLocation: 'host',
                phoneBudgetScope: 'synchronous-raw-capture',
            }),
    });
    return {
        ...result,
        captures,
        canonicalizationLocation: 'host',
        phoneBudgetScope: 'synchronous-raw-capture',
        nativeControlCostQualified: false,
    };
}
