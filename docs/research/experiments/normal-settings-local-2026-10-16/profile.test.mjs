import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { makePlan, requireEffectiveProfile } from './profile.mjs';
import { applyPreparedProfile, restoreOriginalProfile } from './storage.mjs';
const contract = JSON.parse(
    fs.readFileSync(new URL('profile-contract.json', import.meta.url))
);
function memory(original) {
    const data = new Map([
        ['suntrail_pro', '{"isPro":false}'],
        ['foreign', 'étranger\u0000🗺'],
        ['LAST_ZOOM', '6'],
    ]);
    if (original !== null) data.set('suntrail_settings', original);
    const writes = [];
    return {
        data,
        writes,
        getItem: (key) => data.get(key) ?? null,
        setItem(key, value) {
            writes.push(key);
            data.set(key, value);
        },
        removeItem(key) {
            writes.push(key);
            data.delete(key);
        },
    };
}
for (const [label, original] of [
    ['absent', null],
    ['empty', ''],
    ['malformed', '{bad:💧'],
    ['oldVersion', '{"version":"old"}'],
    [
        'formattedUnicode',
        ' \n{ "version": "5.10.0", "lang": "it", "note": "é 🗺" }\r\n',
    ],
]) {
    test('prepare and restore exact incoming string: ' + label, () => {
        const s = memory(original),
            foreign = [...s.data].filter(([k]) => k !== 'suntrail_settings');
        const plan = makePlan(contract, original);
        assert(applyPreparedProfile(plan, s).prepared);
        assert.equal(s.getItem(plan.key), plan.preparedRaw);
        s.setItem(
            plan.key,
            JSON.stringify({ ...JSON.parse(plan.preparedRaw), LAST_ZOOM: 15 })
        );
        const restored = restoreOriginalProfile(
            { plan, expectedCurrent: s.getItem(plan.key) },
            s
        );
        assert(
            restored.restored &&
                restored.exactDOMString &&
                !restored.nativeFilesRestored
        );
        assert.equal(s.getItem(plan.key), original);
        assert.deepEqual(
            [...s.data].filter(([k]) => k !== 'suntrail_settings'),
            foreign
        );
        assert(s.writes.every((key) => key === 'suntrail_settings'));
    });
}
test('conflict before apply does not overwrite changed settings', () => {
    const s = memory('original'),
        plan = makePlan(contract, 'original');
    s.data.set(plan.key, 'foreign update');
    assert.throws(
        () => applyPreparedProfile(plan, s),
        /changed before preparation/
    );
    assert.equal(s.getItem(plan.key), 'foreign update');
    assert.equal(s.writes.length, 0);
});
test('conflict before restoration does not overwrite a foreign update', () => {
    const s = memory('original'),
        plan = makePlan(contract, 'original');
    applyPreparedProfile(plan, s);
    const witness = s.getItem(plan.key);
    s.data.set(plan.key, 'foreign update');
    assert.throws(
        () => restoreOriginalProfile({ plan, expectedCurrent: witness }, s),
        /changed before restoration/
    );
    assert.equal(s.getItem(plan.key), 'foreign update');
});
for (const original of [null, 'old string'])
    test(
        'partial apply failure rolls back known prepared value: ' +
            String(original),
        () => {
            const s = memory(original),
                plan = makePlan(contract, original),
                set = s.setItem;
            let first = true;
            s.setItem = (key, value) => {
                set.call(s, key, value);
                if (first) {
                    first = false;
                    throw Error('Injected after-write failure');
                }
            };
            assert.throws(
                () => applyPreparedProfile(plan, s),
                /original restored/
            );
            assert.equal(s.getItem(plan.key), original);
        }
    );
test('unchanged storage after rejected write needs no rollback write', () => {
    const s = memory('original'),
        plan = makePlan(contract, 'original');
    s.setItem = () => {
        throw Error('Injected quota rejection');
    };
    assert.throws(() => applyPreparedProfile(plan, s), /original restored/);
    assert.equal(s.getItem(plan.key), 'original');
});
test('rollback failure is explicit and not reported as preserved', () => {
    const s = memory('old'),
        plan = makePlan(contract, 'old');
    s.setItem = (key, value) => {
        if (value === plan.preparedRaw) s.data.set(key, value);
        throw Error('Injected write failure');
    };
    assert.throws(
        () => applyPreparedProfile(plan, s),
        (e) => e instanceof AggregateError && e.errors.length === 2
    );
    assert.equal(s.getItem(plan.key), plan.preparedRaw);
});
test('unknown value after apply failure is not overwritten by rollback', () => {
    const s = memory('old'),
        plan = makePlan(contract, 'old');
    s.setItem = (key) => {
        s.data.set(key, 'unknown concurrent value');
        throw Error('Injected conflict');
    };
    assert.throws(
        () => applyPreparedProfile(plan, s),
        /preparation and rollback failed/
    );
    assert.equal(s.getItem(plan.key), 'unknown concurrent value');
});
test('silently ignored restoration is rejected', () => {
    const s = memory('old'),
        plan = makePlan(contract, 'old');
    applyPreparedProfile(plan, s);
    s.setItem = () => {};
    assert.throws(
        () =>
            restoreOriginalProfile(
                { plan, expectedCurrent: plan.preparedRaw },
                s
            ),
        /did not persist/
    );
});
test('invalid plans and alternate keys cannot mutate protected storage', () => {
    for (const mutate of [
        (p) => (p.key = 'suntrail_pro'),
        (p) => (p.schema = 0),
        (p) => (p.settingsVersion = 'old'),
        (p) => (p.preparedRaw = '{}'),
        (p) => (p.originalRaw = {}),
    ]) {
        const s = memory(null),
            p = makePlan(contract, null);
        mutate(p);
        assert.throws(() => applyPreparedProfile(p, s));
        assert.equal(s.writes.length, 0);
    }
});
test('invalid contract fields, incomplete preset, nonfinite values are rejected', () => {
    for (const mutate of [
        (c) => (c.zoom = 6),
        (c) => (c.lat = NaN),
        (c) => (c.lon = 181),
        (c) => (c.balanced = {}),
        (c) => (c.balanced.RANGE = Infinity),
        (c) => (c.preset = 'custom'),
        (c) => (c.settingsVersion = 'old'),
    ]) {
        const c = structuredClone(contract);
        mutate(c);
        assert.throws(() => makePlan(c, null));
    }
});
test('effective admission rejects each missing or corrupted field, never admits performance', () => {
    const p = makePlan(contract, null),
        good = structuredClone(p.expected);
    const result = requireEffectiveProfile(good, p);
    assert(
        result.profileMatched &&
            !result.performanceQualified &&
            !result.nativeQualified
    );
    for (const key of Object.keys(good)) {
        const missing = { ...good };
        delete missing[key];
        assert.throws(() => requireEffectiveProfile(missing, p), /mismatch/);
        const bad = {
            ...good,
            [key]:
                typeof good[key] === 'boolean'
                    ? !good[key]
                    : typeof good[key] === 'number'
                      ? good[key] + 0.125
                      : good[key] + '_bad',
        };
        assert.throws(() => requireEffectiveProfile(bad, p), /mismatch/);
    }
});
