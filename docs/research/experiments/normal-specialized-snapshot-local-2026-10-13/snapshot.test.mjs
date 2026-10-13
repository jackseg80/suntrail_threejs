import test from 'node:test';
import assert from 'node:assert/strict';
import { instrumentedSnapshot as old } from '../normal-cache-capture-local-2026-10-13/snapshot.mjs';
import { instrumentedSnapshot as candidate } from './snapshot.mjs';
import { corpus } from '../normal-manifest-local-2026-10-12/corpus.mjs';
import { input } from './fixture.mjs';
import { decodeSnapshot } from '../normal-capture-local-2026-10-13/decode.mjs';
const both = [old, candidate];
function run(fn, c, clock = () => 1) {
    try {
        return { value: fn(input(c, fn === old ? 'old' : 'candidate'), clock) };
    } catch (e) {
        return { details: e.details };
    }
}
test('500 full populations: raw transport and canonical output identical, no retained owners', () => {
    for (let seed = 0; seed < 500; seed++) {
        const c = corpus(
                [0, 1, 45, 65, 105, 128, 160, 512][seed % 8],
                seed % 2 === 0,
                seed
            ),
            before = [...c.map.entries()],
            pins = [...c.pinned];
        const a = run(old, c).value,
            b = run(candidate, c).value;
        assert.deepEqual(b, a);
        assert.deepEqual(decodeSnapshot(b), decodeSnapshot(a));
        assert.deepEqual([...c.map.entries()], before);
        assert.deepEqual([...c.pinned], pins);
    }
});
test('same eight clock reads and exact 5ms boundary/error phases/counts', () => {
    for (const end of [4.99, 5, 5.01, 7]) {
        const outputs = both.map((fn) => {
            let reads = 0;
            const r = run(fn, corpus(65), () => (++reads === 8 ? end : 0));
            assert.equal(reads, 8);
            return r;
        });
        assert.deepEqual(outputs[0], outputs[1]);
        if (end > 5) {
            assert.equal(outputs[0].details.code, 'RESIDENCE_BUDGET');
            assert.equal(outputs[0].details.cacheEntryCount, 65);
            assert.equal(outputs[0].details.completeSnapshotAdmitted, false);
        } else assert.equal(outputs[0].value.observerMs, end);
    }
});
test('invalid and reversing clocks fail identically at every phase', () => {
    for (const bad of [NaN, Infinity, -1])
        for (let index = 0; index < 8; index++) {
            const outputs = both.map((fn) => {
                let n = 0;
                return run(fn, corpus(1), () => (n++ === index ? bad : 0));
            });
            assert.deepEqual(outputs[0], outputs[1]);
        }
});
test('getter order, reader this and metadata access remain identical', () => {
    const capture = (fn) => {
        const events = [],
            raw = input(corpus(3));
        for (const key of ['cache', 'queue', 'workers', 'prefetch']) {
            const value = raw[key];
            Object.defineProperty(raw, key, {
                get() {
                    events.push('get ' + key);
                    return function () {
                        assert.equal(this, undefined);
                        events.push('call ' + key);
                        return value();
                    };
                },
            });
        }
        for (const key of ['active', 'fading', 'state']) {
            const v = raw[key];
            Object.defineProperty(raw, key, {
                get() {
                    events.push('get ' + key);
                    return v;
                },
            });
        }
        let n = 0;
        const value = fn(raw, () => {
            events.push('clock ' + n++);
            return 0;
        });
        return { value, events };
    };
    assert.deepEqual(capture(candidate), capture(old));
});
test('accessor and reader failures keep prior phase and partial-time semantics', () => {
    for (const key of [
        'cache',
        'queue',
        'workers',
        'prefetch',
        'active',
        'fading',
        'state',
    ])
        for (const inGetter of [true, false]) {
            if (!inGetter && ['active', 'fading', 'state'].includes(key))
                continue;
            const outputs = both.map((fn) => {
                const v = input(corpus(2));
                Object.defineProperty(v, key, {
                    get() {
                        if (inGetter) throw Error('Injected');
                        return () => {
                            throw Error('Injected');
                        };
                    },
                });
                let n = 0;
                try {
                    fn(v, () => n++ * 0.1);
                } catch (e) {
                    return e.details;
                }
            });
            assert.deepEqual(outputs[0], outputs[1]);
            assert.equal(outputs[0].code, 'RESIDENCE_READER');
        }
});
test('tile and cache bounds are still checked', () => {
    for (const size of [129, 513]) {
        const outputs = both.map((fn) => {
            const v = input(corpus(Math.min(size, 512)));
            if (size === 129)
                v.active = new Map(
                    Array.from({ length: 129 }, (_, i) => [
                        i,
                        {
                            key: 't' + i,
                            cacheKey: 'k' + i,
                            status: 'loaded',
                            zoom: 14,
                        },
                    ])
                );
            else
                v.cache = () => {
                    throw Error('Residence cache bound exceeded');
                };
            try {
                fn(v, () => 1);
            } catch (e) {
                return e.details;
            }
        });
        assert.deepEqual(outputs[0], outputs[1]);
        assert.equal(outputs[0].code, 'RESIDENCE_READER');
    }
});
test('shared texture is reread at every binding and changing metadata cannot hide', () => {
    const capture = (fn) => {
        const c = corpus(1),
            data = c.map.values().next().value,
            texture = c.textures[0];
        let reads = 0;
        Object.defineProperty(texture.image, 'width', {
            get() {
                return ++reads % 2 ? 64 : 128;
            },
        });
        data.elev = data.color = data.overlay = data.normal = texture;
        const raw = fn(input(c), () => 1);
        assert.equal(reads, 4);
        assert.throws(() => decodeSnapshot(raw));
        return raw;
    };
    assert.deepEqual(capture(candidate), capture(old));
});
