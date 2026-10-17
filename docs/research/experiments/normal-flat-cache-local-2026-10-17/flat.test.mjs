import test from 'node:test';
import assert from 'node:assert/strict';
import { flatCache } from './flat.mjs';
import { inflateCache, decodeFlatCache } from './decode.mjs';
import { model } from './fixture.mjs';
import { cacheManifest } from '../normal-cache-capture-local-2026-10-13/capture.mjs';
import { decodeCache } from '../normal-capture-local-2026-10-13/decode.mjs';
const capture = (f, fn) => fn(f.entries.entries(), f.pinned);
const roundTrip = (x) => JSON.parse(JSON.stringify(x));
test('500 bounded populations preserve every binding, pins, aliases and LRU through JSON', () => {
    for (let seed = 0; seed < 500; seed++) {
        const f = model(seed % 129, seed),
            old = capture(f, cacheManifest),
            raw = capture(f, flatCache);
        assert.deepEqual(inflateCache(roundTrip(raw)), roundTrip(old));
        assert.deepEqual(
            decodeFlatCache(roundTrip(raw)),
            decodeCache(roundTrip(old))
        );
        assert.deepEqual(
            [...f.entries.keys()],
            old.entries.map((r) => r.key)
        );
    }
});
test('empty and maximum cache; 513 entries and 129 pins refuse', () => {
    for (const size of [0, 512]) {
        const f = model(size);
        assert.deepEqual(
            decodeFlatCache(capture(f, flatCache)),
            decodeCache(capture(f, cacheManifest))
        );
    }
    assert.throws(() => capture(model(513), flatCache), /bound/);
    const f = model(1);
    f.pinned = new Set(Array.from({ length: 129 }, (_, i) => 'pin' + i));
    assert.throws(() => capture(f, flatCache), /pin bound/);
});
test('raw and canonical objects are independent after each binding and each call', () => {
    const f = model(20),
        raw = capture(f, flatCache),
        first = decodeFlatCache(raw),
        second = decodeFlatCache(raw);
    const descriptors = first.entries.flatMap((row) =>
        ['elev', 'color', 'overlay', 'normal']
            .map((s) => row[s])
            .filter(Boolean)
    );
    assert.equal(new Set(descriptors).size, descriptors.length);
    descriptors[0].width = 999;
    assert.deepEqual(second, decodeCache(capture(f, cacheManifest)));
    assert(!JSON.stringify(raw).includes('999'));
});
function traced(throwsAt) {
    const log = [],
        hit = (name, value) => {
            log.push(name);
            if (name === throwsAt) throw Error('Injected ' + name);
            return value;
        };
    let width = 15;
    const image = {
        get width() {
            return hit('width', ++width);
        },
        get height() {
            return hit('height', 8);
        },
        get data() {
            return hit('data', {
                get byteLength() {
                    return hit('bytes', 4);
                },
            });
        },
    };
    const texture = {
        get image() {
            return hit('image', image);
        },
        get format() {
            return hit('format', 1023);
        },
        get type() {
            return hit('type', 1009);
        },
        get isDataTexture() {
            return hit('dataTexture', true);
        },
    };
    const row = {
        get pixelData() {
            return hit('pixelData', null);
        },
    };
    for (const slot of ['elev', 'color', 'overlay', 'normal'])
        Object.defineProperty(row, slot, {
            get() {
                return hit(slot, texture);
            },
        });
    return { entries: new Map([['tile', row]]), pinned: new Set(), log };
}
test('mutable getters are read once per binding in the original external order', () => {
    const a = traced(),
        b = traced();
    const old = capture(a, cacheManifest),
        raw = capture(b, flatCache);
    assert.deepEqual(a.log, b.log);
    assert.deepEqual(old, inflateCache(raw));
    assert.throws(() => decodeFlatCache(raw)); // shared id with mutable dimensions must refuse.
});
test('each throwing getter retains the error and read prefix without retry', () => {
    for (const name of [
        'pixelData',
        'elev',
        'image',
        'width',
        'height',
        'format',
        'type',
        'dataTexture',
        'data',
        'bytes',
        'color',
        'overlay',
        'normal',
    ]) {
        const a = traced(name),
            b = traced(name);
        assert.throws(() => capture(a, cacheManifest), new RegExp(name));
        assert.throws(() => capture(b, flatCache), new RegExp(name));
        assert.deepEqual(a.log, b.log);
    }
});
test('iteration mutation preserves native Map enumeration semantics', () => {
    function make() {
        const f = model(3),
            first = f.entries.values().next().value;
        Object.defineProperty(first, 'pixelData', {
            get() {
                f.entries.delete([...f.entries.keys()][1]);
                f.entries.set('new', {
                    elev: null,
                    color: null,
                    overlay: null,
                    normal: null,
                });
                return null;
            },
        });
        return f;
    }
    assert.deepEqual(
        inflateCache(capture(make(), flatCache)),
        capture(make(), cacheManifest)
    );
});
test('strict transport rejects wrong fields, stride, holes, truncated rows and null placeholders', () => {
    const base = capture(model(1), flatCache);
    const edits = [
        (r) => (r.extra = 0),
        (r) => (r.schema = 2),
        (r) => (r.stride = 34),
        (r) => (r.contentFingerprinted = true),
        (r) => r.values.push(0),
        (r) => delete r.values[0],
        (r) => (r.values[11] = null),
        (r) => (r.values[10] = 1),
        (r) => r.pinnedKeys.push(r.pinnedKeys[0]),
        (r) => (r.values[4] = -1),
        (r) => (r.values[7] = 5000),
        (r) => (r.values[1] = false),
    ];
    for (const edit of edits) {
        const raw = structuredClone(base);
        edit(raw);
        assert.throws(() => decodeFlatCache(raw));
    }
});
test('JSON cannot hide undefined format or type by converting it to null', () => {
    for (const field of ['format', 'type']) {
        const f = model(2);
        for (const row of f.entries.values())
            for (const slot of ['elev', 'color', 'overlay', 'normal'])
                if (row[slot]) row[slot][field] = undefined;
        assert.throws(() => decodeCache(roundTrip(capture(f, cacheManifest))));
        assert.throws(() => decodeFlatCache(roundTrip(capture(f, flatCache))));
    }
});
test('invalid dimensions and nonscalar owners never become an admitted transport', () => {
    for (const value of [0, -1, NaN, 1.5]) {
        const f = model(1);
        f.entries.values().next().value.color.image.width = value;
        assert.throws(() => capture(f, flatCache), /dimensions/);
    }
    const f = model(1);
    f.entries.values().next().value.color.format = { owner: true };
    assert.throws(() => capture(f, flatCache), /scalar/);
});
