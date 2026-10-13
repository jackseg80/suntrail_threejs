import test from 'node:test';
import assert from 'node:assert/strict';
import { cacheManifest as previous } from '../normal-capture-local-2026-10-13/capture.mjs';
import { cacheManifest as direct } from './capture.mjs';
import { corpus } from '../normal-manifest-local-2026-10-12/corpus.mjs';
import { decodeCache } from '../normal-capture-local-2026-10-13/decode.mjs';
const directMap = (map, pins) =>
    direct(
        {
            __residencyForEach(callback) {
                Map.prototype.forEach.call(map, (value, key) =>
                    callback(value, key)
                );
            },
        },
        pins
    );
test('native Map traversal: 500 populations preserve full metadata, aliases, LRU and pins', () => {
    for (let seed = 0; seed < 500; seed++) {
        const c = corpus(
                [0, 1, 45, 65, 105, 128, 160, 512][seed % 8],
                seed % 2 === 0,
                seed
            ),
            rows = [...c.map.entries()],
            pins = [...c.pinned];
        assert.deepEqual(
            directMap(c.map, c.pinned),
            previous(c.map.entries(), c.pinned)
        );
        assert.deepEqual(
            decodeCache(directMap(c.map, c.pinned)),
            decodeCache(previous(c.map.entries(), c.pinned))
        );
        assert.deepEqual([...c.map.entries()], rows);
        assert.deepEqual([...c.pinned], pins);
    }
});
test('side-effecting getters preserve insertion/deletion/reinsertion iteration order', () => {
    const capture = (fn) => {
        const c = corpus(2),
            first = c.map.values().next().value,
            last = [...c.map.keys()][1],
            extra = { ...first };
        let edited = false;
        Object.defineProperty(first, 'elev', {
            get() {
                if (!edited) {
                    edited = true;
                    c.map.delete(last);
                    c.map.set('added', extra);
                }
                return c.textures[0];
            },
        });
        return fn === direct
            ? directMap(c.map, c.pinned)
            : fn(c.map.entries(), c.pinned);
    };
    assert.deepEqual(capture(direct), capture(previous));
});
test('Map brand required, 513-entry and 129-pin bounds remain fixed', () => {
    assert.throws(() => direct([], new Set()), TypeError);
    const c = corpus(1),
        row = c.map.values().next().value,
        m = new Map(Array.from({ length: 513 }, (_, i) => ['k' + i, row]));
    assert.throws(() => directMap(m, new Set()), /cache bound/);
    assert.throws(() => previous(m.entries(), new Set()), /cache bound/);
    const pins = new Set(Array.from({ length: 129 }, (_, i) => 'k' + i));
    assert.throws(() => directMap(c.map, pins), /pin bound/);
});
test('new descriptors at each binding retain changing shared texture metadata', () => {
    const capture = (fn) => {
        const c = corpus(1),
            row = c.map.values().next().value,
            t = c.textures[0];
        let n = 0;
        Object.defineProperty(t.image, 'width', {
            get() {
                return ++n % 2 ? 64 : 128;
            },
        });
        row.elev = row.color = row.overlay = row.normal = t;
        const raw =
            fn === direct
                ? directMap(c.map, c.pinned)
                : fn(c.map.entries(), c.pinned);
        assert.equal(n, 4);
        assert.throws(() => decodeCache(raw));
        return raw;
    };
    assert.deepEqual(capture(direct), capture(previous));
});
