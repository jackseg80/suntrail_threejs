// Pure plan and admission. Original strings must stay private in a real driver.
export function makePlan(contract, originalRaw) {
    if (
        contract?.schema !== 1 ||
        contract.storageKey !== 'suntrail_settings' ||
        contract.settingsVersion !== '5.10.0' ||
        contract.preset !== 'balanced' ||
        contract.source !== 'swisstopo' ||
        !(originalRaw === null || typeof originalRaw === 'string')
    )
        throw Error('Unsupported profile contract/original');
    if (
        !Number.isFinite(contract.lat) ||
        Math.abs(contract.lat) > 90 ||
        !Number.isFinite(contract.lon) ||
        Math.abs(contract.lon) > 180 ||
        contract.zoom !== 14 ||
        !contract.balanced ||
        Object.values(contract.balanced).some(
            (v) =>
                !(
                    typeof v === 'boolean' ||
                    (typeof v === 'number' && Number.isFinite(v))
                )
        )
    )
        throw Error('Invalid profile primitives');
    for (const key of [
        'RESOLUTION',
        'RANGE',
        'SHADOWS',
        'SHADOW_RES',
        'PIXEL_RATIO_LIMIT',
        'SHOW_VEGETATION',
        'SHOW_SIGNPOSTS',
        'SHOW_BUILDINGS',
        'SHOW_HYDROLOGY',
        'SHOW_WEATHER',
    ])
        if (!Object.hasOwn(contract.balanced, key))
            throw Error('Incomplete preset declaration');
    const settings = {
        version: contract.settingsVersion,
        lang: 'fr',
        themePreference: 'dark',
        PERFORMANCE_PRESET: contract.preset,
        MAP_SOURCE: contract.source,
        ...contract.balanced,
        TRACE_COLOR: '#00ff00',
        SHOW_SOLAR_ON_TRACE: false,
        SHOW_TRAILS: false,
        SHOW_WEATHER_PRO: false,
        SHOW_INCLINOMETER: false,
        IS_2D_MODE: true,
        HIDE_UI_ON_MOVE: false,
        LAST_LAT: contract.lat,
        LAST_LON: contract.lon,
        LAST_ZOOM: contract.zoom,
    };
    const expected = {
        ...contract.balanced,
        PERFORMANCE_PRESET: contract.preset,
        MAP_SOURCE: contract.source,
        IS_2D_MODE: true,
        ZOOM: contract.zoom,
        initialLat: contract.lat,
        initialLon: contract.lon,
    };
    return {
        schema: 1,
        key: contract.storageKey,
        settingsVersion: contract.settingsVersion,
        originalRaw,
        preparedRaw: JSON.stringify(settings),
        expected,
    };
}
export function requireEffectiveProfile(actual, plan) {
    if (!actual || typeof actual !== 'object' || !plan?.expected)
        throw Error('Effective profile missing');
    const mismatches = Object.keys(plan.expected).filter(
        (key) =>
            !Object.hasOwn(actual, key) || actual[key] !== plan.expected[key]
    );
    if (mismatches.length)
        throw Error('Effective profile mismatch: ' + mismatches.join(','));
    return {
        profileMatched: true,
        fieldsChecked: Object.keys(plan.expected).length,
        performanceQualified: false,
        nativeQualified: false,
    };
}
