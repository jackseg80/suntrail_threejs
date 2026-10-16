// Self-contained functions: usable via page.evaluate on a neutral owned document.
export function applyPreparedProfile(plan, storage = localStorage) {
    if (
        plan?.schema !== 1 ||
        plan.key !== 'suntrail_settings' ||
        plan.settingsVersion !== '5.10.0' ||
        !(plan.originalRaw === null || typeof plan.originalRaw === 'string') ||
        typeof plan.preparedRaw !== 'string'
    )
        throw Error('Invalid settings plan');
    const value = JSON.parse(plan.preparedRaw);
    if (
        value?.version !== plan.settingsVersion ||
        value.PERFORMANCE_PRESET !== 'balanced' ||
        value.MAP_SOURCE !== 'swisstopo' ||
        value.LAST_ZOOM !== 14 ||
        value.IS_2D_MODE !== true
    )
        throw Error('Invalid prepared settings');
    if (storage.getItem(plan.key) !== plan.originalRaw)
        throw Error('Settings changed before preparation');
    try {
        storage.setItem(plan.key, plan.preparedRaw);
        if (storage.getItem(plan.key) !== plan.preparedRaw)
            throw Error('Settings write did not persist');
    } catch (cause) {
        /* eslint-disable preserve-caught-error -- Both errors are explicitly retained in AggregateError.errors. */
        try {
            const current = storage.getItem(plan.key);
            if (current !== plan.preparedRaw && current !== plan.originalRaw)
                throw Error(
                    'Settings changed during failed preparation; refusing to overwrite'
                );
            if (current !== plan.originalRaw) {
                if (plan.originalRaw === null) storage.removeItem(plan.key);
                else storage.setItem(plan.key, plan.originalRaw);
            }
            if (storage.getItem(plan.key) !== plan.originalRaw)
                throw Error('Settings rollback did not persist');
        } catch (rollback) {
            throw new AggregateError(
                [cause, rollback],
                'Settings preparation and rollback failed'
            );
        }
        /* eslint-enable preserve-caught-error */
        throw new Error('Settings preparation failed; original restored', {
            cause,
        });
    }
    return {
        prepared: true,
        oneKeyOnly: true,
        originalPresent: plan.originalRaw !== null,
    };
}
export function restoreOriginalProfile(
    { plan, expectedCurrent },
    storage = localStorage
) {
    if (
        plan?.schema !== 1 ||
        plan.key !== 'suntrail_settings' ||
        !(plan.originalRaw === null || typeof plan.originalRaw === 'string') ||
        !(expectedCurrent === null || typeof expectedCurrent === 'string')
    )
        throw Error('Invalid restoration witness');
    if (storage.getItem(plan.key) !== expectedCurrent)
        throw Error('Settings changed before restoration');
    if (plan.originalRaw === null) storage.removeItem(plan.key);
    else storage.setItem(plan.key, plan.originalRaw);
    if (storage.getItem(plan.key) !== plan.originalRaw)
        throw Error('Original settings restoration did not persist');
    return {
        restored: true,
        exactDOMString: true,
        originalPresent: plan.originalRaw !== null,
        nativeFilesRestored: false,
    };
}
