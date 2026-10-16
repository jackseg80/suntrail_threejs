import { requireEffectiveProfile } from './profile.mjs';
export async function admitLoadedProfile(page, plan) {
    const actual = await page.evaluate((keys) => {
        const d = window.__normalDiagnostic;
        if (!window.suntrailReady || !d?.state)
            throw Error('Ready diagnostic state required');
        return Object.fromEntries(keys.map((key) => [key, d.state[key]]));
    }, Object.keys(plan.expected));
    return { actual, ...requireEffectiveProfile(actual, plan) };
}
