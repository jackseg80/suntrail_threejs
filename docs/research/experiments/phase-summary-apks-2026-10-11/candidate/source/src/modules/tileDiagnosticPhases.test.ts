import { describe, expect, it, vi } from 'vitest';
import { summarizeTilePhases, type PhaseTrace } from './tileDiagnosticPhases';

const make = (
    id: number,
    phases = ['created', 'load-started']
): PhaseTrace => ({
    id,
    key: String(id),
    mode: '2d',
    cacheOnly: false,
    events: phases.map((phase) => ({ phase })),
});
describe('bounded phase summary', () => {
    it('does not expose stale trace data when disabled', () => {
        const traces = new Map([[1, make(1)]]);
        expect(summarizeTilePhases(traces, [1], false)).toEqual({
            enabled: false,
            schemaVersion: 1,
            traces: [],
        });
    });
    it('requires unique bounded positive safe IDs', () => {
        for (const ids of [
            [0],
            [NaN],
            [1.5],
            [1, 1],
            [Infinity],
            Array.from({ length: 129 }, (_, i) => i + 1),
        ]) {
            expect(() => summarizeTilePhases(new Map(), ids, true)).toThrow(
                /unique trace IDs/
            );
        }
    });
    it('fails closed for missing or mismatched trace identities', () => {
        expect(() => summarizeTilePhases(new Map(), [1], true)).toThrow(
            /Exact live trace/
        );
        expect(() =>
            summarizeTilePhases(new Map([[1, make(2)]]), [1], true)
        ).toThrow(/Exact live trace/);
    });
    it('bounds selected event histories without returning a partial summary', () => {
        const traces = new Map([
            [1, make(1, Array(256).fill('load-started'))],
            [2, make(2, Array(257).fill('created'))],
        ]);
        expect(summarizeTilePhases(traces, [1], true).traces[0].phaseMask).toBe(
            1
        );
        expect(() => summarizeTilePhases(traces, [1, 2], true)).toThrow(
            /selected phase history/
        );
    });
    it('preserves phase decisions for all 64 relevant event combinations', () => {
        const phases = [
            'load-started',
            'memory-cache-hit',
            'worker-dispatched',
            'worker-completed',
            'failed',
            'disposed',
        ];
        for (let mask = 0; mask < 64; mask++) {
            const seen = phases.filter((_, i) => mask & (1 << i));
            const trace = make(1, ['created', ...seen, 'resource-read']);
            const compact = summarizeTilePhases(
                new Map([[1, trace]]),
                [1],
                true
            ).traces[0].phaseMask;
            const legacy =
                seen.includes('failed') || seen.includes('disposed')
                    ? 'reject'
                    : seen.includes('worker-completed') ||
                        seen.includes('memory-cache-hit')
                      ? 'buildWaiting'
                      : seen.includes('worker-dispatched')
                        ? 'workers'
                        : seen.includes('load-started')
                          ? 'preparing'
                          : 'queued';
            const current =
                compact & 48
                    ? 'reject'
                    : compact & 10
                      ? 'buildWaiting'
                      : compact & 4
                        ? 'workers'
                        : compact & 1
                          ? 'preparing'
                          : 'queued';
            expect(current).toBe(legacy);
        }
    });
    it('uses exactly the requested map lookups and ignores 1955 historical entries', () => {
        const traces = new Map<number, PhaseTrace>();
        for (let id = 1; id <= 2000; id++) {
            const trace = make(id);
            if (id > 45)
                Object.defineProperty(trace, 'events', {
                    get() {
                        throw new Error('Historical entry read');
                    },
                });
            traces.set(id, trace);
        }
        const get = vi.spyOn(traces, 'get');
        const ids = Array.from({ length: 45 }, (_, i) => i + 1);
        expect(summarizeTilePhases(traces, ids, true).traces).toHaveLength(45);
        expect(get).toHaveBeenCalledTimes(45);
        expect(get.mock.calls.map(([id]) => id)).toEqual(ids);
    });
    it('does not read resources and returns detached scalar data', () => {
        const trace = make(1);
        Object.defineProperty(trace, 'resources', {
            get() {
                throw new Error('Resource read');
            },
        });
        const traces = new Map([[1, trace]]);
        const compact = summarizeTilePhases(traces, [1], true);
        compact.traces[0].phaseMask = 63;
        compact.traces[0].key = 'changed';
        expect(summarizeTilePhases(traces, [1], true).traces[0]).toMatchObject({
            phaseMask: 1,
            key: '1',
        });
        expect(trace.events).toHaveLength(2);
    });
    it('preserves input order, mode and cache-only provenance', () => {
        const traces = new Map([
            [1, make(1)],
            [2, { ...make(2), mode: '3d' as const, cacheOnly: true }],
        ]);
        expect(
            summarizeTilePhases(traces, [2, 1], true).traces.map((t) => [
                t.id,
                t.mode,
                t.cacheOnly,
            ])
        ).toEqual([
            [2, '3d', true],
            [1, '2d', false],
        ]);
    });
});
