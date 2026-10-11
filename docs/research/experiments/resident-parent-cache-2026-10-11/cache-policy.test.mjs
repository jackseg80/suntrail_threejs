import test from 'node:test';
import assert from 'node:assert/strict';
import { ParentStore } from './parent-store.mjs';
import { CachedChild, TexelCache } from './cached-child.mjs';
const meta = {
    source: 'test',
    version: 'v1',
    generation: '1',
    decodePolicy: 'rgb',
    z: 12,
    x: 1,
    y: 2,
    width: 8,
    height: 8,
};
const raster = () => {
    const p = new Uint8ClampedArray(256);
    for (let i = 0; i < 64; i++) {
        const n = 100000 + i * 3;
        p.set([n >> 16, (n >> 8) & 255, n & 255, 255], i * 4);
    }
    return p;
};
const setup = async (budget = 64) => {
    const store = new ParentStore(256),
        owner = await store.request(meta, raster),
        pool = new TexelCache(budget);
    const base = owner.child(14, 4, 8),
        child = new CachedChild(base, pool);
    return { store, owner, pool, base, child };
};
test('cache collisions and tiny budgets remain exact across alternating nodes and children', async () => {
    const { owner, pool, child } = await setup(16),
        otherBase = owner.child(14, 5, 9),
        other = new CachedChild(otherBase, pool);
    for (let i = 0; i < 300; i++) {
        const x = i % 8,
            y = (i * 3) % 8;
        assert.equal(child.height(x, y), newHeight(x, y));
        assert.equal(other.height(x, y), otherBase.height(x, y));
    }
    function newHeight(x, y) {
        const d = owner.child(14, 4, 8);
        const h = d.height(x, y);
        d.release();
        return h;
    }
    assert.equal(pool.stats().byteBudgetUsed, 16);
    assert(pool.stats().collisions > 0);
    child.release();
    other.release();
    owner.release();
    assert.equal(pool.stats().byteBudgetUsed, 0);
});
test('hits store physical height and preserve changing exaggeration including zero', async () => {
    const { owner, pool, child, base } = await setup();
    for (const ex of [1, 2.5, 0, 5, 1])
        assert.equal(child.height(1, 2, ex), base.height(1, 2, ex));
    assert.equal(pool.stats().misses, 1);
    assert.equal(pool.stats().hits, 4);
    child.release();
    owner.release();
});
test('reset forbids stale cache hits and new identical coordinates use a new source', async () => {
    const { store, owner, pool, child } = await setup();
    child.height(1, 1);
    store.reset();
    assert.throws(() => child.height(1, 1), /stale/);
    const newer = await store.request(meta, () => {
        const p = raster();
        p.fill(0);
        return p;
    });
    const other = new CachedChild(newer.child(14, 4, 8), pool);
    assert.equal(other.height(1, 1), -10000);
    child.release();
    owner.release();
    other.release();
    newer.release();
    assert.equal(pool.stats().owners, 0);
});
test('eviction cannot read a cached owner and leaves active cached child valid', async () => {
    const { store, owner, pool, child } = await setup();
    const cached = new CachedChild(owner.child(14, 4, 8, 'cache'), pool);
    const value = cached.height(1, 1);
    store.evictCacheOwners();
    assert.throws(() => cached.height(1, 1), /Released/);
    assert.equal(child.height(1, 1), value);
    cached.release();
    child.release();
    owner.release();
    assert.equal(pool.stats().byteBudgetUsed, 0);
});
test('global array budget remains fixed with sixty-four live descriptors and returns to zero', async () => {
    const { owner, pool, child } = await setup(65536),
        children = [child];
    for (let i = 0; i < 63; i++)
        children.push(
            new CachedChild(
                owner.child(14, 4 + (i % 4), 8 + ((i >> 2) % 4)),
                pool
            )
        );
    for (const c of children) c.height(1, 1);
    assert.equal(pool.stats().owners, 64);
    assert.equal(pool.stats().byteBudgetUsed, 65536);
    assert.equal(pool.stats().uniqueBuffers, 3);
    for (const c of children) c.release();
    owner.release();
    assert.equal(pool.stats().byteBudgetUsed, 0);
});
test('owner release forbids previously cached results, is idempotent and keeps sibling', async () => {
    const { owner, pool, child } = await setup();
    const sibling = new CachedChild(owner.child(14, 4, 8), pool);
    child.height(1, 1);
    child.release();
    assert.equal(child.release(), false);
    assert.throws(() => child.height(1, 1), /Released/);
    assert(Number.isFinite(sibling.height(1, 1)));
    sibling.release();
    owner.release();
});
test('invalid queries cannot populate cache or bypass source validation via external getters', async () => {
    const { store, owner, pool, child } = await setup();
    assert.throws(() => child.height(0.5, 0), /Invalid/);
    assert.throws(
        () =>
            child.analysis(NaN, 0, { worldX: 0, worldZ: 0, tileSizeMeters: 1 }),
        /Invalid/
    );
    assert.equal(pool.stats().entries, 0);
    assert.throws(
        () =>
            child.analysis(0, 0, {
                get worldX() {
                    store.reset();
                    return 0;
                },
                worldZ: 0,
                tileSizeMeters: 1,
            }),
        /stale/
    );
    child.release();
    owner.release();
});
test('empty cache reallocation respects budget and failure does not poison an entry', () => {
    const pool = new TexelCache(80),
        id = pool.acquire();
    assert.equal(pool.stats().byteBudgetUsed, 64);
    assert.throws(
        () =>
            pool.read(id, 7, () => {
                throw new Error('failed');
            }),
        /failed/
    );
    assert.equal(pool.stats().entries, 0);
    assert.equal(
        pool.read(id, 7, () => 125),
        125
    );
    pool.release(id);
    const next = pool.acquire();
    assert.equal(
        pool.read(next, 7, () => 225),
        225
    );
    pool.release(next);
    assert.equal(pool.stats().uniqueBuffers, 0);
    assert.throws(() => new TexelCache(0), /Invalid/);
});
