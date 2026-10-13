import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { cacheManifest as old } from '../normal-capture-local-2026-10-13/capture.mjs';
import { cacheManifest as candidate } from './capture.mjs';
import { decodeCache } from '../normal-capture-local-2026-10-13/decode.mjs';
function texture() {
    return {
        image: { width: 2, height: 2, data: new Uint8Array(16) },
        format: 1023,
        type: 1009,
        isDataTexture: true,
    };
}
const wire = (x) => JSON.parse(JSON.stringify(x));
test('lookup count halves while retaining one descriptor per binding', () => {
    const t = texture(),
        rows = Array.from({ length: 160 }, (_, i) => [
            'k' + i,
            { elev: t, color: t, overlay: t, normal: t },
        ]);
    const results = [];
    for (const file of [
        '../normal-capture-local-2026-10-13/capture.mjs',
        './capture.mjs',
    ]) {
        const counts = { has: 0, get: 0, set: 0, size: 0 };
        class CountingMap extends Map {
            has(k) {
                counts.has++;
                return super.has(k);
            }
            get(k) {
                counts.get++;
                return super.get(k);
            }
            set(k, v) {
                counts.set++;
                return super.set(k, v);
            }
            get size() {
                counts.size++;
                return super.size;
            }
        }
        const context = { Map: CountingMap };
        vm.runInNewContext(
            fs
                .readFileSync(new URL(file, import.meta.url), 'utf8')
                .replace(
                    'export function cacheManifest',
                    'function cacheManifest'
                ) + ';globalThis.capture=cacheManifest;',
            context
        );
        const raw = context.capture(rows, new Set());
        assert.equal(raw.entries.length, 160);
        assert.notEqual(raw.entries[0].elev, raw.entries[0].color);
        assert.equal(raw.entries[0].elev.id, 0);
        results.push({ raw: wire(raw), counts });
    }
    assert.deepEqual(results[0].raw, results[1].raw);
    assert.deepEqual(results[0].counts, {
        has: 640,
        get: 640,
        set: 1,
        size: 1,
    });
    assert.deepEqual(results[1].counts, { has: 0, get: 640, set: 1, size: 1 });
});
test('every metadata getter remains read once per binding in the same order', () => {
    const traces = [];
    for (const capture of [old, candidate]) {
        const events = [],
            image = {};
        for (const [k, v] of Object.entries({
            width: 2,
            height: 2,
            data: new Uint8Array(16),
        }))
            Object.defineProperty(image, k, {
                get() {
                    events.push('image.' + k);
                    return v;
                },
            });
        const t = {};
        for (const [k, v] of Object.entries({
            image,
            format: 1023,
            type: 1009,
            isDataTexture: true,
        }))
            Object.defineProperty(t, k, {
                get() {
                    events.push('texture.' + k);
                    return v;
                },
            });
        const value = capture(
            [['k', { elev: t, color: t, overlay: t, normal: t }]],
            new Set()
        );
        assert.equal(value.entries[0].normal.dataBytes, 16);
        traces.push(events);
    }
    assert.deepEqual(traces[0], traces[1]);
    assert.equal(traces[1].length, 28);
});
test('mutation of each shared descriptor field still fails closed on host', () => {
    for (const capture of [old, candidate])
        for (const field of [
            'width',
            'height',
            'format',
            'type',
            'isDataTexture',
            'data',
        ]) {
            const t = texture();
            let reads = 0;
            const target = ['width', 'height', 'data'].includes(field)
                ? t.image
                : t;
            const before = target[field];
            Object.defineProperty(target, field, {
                get() {
                    reads++;
                    return reads === 1
                        ? before
                        : field === 'data'
                          ? new Uint8Array(8)
                          : field === 'isDataTexture'
                            ? false
                            : before + 1;
                },
            });
            const raw = capture(
                [['k', { elev: t, color: t, overlay: null, normal: null }]],
                new Set()
            );
            assert.throws(() => decodeCache(raw), /transport/, field);
        }
});
test('dimension coercion, typed array views and null slots preserve the original contract', () => {
    for (const dimensions of [
        [2, 2],
        ['2', '2'],
        [2n, 2n],
    ]) {
        const t = texture();
        [t.image.width, t.image.height] = dimensions;
        t.image.data = new Uint8Array(new ArrayBuffer(64), 8, 16);
        const rows = [
            ['k', { elev: t, color: t, normal: null, overlay: null }],
        ];
        assert.deepEqual(
            candidate(rows, new Set(['k'])),
            old(rows, new Set(['k']))
        );
    }
});
test('reentrant nested captures keep independent temporary owner identifiers', () => {
    for (const capture of [old, candidate]) {
        const t = texture(),
            u = texture();
        let nested;
        Object.defineProperty(t, 'image', {
            get() {
                nested = capture([['n', { color: u }]], new Set());
                return { width: 2, height: 2 };
            },
        });
        const result = capture([['k', { elev: t, color: u }]], new Set());
        assert.equal(nested.entries[0].color.id, 0);
        assert.equal(result.entries[0].elev.id, 0);
        assert.equal(result.entries[0].color.id, 1);
    }
});
