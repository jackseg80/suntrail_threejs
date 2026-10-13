import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { corpus } from '../normal-manifest-local-2026-10-12/corpus.mjs';
import { cacheManifest as oldCache } from '../normal-capture-local-2026-10-13/capture.mjs';
import { instrumentedSnapshot as oldSnapshot } from '../normal-cache-capture-local-2026-10-13/snapshot.mjs';
import {
    decodeCache as oldDecodeCache,
    decodeSnapshot as oldDecodeSnapshot,
} from '../normal-capture-local-2026-10-13/decode.mjs';
import { cacheManifest } from './capture.mjs';
import { instrumentedSnapshot } from './snapshot.mjs';
import {
    inflateCache,
    decodeCache,
    inflateSnapshot,
    decodeSnapshot,
} from './decode.mjs';
import { input, metadataModel } from './fixture.mjs';
const wire = (x) => JSON.parse(JSON.stringify(x));
const row = () => cacheManifest(corpus(1).map.entries(), new Set());
test('1000 populations: full raw reconstruction and canonical snapshots remain exact after JSON', () => {
    for (let seed = 0; seed < 1000; seed++) {
        const c = corpus(
                [0, 1, 45, 65, 105, 128, 160, 512][seed % 8],
                seed % 2 === 0,
                seed
            ),
            before = [...c.map.entries()],
            pins = [...c.pinned];
        const old = oldSnapshot(input(c, 'old'), () => 1),
            packed = wire(instrumentedSnapshot(input(c, 'dense'), () => 1));
        assert.deepEqual(inflateSnapshot(packed), old);
        assert.deepEqual(decodeSnapshot(packed), oldDecodeSnapshot(old));
        assert.deepEqual([...c.map.entries()], before);
        assert.deepEqual([...c.pinned], pins);
        assert(
            packed.cache.entries.every(
                (v) =>
                    v === null ||
                    ['boolean', 'string', 'number'].includes(typeof v)
            )
        );
    }
});
test('real saved A53 cache metadata and full snapshots reconstruct exactly, files unchanged', () => {
    const base =
        'outputs/progressive-terrain/normal-reference-3d-content-local-2026-10-13/pilot/run-1/';
    for (const index of [1, 2, 3, 4, 5, 6, 8, 9, 10]) {
        const file = base + 'reference-raw-snapshot-' + index + '.json',
            bytes = fs.readFileSync(file),
            raw = JSON.parse(bytes).raw,
            c = metadataModel(raw.cache),
            packed = cacheManifest(c.map.entries(), c.pinned);
        assert.deepEqual(inflateCache(wire(packed)), raw.cache);
        const snapshot = { ...raw, schema: 3, cache: packed };
        assert.deepEqual(inflateSnapshot(wire(snapshot)), raw);
        assert.deepEqual(
            decodeSnapshot(wire(snapshot)),
            oldDecodeSnapshot(raw)
        );
        assert.deepEqual(fs.readFileSync(file), bytes);
    }
});
test('undefined/null/bool/string/finite format and type remain distinct and portable', () => {
    for (const format of [undefined, null, false, true, '1023', 1023, 0.5])
        for (const type of [undefined, null, false, true, '1009', 1009, 0.5]) {
            const c = corpus(1);
            for (const t of c.textures) {
                t.format = format;
                t.type = type;
            }
            const packed = cacheManifest(c.map.entries(), c.pinned),
                old = oldCache(c.map.entries(), c.pinned);
            assert.deepEqual(inflateCache(wire(packed)), old);
            assert.deepEqual(decodeCache(wire(packed)), oldDecodeCache(old));
        }
});
test('unsupported scalars cannot become valid null after JSON and never escape as owners', () => {
    for (const invalid of [
        NaN,
        Infinity,
        -Infinity,
        {},
        () => 0,
        Symbol('x'),
        1n,
    ])
        for (const field of ['format', 'type']) {
            const c = corpus(1);
            c.map.values().next().value.elev = c.textures[0];
            c.textures[0][field] = invalid;
            const packed = cacheManifest(c.map.entries(), c.pinned);
            assert(
                packed.entries.every(
                    (v) =>
                        v === null ||
                        ['boolean', 'number', 'string'].includes(typeof v)
                )
            );
            assert.throws(() => decodeCache(packed));
            assert.throws(() => decodeCache(wire(packed)));
        }
});
test('legacy and new decoders refuse the other protocol instead of guessing', () => {
    const c = corpus(1),
        old = oldSnapshot(input(c, 'old'), () => 1),
        packed = instrumentedSnapshot(input(c, 'dense'), () => 1);
    assert.throws(() => oldDecodeSnapshot(packed));
    assert.throws(() => decodeSnapshot(old));
    assert.throws(() => oldDecodeCache(packed.cache));
    assert.throws(() => decodeCache(old.cache));
});
test('tags, ghost payloads, exact strides, extra fields, holes and bounds fail closed', () => {
    for (const mutate of [
        (v) => (v.schema = 2),
        (v) => (v.layout = 'guess'),
        (v) => (v.extra = true),
        (v) => (v.contentFingerprinted = true),
        (v) => v.entries.push(0),
        (v) => v.entries.pop(),
        (v) => (v.entries[3] = 8),
        (v) => (v.entries[3] = 2),
        (v) => (v.entries[3] = true),
        (v) => delete v.entries[5],
        (v) => (v.entries.extra = 1),
        (v) => (v.entries[Symbol('x')] = 1),
        (v) => (v.entries[3] = 0),
        (v) => (v.entries[3] = 3),
        (v) => (v.entries[5] = 0),
        (v) => (v.entries[8] = 2048),
        (v) => (v.entries[9] = 'true'),
        (v) => v.pinnedKeys.push('missing', 'missing'),
    ]) {
        const value = row();
        mutate(value);
        assert.throws(() => decodeCache(value));
    }
    const c = corpus(1),
        data = c.map.values().next().value,
        large = new Map(Array.from({ length: 513 }, (_, i) => ['k' + i, data]));
    assert.throws(
        () => cacheManifest(large.entries(), new Set()),
        /cache bound/
    );
    assert.throws(
        () =>
            cacheManifest(
                c.map.entries(),
                new Set(Array.from({ length: 129 }, (_, i) => 'k' + i))
            ),
        /pin bound/
    );
});
test('same owner with changing layout or undefined/null tags is never hidden', () => {
    for (const change of ['width', 'format']) {
        const c = corpus(1),
            data = c.map.values().next().value,
            t = c.textures[0];
        data.elev = data.color = data.overlay = data.normal = t;
        let n = 0;
        if (change === 'width')
            Object.defineProperty(t.image, 'width', {
                get() {
                    return ++n % 2 ? 64 : 128;
                },
            });
        else
            Object.defineProperty(t, 'format', {
                get() {
                    return ++n % 2 ? undefined : null;
                },
            });
        const value = cacheManifest(c.map.entries(), c.pinned);
        assert.equal(n, 4);
        assert.throws(() => decodeCache(wire(value)));
    }
});
test('eight clock reads, exact 5ms stop and extended failure counts retained', () => {
    for (const end of [4.99, 5, 5.01, 7]) {
        const values = [oldSnapshot, instrumentedSnapshot].map((fn, i) => {
            let n = 0;
            try {
                const value = fn(input(corpus(65), i ? 'dense' : 'old'), () =>
                    ++n === 8 ? end : 0
                );
                assert.equal(n, 8);
                return { ok: true, ms: value.observerMs };
            } catch (e) {
                assert.equal(n, 8);
                return { ok: false, details: e.details };
            }
        });
        assert.deepEqual(values[0], values[1]);
    }
});
test('UTF16 keys, aliased owners, live map edits and read order remain exact', () => {
    const run = (fn) => {
        const c = corpus(1),
            data = c.map.values().next().value;
        const pairs = ['\ud800', '😀', 'é', 'A', 'a', '__proto__'].map(
            (key) => [key, data]
        );
        return fn(pairs, new Set());
    };
    assert.deepEqual(inflateCache(run(cacheManifest)), run(oldCache));
    const capture = (fn) => {
        const c = corpus(2),
            first = c.map.values().next().value,
            last = [...c.map.keys()][1],
            extra = { ...first },
            events = [];
        let changed = false;
        Object.defineProperty(first, 'elev', {
            get() {
                events.push('elev');
                if (!changed) {
                    changed = true;
                    c.map.delete(last);
                    c.map.set('added', extra);
                }
                return c.textures[0];
            },
        });
        return { raw: fn(c.map.entries(), c.pinned), events };
    };
    const a = capture(cacheManifest),
        b = capture(oldCache);
    assert.deepEqual(inflateCache(a.raw), b.raw);
    assert.deepEqual(a.events, b.events);
});
test('schema2 content fingerprint source stays unchanged and is not silently converted', () => {
    const file =
            'outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/content.mjs',
        review = JSON.parse(
            fs.readFileSync(
                'outputs/progressive-terrain/normal-compact-witness-local-2026-10-13/review.json'
            )
        );
    const pin = review.sources.find((p) => p.file === 'content.mjs');
    assert(pin);
    assert.equal(
        crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
        pin.sha256
    );
});
