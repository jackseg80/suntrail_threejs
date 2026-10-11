import { VirtualChild } from './parent-store.mjs';

/** One global direct-mapped CPU texel cache. Its typed arrays are budgeted,
 * independently of the number of children. No source/child object is stored. */
export class TexelCache {
    #capacity;
    #owners = null;
    #keys = null;
    #heights = null;
    #users = new Set();
    #nextId = 0;
    #hits = 0;
    #misses = 0;
    #collisions = 0;
    #peak = 0;
    constructor(maxBytes) {
        if (!Number.isSafeInteger(maxBytes) || maxBytes < 16)
            throw new Error('Invalid texel byte budget');
        const maximum = Math.floor(maxBytes / 16);
        this.#capacity = 2 ** Math.floor(Math.log2(maximum));
        if (this.#capacity > 2 ** 20)
            throw new Error('Cache capacity too large for experiment');
    }
    acquire() {
        if (++this.#nextId >= 2 ** 32)
            throw new Error('Cache identity exhausted');
        if (!this.#owners) {
            this.#owners = new Uint32Array(this.#capacity);
            this.#keys = new Uint32Array(this.#capacity);
            this.#heights = new Float64Array(this.#capacity);
            this.#peak = this.#capacity * 16;
        }
        const id = this.#nextId;
        this.#users.add(id);
        return id;
    }
    read(id, key, compute) {
        if (!this.#users.has(id)) throw new Error('Released cache owner');
        const slot = this.slot(id, key);
        if (this.#owners[slot] === id && this.#keys[slot] === key) {
            this.#hits++;
            return this.#heights[slot];
        }
        this.#misses++;
        if (this.#owners[slot] !== 0) this.#collisions++;
        const height = compute();
        // A failing computation never marks a slot as filled.
        this.#owners[slot] = id;
        this.#keys[slot] = key;
        this.#heights[slot] = height;
        return height;
    }
    slot(id, key) {
        return (
            ((key ^ (key >>> 10) ^ Math.imul(id, 0x9e3779b1)) >>> 0) &
            (this.#capacity - 1)
        );
    }
    release(id) {
        if (!this.#users.delete(id)) return false;
        for (let i = 0; i < this.#capacity; i++)
            if (this.#owners[i] === id) this.#owners[i] = 0;
        if (!this.#users.size) this.#owners = this.#keys = this.#heights = null;
        return true;
    }
    stats() {
        let entries = 0;
        if (this.#owners)
            for (const owner of this.#owners) if (owner !== 0) entries++;
        return {
            capacity: this.#capacity,
            byteBudgetUsed: this.#owners
                ? this.#owners.byteLength +
                  this.#keys.byteLength +
                  this.#heights.byteLength
                : 0,
            uniqueBuffers: this.#owners
                ? new Set([
                      this.#owners.buffer,
                      this.#keys.buffer,
                      this.#heights.buffer,
                  ]).size
                : 0,
            owners: this.#users.size,
            entries,
            hits: this.#hits,
            misses: this.#misses,
            collisions: this.#collisions,
            peakBytes: this.#peak,
        };
    }
}

/** Composition preserves actual base consumer arithmetic. Cache stores physical
 * decoded heights only; exaggeration is applied at each read before bilinear. */
export class CachedChild {
    #base;
    #pool;
    #id;
    #closed = false;
    #guarded = false;
    descriptor;
    constructor(base, pool) {
        base.validate();
        this.#base = base;
        this.#pool = pool;
        this.#id = pool.acquire();
        this.descriptor = base.descriptor;
        if (this.descriptor.width * this.descriptor.height >= 2 ** 32) {
            pool.release(this.#id);
            throw new Error('Texel key too large');
        }
        Object.freeze(this);
    }
    #validate() {
        if (this.#closed) throw new Error('Released cached child');
        this.#base.validate();
    }
    release() {
        if (this.#closed) return false;
        this.#closed = true;
        this.#pool.release(this.#id);
        return this.#base.release();
    }
    #call(method, args) {
        this.#validate();
        this.#guarded = true;
        try {
            return VirtualChild.prototype[method].apply(this, args);
        } finally {
            this.#guarded = false;
        }
    }
    height(x, y, exaggeration = 1) {
        if (!this.#guarded) this.#validate();
        if (
            !Number.isSafeInteger(x) ||
            !Number.isSafeInteger(y) ||
            !Number.isFinite(exaggeration)
        )
            throw new Error('Invalid cached height');
        const d = this.descriptor;
        x = Math.max(0, Math.min(d.width - 1, x));
        y = Math.max(0, Math.min(d.height - 1, y));
        return (
            this.#pool.read(this.#id, y * d.width + x, () =>
                this.#base.height(x, y, 1)
            ) * exaggeration
        );
    }
    analysis(worldX, worldZ, placement, exaggeration = 1) {
        // Read potentially external property getters before validating owner.
        const local = {
            worldX: placement.worldX,
            worldZ: placement.worldZ,
            tileSizeMeters: placement.tileSizeMeters,
        };
        if (
            ![
                worldX,
                worldZ,
                local.worldX,
                local.worldZ,
                local.tileSizeMeters,
                exaggeration,
            ].every(Number.isFinite) ||
            local.tileSizeMeters <= 0
        )
            throw new Error('Invalid analysis coordinates');
        return this.#call('analysis', [worldX, worldZ, local, exaggeration]);
    }
    vegetation(localX, localZ, tileSizeMeters, exaggeration = 1) {
        if (
            ![localX, localZ, tileSizeMeters, exaggeration].every(
                Number.isFinite
            ) ||
            tileSizeMeters <= 0
        )
            throw new Error('Invalid vegetation coordinates');
        return this.#call('vegetation', [
            localX,
            localZ,
            tileSizeMeters,
            exaggeration,
        ]);
    }
    routeGrid(gridSize = 128) {
        return this.#call('routeGrid', [gridSize]);
    }
    texel(x, y) {
        this.#validate();
        return this.#base.texel(x, y);
    }
    normalHeight(x, y) {
        this.#validate();
        return this.#base.normalHeight(x, y);
    }
}
