const phases = [
    'cache',
    'active',
    'fading',
    'queue',
    'workers',
    'prefetch',
    'metadata',
];
const allowed = [
    'code',
    'phase',
    'elapsedMs',
    'phases',
    'budgetMs',
    'cacheEntryCount',
    'activeCount',
    'fadingCount',
    'completeSnapshotAdmitted',
];
export function parseFailureTelemetry(message) {
    const text = String(message),
        needle = 'RESIDENCE_BUDGET ',
        start = text.indexOf(needle);
    if (start < 0) return { kind: 'other', details: null, complete: false };
    const line = text.slice(start + needle.length).split('\n', 1)[0];
    if (line.length > 4096)
        return {
            kind: 'invalid-budget',
            details: null,
            complete: false,
            reason: 'payload-bound',
        };
    let value;
    try {
        value = JSON.parse(line);
    } catch {
        return {
            kind: 'invalid-budget',
            details: null,
            complete: false,
            reason: 'json',
        };
    }
    const finite = (n) => Number.isFinite(n) && n >= 0;
    if (
        !value ||
        Array.isArray(value) ||
        Object.keys(value).some((k) => !allowed.includes(k)) ||
        value.code !== 'RESIDENCE_BUDGET' ||
        value.phase !== 'total' ||
        value.budgetMs !== 5 ||
        !finite(value.elapsedMs) ||
        value.elapsedMs <= 5 ||
        !value.phases ||
        Object.keys(value.phases).length !== 7 ||
        !phases.every((k) => finite(value.phases[k]))
    )
        return {
            kind: 'invalid-budget',
            details: null,
            complete: false,
            reason: 'cost-contract',
        };
    if (
        ![
            'cacheEntryCount',
            'activeCount',
            'fadingCount',
            'completeSnapshotAdmitted',
        ].some((k) => Object.hasOwn(value, k))
    )
        return { kind: 'legacy-budget', details: value, complete: false };
    const bounded = (n, limit) =>
        Number.isSafeInteger(n) && n >= 0 && n <= limit;
    if (
        !bounded(value.cacheEntryCount, 512) ||
        !bounded(value.activeCount, 128) ||
        !bounded(value.fadingCount, 128) ||
        value.completeSnapshotAdmitted !== false
    )
        return {
            kind: 'invalid-budget',
            details: null,
            complete: false,
            reason: 'count-contract',
        };
    return { kind: 'budget-telemetry', details: value, complete: true };
}
