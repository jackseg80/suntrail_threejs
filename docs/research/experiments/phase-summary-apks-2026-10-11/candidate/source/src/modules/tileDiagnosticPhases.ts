export interface PhaseTrace {
    id: number;
    key: string;
    mode: '2d' | '3d';
    cacheOnly: boolean;
    events: readonly { phase: string }[];
}

export interface TilePhaseSummary {
    enabled: boolean;
    schemaVersion: 1;
    traces: {
        id: number;
        key: string;
        mode: '2d' | '3d';
        cacheOnly: boolean;
        phaseMask: number;
    }[];
}

/** Detached admission evidence only; no cache/environment/resource or historical-trace reads. */
export function summarizeTilePhases(
    traces: ReadonlyMap<number, PhaseTrace>,
    traceIds: readonly number[],
    enabled: boolean
): TilePhaseSummary {
    if (
        !Array.isArray(traceIds) ||
        traceIds.length > 128 ||
        traceIds.some((id) => !Number.isSafeInteger(id) || id < 1) ||
        new Set(traceIds).size !== traceIds.length
    ) {
        throw new Error('Bounded unique trace IDs required');
    }
    if (!enabled) return { enabled: false, schemaVersion: 1, traces: [] };
    const bits: Record<string, number> = {
        'load-started': 1,
        'memory-cache-hit': 2,
        'worker-dispatched': 4,
        'worker-completed': 8,
        failed: 16,
        disposed: 32,
    };
    return {
        enabled: true,
        schemaVersion: 1,
        traces: traceIds.map((id) => {
            const trace = traces.get(id);
            if (!trace || trace.id !== id) {
                throw new Error('Exact live trace required');
            }
            if (trace.events.length > 256) {
                throw new Error('Bounded selected phase history required');
            }
            let phaseMask = 0;
            for (const event of trace.events)
                phaseMask |= bits[event.phase] ?? 0;
            return {
                id,
                key: trace.key,
                mode: trace.mode,
                cacheOnly: trace.cacheOnly,
                phaseMask,
            };
        }),
    };
}
