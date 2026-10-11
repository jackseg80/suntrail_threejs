const abortError = () =>
    Object.assign(new Error('Aborted'), { name: 'AbortError' });

function canonical(meta, epoch) {
    for (const field of ['source', 'version', 'generation', 'decodePolicy']) {
        if (typeof meta[field] !== 'string' || meta[field].length === 0)
            throw new Error('Invalid source identity');
    }
    for (const field of ['z', 'x', 'y', 'width', 'height']) {
        if (!Number.isSafeInteger(meta[field]))
            throw new Error('Invalid source coordinates');
    }
    if (
        meta.z < 0 ||
        meta.z > 14 ||
        meta.x < 0 ||
        meta.y < 0 ||
        meta.x >= 2 ** meta.z ||
        meta.y >= 2 ** meta.z ||
        meta.width <= 0 ||
        meta.width !== meta.height ||
        !Number.isSafeInteger(meta.width * meta.height * 4)
    )
        throw new Error('Invalid square source raster');
    return JSON.stringify([
        epoch,
        ...[
            'source',
            'version',
            'generation',
            'decodePolicy',
            'z',
            'x',
            'y',
            'width',
            'height',
        ].map((field) => meta[field]),
    ]);
}

/** Isolated CPU experiment. It does not patch Tile, a worker or a renderer. */
export class ParentStore {
    #entries = new Map();
    #epoch = 0;
    #nextOwner = 0;
    #nextBuffer = 0;
    #budget;
    #peak = 0;
    #loads = 0;
    constructor(maxBytes) {
        if (!Number.isSafeInteger(maxBytes) || maxBytes < 0)
            throw new Error('Invalid byte budget');
        this.#budget = maxBytes;
    }
    stats() {
        const buffers = new Set();
        let residentBytes = 0,
            reservedBytes = 0,
            pending = 0,
            waiters = 0;
        const owners = { active: 0, cache: 0, request: 0 };
        const bufferIds = [];
        for (const entry of this.#entries.values()) {
            if (entry.pixels) {
                buffers.add(entry.pixels.buffer);
                residentBytes += entry.pixels.buffer.byteLength;
                bufferIds.push(entry.bufferId);
            } else {
                reservedBytes += entry.bytes;
                pending++;
                waiters += entry.waiters.size;
            }
            for (const kind of entry.owners.values()) owners[kind]++;
        }
        return {
            residentBytes,
            reservedBytes,
            uniqueBuffers: buffers.size,
            sources: this.#entries.size,
            pending,
            waiters,
            owners,
            bufferIds,
            peakAdmittedBytes: this.#peak,
            loads: this.#loads,
            budget: this.#budget,
        };
    }
    async request(meta, loader, { signal, kind = 'request' } = {}) {
        if (!['active', 'cache', 'request'].includes(kind))
            throw new Error('Invalid owner kind');
        if (signal?.aborted) throw abortError();
        const key = canonical(meta, this.#epoch);
        let entry = this.#entries.get(key);
        if (entry?.pixels) return this.#lease(entry, kind);
        if (!entry) {
            const bytes = meta.width * meta.height * 4;
            const stats = this.stats();
            if (
                stats.residentBytes + stats.reservedBytes + bytes >
                this.#budget
            )
                throw new Error('Parent byte budget exceeded');
            entry = {
                key,
                meta: Object.freeze({ ...meta }),
                bytes,
                pixels: null,
                owners: new Map(),
                waiters: new Map(),
                controller: new AbortController(),
            };
            this.#entries.set(key, entry);
            this.#peak = Math.max(
                this.#peak,
                stats.residentBytes + stats.reservedBytes + bytes
            );
            this.#loads++;
            Promise.resolve()
                .then(() => {
                    if (
                        this.#entries.get(key) !== entry ||
                        entry.controller.signal.aborted
                    )
                        throw abortError();
                    return loader(entry.controller.signal);
                })
                .then(
                    (pixels) => this.#loaded(entry, pixels),
                    (error) => this.#failed(entry, error)
                );
        }
        const target = entry;
        return new Promise((resolve, reject) => {
            const token = Symbol();
            const cancel = () => {
                if (!target.waiters.delete(token)) return;
                signal?.removeEventListener('abort', cancel);
                reject(abortError());
                if (
                    !target.waiters.size &&
                    !target.pixels &&
                    this.#entries.get(key) === target
                ) {
                    this.#entries.delete(key);
                    target.controller.abort();
                }
            };
            target.waiters.set(token, {
                resolve,
                reject,
                kind,
                cleanup: () => signal?.removeEventListener('abort', cancel),
            });
            signal?.addEventListener('abort', cancel, { once: true });
        });
    }
    #loaded(entry, pixels) {
        // Late/cancelled replies must not resurrect data or replace a new request
        // for the same key (identity of the pending entry is also required).
        if (this.#entries.get(entry.key) !== entry || !entry.waiters.size)
            return;
        if (
            !(pixels instanceof Uint8ClampedArray) ||
            pixels.byteLength !== entry.bytes ||
            pixels.buffer.byteLength === 0
        ) {
            this.#failed(entry, new Error('Invalid parent pixels'));
            return;
        }
        // One defensive source snapshot; no views into a larger external buffer,
        // no mutable buffer exposed, no implicit transfer detaching other users.
        entry.pixels = new Uint8ClampedArray(pixels);
        entry.bufferId = ++this.#nextBuffer;
        for (const waiter of entry.waiters.values()) {
            waiter.cleanup();
            waiter.resolve(this.#lease(entry, waiter.kind));
        }
        entry.waiters.clear();
    }
    #failed(entry, error) {
        if (this.#entries.get(entry.key) !== entry) return;
        this.#entries.delete(entry.key);
        for (const waiter of entry.waiters.values()) {
            waiter.cleanup();
            waiter.reject(error);
        }
        entry.waiters.clear();
    }
    #lease(entry, kind) {
        const owner = ++this.#nextOwner;
        entry.owners.set(owner, kind);
        const live = () => {
            if (
                this.#entries.get(entry.key) !== entry ||
                !entry.owners.has(owner) ||
                !entry.pixels
            )
                throw new Error('Released or stale parent owner');
            return entry.pixels;
        };
        const release = () => {
            if (!entry.owners.delete(owner)) return false;
            if (!entry.owners.size && this.#entries.get(entry.key) === entry) {
                this.#entries.delete(entry.key);
                entry.pixels = null;
            }
            return true;
        };
        return Object.freeze({
            identity: entry.meta,
            release,
            fork: (nextKind) => {
                live();
                if (!['active', 'cache', 'request'].includes(nextKind))
                    throw new Error('Invalid owner kind');
                return this.#lease(entry, nextKind);
            },
            child: (z, x, y, nextKind = 'active') => {
                live();
                const descriptor = childDescriptor(entry.meta, z, x, y);
                if (!['active', 'cache', 'request'].includes(nextKind))
                    throw new Error('Invalid owner kind');
                return new VirtualChild(
                    this.#lease(entry, nextKind),
                    descriptor
                );
            },
            // Internal pixel read returns a scalar, never a mutable buffer/view.
            channel: (index) => live()[index],
            sample: (sx, sy) =>
                sampleSource(
                    live(),
                    entry.meta.width,
                    entry.meta.height,
                    sx,
                    sy
                ),
        });
    }
    evictCacheOwners() {
        for (const entry of [...this.#entries.values()]) {
            for (const [owner, kind] of entry.owners)
                if (kind === 'cache') entry.owners.delete(owner);
            if (entry.pixels && !entry.owners.size) {
                this.#entries.delete(entry.key);
                entry.pixels = null;
            }
        }
    }
    reset() {
        this.#epoch++;
        const old = [...this.#entries.values()];
        this.#entries.clear();
        for (const entry of old) {
            entry.pixels = null;
            entry.owners.clear();
            for (const waiter of entry.waiters.values()) {
                waiter.cleanup();
                waiter.reject(abortError());
            }
            entry.waiters.clear();
            entry.controller.abort();
        }
    }
}

function childDescriptor(meta, z, x, y) {
    if (
        ![z, x, y].every(Number.isSafeInteger) ||
        z < meta.z ||
        z > 22 ||
        x < 0 ||
        y < 0 ||
        x >= 2 ** z ||
        y >= 2 ** z
    )
        throw new Error('Invalid child coordinates');
    const targetZoom = Math.min(z, 14);
    const hybrid = 2 ** (z - targetZoom);
    const tx = Math.floor(x / hybrid),
        ty = Math.floor(y / hybrid);
    const ratio = 2 ** (targetZoom - meta.z);
    if (
        meta.width % ratio !== 0 ||
        meta.height % ratio !== 0 ||
        Math.floor(tx / ratio) !== meta.x ||
        Math.floor(ty / ratio) !== meta.y
    )
        throw new Error('Child does not belong to divisible parent');
    return Object.freeze({
        z,
        x,
        y,
        width: meta.width,
        height: meta.height,
        ratio,
        sourceX: ((tx % ratio) * meta.width) / ratio,
        sourceY: ((ty % ratio) * meta.height) / ratio,
        elevScale: 1 / hybrid,
        elevOffset: Object.freeze({
            x: (x % hybrid) / hybrid,
            y: (y % hybrid) / hybrid,
        }),
    });
}

// Resolve ownership once for a source interpolation, not once per RGB byte.
// The raw array remains local to this synchronous internal function.
function sampleSource(p, width, height, sx, sy) {
    if (!Number.isFinite(sx) || !Number.isFinite(sy))
        throw new Error('Invalid source position');
    sx = Math.max(0, Math.min(width - 1, sx));
    sy = Math.max(0, Math.min(height - 1, sy));
    const x0 = Math.floor(sx),
        y0 = Math.floor(sy);
    const x1 = Math.min(x0 + 1, width - 1),
        y1 = Math.min(y0 + 1, height - 1);
    const i00 = (y0 * width + x0) * 4,
        i10 = (y0 * width + x1) * 4;
    const i01 = (y1 * width + x0) * 4,
        i11 = (y1 * width + x1) * 4;
    const nearest = (Math.round(sy) * width + Math.round(sx)) * 4;
    const decode = (i) =>
        ((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]) * 0.1 - 10000;
    const valid = (i, h) => p[i + 3] !== 0 && h >= -1000 && h <= 9000;
    const h00 = decode(i00),
        h10 = decode(i10),
        h01 = decode(i01),
        h11 = decode(i11);
    let altitude = decode(nearest);
    if (
        valid(i00, h00) &&
        valid(i10, h10) &&
        valid(i01, h01) &&
        valid(i11, h11)
    ) {
        const fx = sx - x0,
            fy = sy - y0;
        const top = h00 + (h10 - h00) * fx;
        const bottom = h01 + (h11 - h01) * fx;
        altitude = top + (bottom - top) * fy;
    }
    return { altitude, alpha: p[nearest + 3] };
}

export class VirtualChild {
    #lease;
    descriptor;
    constructor(lease, descriptor) {
        this.#lease = lease;
        this.descriptor = descriptor;
        Object.freeze(this);
    }
    release() {
        return this.#lease.release();
    }
    validate() {
        this.#lease.channel(0);
    }
    #sourcePoint(px, py) {
        const d = this.descriptor;
        const sx = Math.max(
            0,
            Math.min(d.width - 1, d.sourceX + (px + 0.5) / d.ratio - 0.5)
        );
        const sy = Math.max(
            0,
            Math.min(d.height - 1, d.sourceY + (py + 0.5) / d.ratio - 0.5)
        );
        return this.#lease.sample(sx, sy);
    }
    texel(x, y) {
        if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y))
            throw new Error('Invalid integer texel');
        const d = this.descriptor;
        const point = this.#sourcePoint(
            Math.max(0, Math.min(d.width - 1, x)),
            Math.max(0, Math.min(d.height - 1, y))
        );
        const n = Math.round((point.altitude + 10000) * 10);
        return [n >> 16, (n >> 8) & 255, n & 255, point.alpha];
    }
    height(x, y, exaggeration = 1) {
        const p = this.texel(x, y);
        return (
            (-10000 + (p[0] * 65536 + p[1] * 256 + p[2]) * 0.1) * exaggeration
        );
    }
    normalHeight(x, y) {
        if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y))
            throw new Error('Invalid integer halo sample');
        const d = this.descriptor;
        return this.#sourcePoint(
            Math.max(-1, Math.min(d.width, x)),
            Math.max(-1, Math.min(d.height, y))
        ).altitude;
    }
    analysis(worldX, worldZ, placement, exaggeration = 1) {
        const d = this.descriptor;
        let rx = (worldX - placement.worldX) / placement.tileSizeMeters + 0.5;
        let ry = (worldZ - placement.worldZ) / placement.tileSizeMeters + 0.5;
        if (d.elevScale < 1) {
            rx = d.elevOffset.x + rx * d.elevScale;
            ry = d.elevOffset.y + ry * d.elevScale;
        }
        const fx = rx * d.width,
            fy = ry * d.height;
        const x0 = Math.floor(fx),
            y0 = Math.floor(fy);
        const x1 = Math.min(x0 + 1, d.width - 1),
            y1 = Math.min(y0 + 1, d.height - 1);
        const dx = fx - x0,
            dy = fy - y0;
        return (
            this.height(x0, y0, exaggeration) * (1 - dx) * (1 - dy) +
            this.height(x1, y0, exaggeration) * dx * (1 - dy) +
            this.height(x0, y1, exaggeration) * (1 - dx) * dy +
            this.height(x1, y1, exaggeration) * dx * dy
        );
    }
    vegetation(localX, localZ, tileSizeMeters, exaggeration = 1) {
        const d = this.descriptor;
        let rx = localX / tileSizeMeters + 0.5,
            ry = localZ / tileSizeMeters + 0.5;
        if (d.elevScale < 1) {
            rx = d.elevOffset.x + rx * d.elevScale;
            ry = d.elevOffset.y + ry * d.elevScale;
        }
        return this.height(
            Math.floor(Math.max(0, Math.min(0.999, rx)) * d.width),
            Math.floor(Math.max(0, Math.min(0.999, ry)) * d.height),
            exaggeration
        );
    }
    routeGrid(gridSize = 128) {
        if (!Number.isSafeInteger(gridSize) || gridSize <= 0)
            throw new Error('Invalid route grid');
        const grid = new Int16Array(gridSize * gridSize),
            d = this.descriptor;
        for (let gy = 0; gy < gridSize; gy++)
            for (let gx = 0; gx < gridSize; gx++) {
                const x = Math.min(
                    d.width - 1,
                    Math.floor((gx * d.width) / gridSize)
                );
                const y = Math.min(
                    d.height - 1,
                    Math.floor((gy * d.height) / gridSize)
                );
                grid[gy * gridSize + gx] = Math.max(
                    -32768,
                    Math.min(32767, Math.round(this.height(x, y, 1)))
                );
            }
        return grid;
    }
}
