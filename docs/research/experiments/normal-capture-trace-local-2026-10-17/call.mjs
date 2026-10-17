// Browser-side one-shot wrapper; no snapshot implementation or clock override.
export function captureMarked(label) {
    if (!/^suntrail-capture-local-[a-z0-9-]{1,48}$/.test(label))
        throw Error('Owned bounded capture label required');
    const start = label + '-start',
        end = label + '-end';
    if (
        performance.getEntriesByName(start).length ||
        performance.getEntriesByName(end).length
    )
        throw Error('Capture label already used');
    const bridge = globalThis.__residencyDiagnostic;
    if (
        typeof bridge?.snapshot !== 'function' ||
        bridge.view?.revision !== 'camera-scratch-checks-v1'
    )
        throw Error('Qualified reference bridge missing');
    let value = null,
        failure = null,
        markerFailure = null;
    performance.mark(start);
    try {
        value = bridge.snapshot();
    } catch (error) {
        failure = {
            name: error.name,
            message: String(error.message),
            details: error.details ?? null,
        };
    } finally {
        try {
            performance.mark(end);
        } catch (error) {
            markerFailure = {
                name: error.name,
                message: String(error.message),
            };
        }
    }
    return {
        label,
        value,
        failure,
        markerFailure,
        internalElapsedMs:
            value?.observerMs ?? failure?.details?.elapsedMs ?? null,
        markerEntries: performance
            .getEntriesByName(start)
            .concat(performance.getEntriesByName(end))
            .map((entry) => ({
                name: entry.name,
                startTime: entry.startTime,
                entryType: entry.entryType,
            })),
        performanceQualified: false,
        nativeCostAdmitted: false,
    };
}
