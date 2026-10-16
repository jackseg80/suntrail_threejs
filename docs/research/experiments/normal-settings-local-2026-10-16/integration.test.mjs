import { it, expect } from 'vitest';
import fs from 'node:fs';
import { makePlan, requireEffectiveProfile } from './profile.mjs';
import { applyPreparedProfile, restoreOriginalProfile } from './storage.mjs';
const contract = JSON.parse(
    fs.readFileSync(
        'D:/Python/suntrail_threejs/outputs/progressive-terrain/normal-settings-local-2026-10-16/profile-contract.json'
    )
);
it('real loader consumes the structured settings and real preset matches all expected fields', async () => {
    const { loadSettings, state, PRESETS, CURRENT_SETTINGS_VERSION } =
        await import('../../../src/modules/state');
    const { applyPreset } = await import('../../../src/modules/performance');
    expect(contract.settingsVersion).toBe(CURRENT_SETTINGS_VERSION);
    expect(contract.balanced).toEqual(PRESETS.balanced);
    const original = '  {"version":"old", "note":"é"}  ';
    localStorage.setItem('suntrail_settings', original);
    localStorage.setItem('suntrail_pro', '{"isPro":false}');
    const plan = makePlan(contract, original);
    applyPreparedProfile(plan);
    const saved = loadSettings();
    expect(saved.PERFORMANCE_PRESET).toBe('balanced');
    applyPreset(saved.PERFORMANCE_PRESET, { notify: false });
    const actual = Object.fromEntries(
        Object.keys(plan.expected).map((key) => [key, state[key]])
    );
    expect(requireEffectiveProfile(actual, plan).profileMatched).toBe(true);
    // The real preset legitimately schedules saveSettings; let it finish first.
    await new Promise((resolve) => setTimeout(resolve, 350));
    restoreOriginalProfile({
        plan,
        expectedCurrent: localStorage.getItem(plan.key),
    });
    expect(localStorage.getItem(plan.key)).toBe(original);
    expect(localStorage.getItem('suntrail_pro')).toBe('{"isPro":false}');
});
it('legacy separate keys do not substitute for saved JSON and conflicting layer flags are caught', async () => {
    const { loadSettings, state } = await import('../../../src/modules/state');
    const { applyPreset } = await import('../../../src/modules/performance');
    localStorage.removeItem('suntrail_settings');
    localStorage.setItem('LAST_ZOOM', '14');
    expect(loadSettings()).toBeNull();
    const plan = makePlan(contract, null),
        saved = JSON.parse(plan.preparedRaw);
    saved.SHOW_BUILDINGS = false;
    localStorage.setItem(plan.key, JSON.stringify(saved));
    expect(loadSettings().SHOW_BUILDINGS).toBe(false);
    applyPreset('balanced', { notify: false });
    expect(state.SHOW_BUILDINGS).toBe(true);
    const falseExpectation = { expected: { SHOW_BUILDINGS: false } };
    expect(() =>
        requireEffectiveProfile(
            { SHOW_BUILDINGS: state.SHOW_BUILDINGS },
            falseExpectation
        )
    ).toThrow('mismatch');
    await new Promise((resolve) => setTimeout(resolve, 350));
});
