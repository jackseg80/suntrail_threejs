import { parseFailureTelemetry } from '../normal-cache-diagnostic-pilot-local-2026-10-13/pilot/failure-telemetry.mjs';
// Inert host adapter; only the authorized driver injects a device connection.
import { decodeSnapshot } from './decode.mjs';
import { decodeFingerprint } from '../normal-capture-local-2026-10-13/decode.mjs';
export function createCaptureReaders({ evaluate, record, now }) {
    let sequence = 0;
    async function read(kind, fn, decode) {
        if (++sequence > 1000)
            throw Error('Raw transport observation bound exceeded');
        const name = 'raw-' + kind + '-' + sequence,
            receipt = {
                kind,
                raw: null,
                remoteRoundTripHostMs: null,
                jsonSizeHostMs: null,
                hostDecodeMs: null,
                transportBytes: null,
                decoded: false,
                nativeSerializationCostQualified: false,
                phoneBudgetScope: 'synchronous-raw-capture',
            };
        let result;
        try {
            const before = now();
            receipt.raw = await evaluate(fn);
            const arrived = now();
            const text = JSON.stringify(receipt.raw),
                sized = now();
            receipt.remoteRoundTripHostMs = arrived - before;
            receipt.jsonSizeHostMs = sized - arrived;
            if (typeof text !== 'string') throw Error('Missing raw transport');
            receipt.transportBytes = Buffer.byteLength(text);
            if (receipt.transportBytes > 4 * 1024 * 1024)
                throw Error('Raw transport 4MiB bound exceeded');
            result = decode ? decode(receipt.raw) : receipt.raw;
            const ended = now();
            receipt.hostDecodeMs = decode ? ended - sized : null;
            if (
                [before, arrived, sized, ended].some(
                    (n) => !Number.isFinite(n)
                ) ||
                before < 0 ||
                arrived < before ||
                sized < arrived ||
                ended < sized
            )
                throw Error('Invalid raw transport host clock');
            receipt.decoded = !!decode;
        } catch (e) {
            receipt.failure = String(e.stack ?? e);
            receipt.failureTelemetry = parseFailureTelemetry(receipt.failure);
            try {
                await record(name, receipt);
            } catch (recordError) {
                throw new AggregateError(
                    [e, recordError],
                    'Raw read and evidence failure',
                    { cause: recordError }
                );
            }
            throw e;
        }
        await record(name, receipt);
        return result;
    }
    return {
        raw: () =>
            read(
                'snapshot',
                () => window.__residencyDiagnostic.snapshot(),
                null
            ),
        residence: () =>
            read(
                'snapshot',
                () => window.__residencyDiagnostic.snapshot(),
                decodeSnapshot
            ),
        fingerprint: () =>
            read(
                'fingerprint',
                () => window.__residencyDiagnostic.fingerprint(),
                decodeFingerprint
            ),
    };
}
