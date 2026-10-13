import {
    decodeSnapshot,
    decodeFingerprint,
} from '../normal-capture-local-2026-10-13/decode.mjs';
import { it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { cacheManifest } from '../normal-capture-local-2026-10-13/capture.mjs';
import {
    fingerprintResidence,
    admitContentPair,
    CONTENT_LIMITS,
} from './content.mjs';
function fixture() {
    const image = { width: 2, height: 2, data: new Uint8Array(16).fill(42) },
        tex = {
            image,
            isDataTexture: true,
            format: 1023,
            type: 1009,
            flipY: false,
            colorSpace: '',
            premultiplyAlpha: false,
            unpackAlignment: 1,
        },
        data = {
            elev: tex,
            color: tex,
            overlay: null,
            normal: null,
            pixelData: new Uint8ClampedArray([1, 2, 3, 4]),
        },
        cache = new Map([['visible', data]]),
        s = () => ({
            schema: 2,
            atMs: performance.now(),
            observerMs: 0,
            cache: cacheManifest(cache.entries(), new Set(['visible'])),
            active: [
                {
                    key: 'tile',
                    cacheKey: 'visible',
                    status: 'loaded',
                    zoom: 14,
                },
            ],
            fading: [],
            queue: {
                loadKeys: [],
                buildKeys: [],
                loading: 0,
                processingLoad: false,
                processingBuild: false,
            },
            workers: {
                tasks: 0,
                pending: 0,
                inFlight: 0,
                dispatched: 0,
                busyWorkers: 0,
            },
            prefetch: [],
            processing: false,
            profile: {
                mode2D: true,
                preset: 'balanced',
                source: 'offline',
                resolution: 128,
                range: 4,
                relief: 1,
                shadows: true,
                zoom: 14,
            },
            origin: { x: 1, y: 1, z: 14 },
        });
    return { cache, data, tex, image, s };
}
const digest = async (bytes) =>
    createHash('sha256').update(bytes).digest('hex');
const reader = () => ({
    read() {
        throw Error('unexpected bitmap read');
    },
    close() {},
});
const samples = (s) =>
    [1, 501, 1001].map((atMs) => ({ ...decodeSnapshot(s()), atMs }));
async function run(f, options = {}) {
    return decodeFingerprint(
        await fingerprintResidence(() => f.cache.entries(), f.s, {
            digest,
            reader: reader(),
            ...options,
        })
    );
}
it('hashes exact typed views and deduplicates shared images, while hashing CPU heights separately', async () => {
    const f = fixture(),
        buffer = new Uint8Array([8, 9, 1, 2, 3, 4, 7, 6]);
    f.data.pixelData = buffer.subarray(2, 6);
    const out = await run(f);
    expect(out.hashedResources).toBe(2);
    expect(out.hashedBytes).toBe(20);
    expect(out.entries[0].elev.sha256).toBe(await digest(f.image.data));
    expect(out.entries[0].pixelData.sha256).toBe(
        await digest(new Uint8Array([1, 2, 3, 4]))
    );
    expect(out.entries[0].elev).toEqual(out.entries[0].color);
});
it('admits only equal complete input content, never RAM or performance', async () => {
    const a = fixture(),
        b = fixture(),
        r = await run(a),
        c = await run(b);
    const gate = admitContentPair(r, c, samples(a.s), samples(b.s));
    expect(gate.contentMatched).toBe(true);
    expect(gate.memoryComparisonAdmitted).toBe(false);
    expect(gate.performanceAdmitted).toBe(false);
});
it('rejects a changed inactive raster at equal key and size', async () => {
    const a = fixture(),
        b = fixture();
    for (const f of [a, b])
        f.cache.set('inactive', {
            ...f.data,
            elev: {
                ...f.tex,
                image: { ...f.image, data: f.image.data.slice() },
            },
        });
    b.cache.get('inactive').elev.image.data[0]++;
    const gate = admitContentPair(
        await run(a),
        await run(b),
        samples(a.s),
        samples(b.s)
    );
    expect(gate.reasons).toContain('pair:content-mismatch');
});
it('rejects mutated bytes during an asynchronous digest and closes scratch storage', async () => {
    const f = fixture();
    let closed = 0;
    await expect(
        run(f, {
            reader: {
                close() {
                    closed++;
                },
            },
            digest: async (b) => {
                f.image.data[0]++;
                return digest(b);
            },
        })
    ).rejects.toThrow('mutated');
    expect(closed).toBe(1);
});
it('rejects replacement of an owner during digest even with identical metadata', async () => {
    const f = fixture();
    await expect(
        run(f, {
            digest: async (b) => {
                const replacement = { ...f.tex };
                f.data.elev = replacement;
                f.data.color = replacement;
                return digest(b);
            },
        })
    ).rejects.toThrow('owner replaced');
});
it('rejects work starting while preparing hashes', async () => {
    const f = fixture(),
        original = f.s;
    let pending = false;
    f.s = () => {
        const s = original();
        s.workers.pending = pending ? 1 : 0;
        return s;
    };
    await expect(
        run(f, {
            digest: async (b) => {
                pending = true;
                return digest(b);
            },
        })
    ).rejects.toThrow('quiet');
});
it('rejects changes in profile, cache identity or CPU retention during preparation', async () => {
    for (const change of [
        (f) => f.cache.delete('visible'),
        (f) => (f.data.pixelData = null),
    ]) {
        const f = fixture();
        await expect(
            run(f, {
                digest: async (b) => {
                    change(f);
                    return digest(b);
                },
            })
        ).rejects.toThrow('changed');
    }
});
it('rejects a deadline overrun without admitting partial hashes', async () => {
    const f = fixture();
    let n = 0;
    await expect(
        run(f, { now: () => n++ * CONTENT_LIMITS.durationMs })
    ).rejects.toThrow('deadline');
});
it('rejects oversized resources and entry sets without truncating them', async () => {
    const f = fixture();
    f.image.width = 2048;
    f.image.height = 2048;
    await expect(run(f)).rejects.toThrow('dimension');
    const g = fixture();
    for (let i = 0; i < 160; i++) g.cache.set('k' + i, g.data);
    await expect(run(g)).rejects.toThrow('entry bound');
});
it('rejects unknown content digests and malformed partial reports', async () => {
    const f = fixture();
    await expect(run(f, { digest: async () => '' })).rejects.toThrow('digest');
    const r = await run(f),
        bad = structuredClone(r);
    bad.entries = [];
    expect(
        admitContentPair(r, bad, samples(f.s), samples(f.s)).contentMatched
    ).toBe(false);
});
it('excludes experimental normal pixels from input matching', async () => {
    const a = fixture(),
        b = fixture();
    for (const f of [a, b])
        f.data.normal = {
            ...f.tex,
            image: { ...f.image, data: new Uint8Array(16) },
        };
    b.data.normal.image.data.fill(5);
    expect(
        admitContentPair(await run(a), await run(b), samples(a.s), samples(b.s))
            .contentMatched
    ).toBe(true);
});
it('requires a matching residence proof from the same preparation', async () => {
    const a = fixture(),
        b = fixture(),
        r = await run(a),
        c = await run(b),
        wrong = samples(b.s);
    wrong.forEach((s) => (s.profile.zoom = 15));
    expect(admitContentPair(r, c, samples(a.s), wrong).contentMatched).toBe(
        false
    );
});
it('rejects a cumulative byte overrun and closes scratch storage', async () => {
    const f = fixture();
    let closed = 0;
    await expect(
        run(f, {
            byteBudget: 16,
            reader: {
                close() {
                    closed++;
                },
            },
        })
    ).rejects.toThrow('cumulative');
    expect(closed).toBe(1);
});
it('rejects omitted CPU heights and a missing raster at otherwise identical keys', async () => {
    const f = fixture(),
        r = await run(f);
    for (const change of [
        (c) => (c.entries[0].pixelData = null),
        (c) => (c.entries[0].elev = null),
        (c) => (c.entries[0].elev.width = 3),
    ]) {
        const c = structuredClone(r);
        change(c);
        expect(
            admitContentPair(r, c, samples(f.s), samples(f.s)).contentMatched
        ).toBe(false);
    }
});
it('rejects a sampling parameter or image owner changing during digest', async () => {
    for (const change of [
        (f) => (f.tex.flipY = true),
        (f) => (f.tex.image = { ...f.image }),
        (f) => (f.image.data = f.image.data.slice()),
    ]) {
        const f = fixture();
        await expect(
            run(f, {
                digest: async (b) => {
                    change(f);
                    return digest(b);
                },
            })
        ).rejects.toThrow('owner replaced');
    }
});
it('rejects missing worker observations and always closes the reader', async () => {
    const f = fixture(),
        s = f.s;
    f.s = () => {
        const value = s();
        delete value.workers.pending;
        return value;
    };
    let closed = 0;
    await expect(
        run(f, {
            reader: {
                close() {
                    closed++;
                },
            },
        })
    ).rejects.toThrow('quiet');
    expect(closed).toBe(1);
});
it('rejects a reversed or invalid preparation clock', async () => {
    for (const time of [
        () => NaN,
        (() => {
            let t = 100;
            return () => t--;
        })(),
    ])
        await expect(run(fixture(), { now: time })).rejects.toThrow('clock');
});
it('rejects different image or CPU buffer sharing at equal content and dimensions', async () => {
    for (const mode of ['image', 'heights']) {
        const a = fixture(),
            b = fixture();
        if (mode === 'image') {
            a.data.color = { ...a.tex };
            b.data.color = {
                ...b.tex,
                image: { ...b.image, data: b.image.data.slice() },
            };
        } else {
            for (const f of [a, b]) f.cache.set('inactive', { ...f.data });
            b.cache.get('inactive').pixelData = b.data.pixelData.slice();
        }
        const gate = admitContentPair(
            await run(a),
            await run(b),
            samples(a.s),
            samples(b.s)
        );
        expect(gate.residenceMatched).toBe(true);
        expect(gate.contentMatched).toBe(false);
        expect(gate.reasons).toContain('pair:content-mismatch');
    }
});
