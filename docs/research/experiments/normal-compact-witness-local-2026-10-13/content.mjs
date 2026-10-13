import { syncSHA256, hashBytes } from './sync-sha.mjs';
import { bitmapReader, mutableRaster, rasterKind } from './reader.mjs';
export { bitmapReader } from './reader.mjs';
import { admitResidencePair } from '../normal-residency-local-2026-10-12/residency.mjs';
export const CONTENT_LIMITS = {
    entries: 160,
    resourceBytes: 4 * 1024 * 1024,
    totalBytes: 384 * 1024 * 1024,
    durationMs: 30000,
};
const shape = (s) => {
    const { atMs, observerMs, ...rest } = s;
    void atMs;
    void observerMs;
    return JSON.stringify(rest);
};
function quiet(s) {
    const q = s.queue,
        w = s.workers;
    if (
        s.schema !== 2 ||
        !Number.isFinite(s.observerMs) ||
        s.observerMs < 0 ||
        s.observerMs > 5 ||
        s.processing !== false ||
        !s.active.length ||
        s.fading.length ||
        s.prefetch.length ||
        s.active.some((t) => t.status !== 'loaded') ||
        q.loadKeys.length ||
        q.buildKeys.length ||
        q.loading !== 0 ||
        q.processingLoad !== false ||
        q.processingBuild !== false ||
        ['tasks', 'pending', 'inFlight', 'dispatched', 'busyWorkers'].some(
            (k) => w[k] !== 0
        )
    )
        throw new Error('Content preparation requires quiet residence');
}
export async function fingerprintResidence(entries, snapshot, options = {}) {
    const now = options.now ?? (() => performance.now()),
        reader = options.reader ?? bitmapReader(),
        digest =
            options.digest ??
            (async (bytes) =>
                Array.from(
                    new Uint8Array(
                        await crypto.subtle.digest('SHA-256', bytes)
                    ),
                    (b) => b.toString(16).padStart(2, '0')
                ).join(''));
    const started = now();
    let before;
    const mutableImages = new Map(),
        rasterOwners = [];
    let mutableChecks = 0,
        mutableWitnessBytes = 0,
        mutableVerificationBytes = 0,
        mutableVerificationMs = 0,
        mutableSyncHashMs = 0;
    const rows = [],
        images = new Map(),
        buffers = new Map();
    let totalBytes = 0,
        resources = 0,
        peakLiveScratchBytes = 0;
    const byteBudget = Math.min(
        options.byteBudget ?? CONTENT_LIMITS.totalBytes,
        CONTENT_LIMITS.totalBytes
    );
    function parameters(t) {
        return {
            format: t.format,
            type: t.type,
            flipY: t.flipY,
            colorSpace: t.colorSpace,
            premultiplyAlpha: t.premultiplyAlpha,
            unpackAlignment: t.unpackAlignment,
            wrapS: t.wrapS,
            wrapT: t.wrapT,
            magFilter: t.magFilter,
            minFilter: t.minFilter,
            generateMipmaps: t.generateMipmaps,
            anisotropy: t.anisotropy,
            offset: t.offset?.toArray(),
            repeat: t.repeat?.toArray(),
            center: t.center?.toArray(),
            rotation: t.rotation,
            matrixAutoUpdate: t.matrixAutoUpdate,
            matrix: t.matrix?.elements?.slice(),
        };
    }
    function binding(t) {
        return t
            ? {
                  image: t.image,
                  data: t.image?.data,
                  width: t.image?.width,
                  height: t.image?.height,
                  parameters: JSON.stringify(parameters(t)),
              }
            : null;
    }
    function deadline() {
        const elapsed = now() - started;
        if (!Number.isFinite(elapsed) || elapsed < 0)
            throw new Error('Invalid content preparation clock');
        if (elapsed > CONTENT_LIMITS.durationMs)
            throw new Error('Content preparation deadline exceeded');
    }
    function collect() {
        const list = [];
        for (const [key, data] of entries()) {
            if (list.length >= CONTENT_LIMITS.entries)
                throw new Error('Content entry bound exceeded');
            list.push({
                key,
                data,
                elev: data.elev,
                color: data.color,
                overlay: data.overlay,
                pixelData: data.pixelData,
                bindings: {
                    elev: binding(data.elev),
                    color: binding(data.color),
                    overlay: binding(data.overlay),
                },
            });
        }
        return list.sort((a, b) =>
            a.key < b.key ? -1 : a.key > b.key ? 1 : 0
        );
    }
    function unchanged() {
        deadline();
        const s = snapshot();
        quiet(s);
        if (shape(s) !== shape(before))
            throw new Error('Residence changed during content preparation');
        const live = collect();
        if (
            live.length !== rows.length ||
            live.some(
                (r, i) =>
                    r.key !== rows[i].key ||
                    r.data !== rows[i].data ||
                    ['elev', 'color', 'overlay', 'pixelData'].some(
                        (k) => r[k] !== rows[i][k]
                    ) ||
                    ['elev', 'color', 'overlay'].some((k) => {
                        const a = r.bindings[k],
                            b = rows[i].bindings[k];
                        return (
                            !!a !== !!b ||
                            (a &&
                                Object.keys(a).some(
                                    (field) => a[field] !== b[field]
                                ))
                        );
                    })
            )
        )
            throw new Error(
                'Resident owner replaced during content preparation'
            );
    }
    async function bytesHash(view, extraScratch = 0) {
        if (
            !ArrayBuffer.isView(view) ||
            view.byteLength === 0 ||
            view.byteLength > CONTENT_LIMITS.resourceBytes
        )
            throw new Error('Content resource byte bound exceeded');
        totalBytes += view.byteLength;
        if (
            !Number.isFinite(byteBudget) ||
            byteBudget <= 0 ||
            totalBytes > byteBudget
        )
            throw new Error('Content cumulative byte bound exceeded');
        const bytes = new Uint8Array(
                view.buffer,
                view.byteOffset,
                view.byteLength
            ),
            copy = bytes.slice();
        peakLiveScratchBytes = Math.max(
            peakLiveScratchBytes,
            copy.byteLength + extraScratch + mutableWitnessBytes
        );
        const sha256 = await digest(copy);
        if (!/^[a-f0-9]{64}$/.test(sha256))
            throw new Error('Invalid content digest');
        if (bytes.length !== copy.length || bytes.some((b, i) => b !== copy[i]))
            throw new Error('Resident bytes mutated during digest');
        resources++;
        unchanged();
        return { bytes: copy.byteLength, sha256 };
    }
    function bufferIdentity(view, key) {
        if (!buffers.has(view.buffer)) buffers.set(view.buffer, key);
        return {
            bufferAlias: buffers.get(view.buffer),
            byteOffset: view.byteOffset,
            bufferBytes: view.buffer.byteLength,
        };
    }
    async function texture(t, key) {
        if (!t) return null;
        const image = t.image,
            width = Number(image?.width),
            height = Number(image?.height);
        if (
            !Number.isInteger(width) ||
            width <= 0 ||
            !Number.isInteger(height) ||
            height <= 0 ||
            width * height * 4 > CONTENT_LIMITS.resourceBytes
        )
            throw new Error('Content image dimension bound exceeded');
        let value = images.get(image);
        if (!value) {
            if (t.isDataTexture) {
                value = {
                    method: 'typed-array-raw',
                    ...(await bytesHash(image.data)),
                    ...bufferIdentity(image.data, key),
                    width,
                    height,
                    imageAlias: key,
                };
            } else {
                const pixels = reader.read(image);

                if (pixels.byteLength !== width * height * 4)
                    throw new Error('Invalid decoded raster byte count');
                value = {
                    method: 'bitmap-canvas-srgb-rgba',
                    ...(await bytesHash(
                        pixels,
                        pixels.byteLength + width * height * 4
                    )),
                    width,
                    height,
                    imageAlias: key,
                };
            }
            images.set(image, value);
            if (!t.isDataTexture && mutableRaster(image)) {
                mutableWitnessBytes += 32;
                if (mutableWitnessBytes > 4 * 1024 * 1024)
                    throw Error('Mutable canvas witness 4MiB bound exceeded');
                mutableImages.set(image, {
                    ...value,
                    digest: hashBytes(value.sha256),
                });
                peakLiveScratchBytes = Math.max(
                    peakLiveScratchBytes,
                    mutableWitnessBytes + 2 * value.bytes
                );
            }

            rasterOwners.push({
                binding: key,
                kind: t.isDataTexture ? 'typed-array' : rasterKind(image),
                width,
                height,
            });
        }
        if (
            t.image !== image ||
            image.width !== width ||
            image.height !== height
        )
            throw new Error('Resident image owner changed');
        return { ...value, ...parameters(t) };
    }
    function recheckMutableImages() {
        const passStarted = now();
        for (const [image, initial] of mutableImages) {
            unchanged();
            if (
                image.width !== initial.width ||
                image.height !== initial.height
            )
                throw Error('Resident canvas dimensions changed');
            const pixels = reader.read(image);
            if (pixels.byteLength !== initial.bytes)
                throw Error('Invalid decoded raster byte count');
            peakLiveScratchBytes = Math.max(
                peakLiveScratchBytes,
                mutableWitnessBytes + 2 * pixels.byteLength + 1024
            );
            const startedVerification = now();
            totalBytes += pixels.byteLength;
            if (totalBytes > byteBudget)
                throw Error(
                    'Content cumulative byte bound exceeded during mutable verification'
                );
            const checked = syncSHA256(pixels),
                endedVerification = now();
            if (
                !Number.isFinite(startedVerification) ||
                !Number.isFinite(endedVerification) ||
                endedVerification < startedVerification
            )
                throw Error('Invalid mutable verification clock');
            mutableSyncHashMs += endedVerification - startedVerification;
            mutableVerificationBytes += pixels.byteLength;
            deadline();
            mutableChecks++;
            if (checked.some((v, i) => v !== initial.digest[i]))
                throw Error(
                    'Resident canvas pixels changed during content preparation'
                );
        }
        const passEnded = now();
        if (
            !Number.isFinite(passStarted) ||
            !Number.isFinite(passEnded) ||
            passEnded < passStarted
        )
            throw Error('Invalid mutable final pass clock');
        mutableVerificationMs = passEnded - passStarted;
        deadline();
    }
    try {
        before = snapshot();
        quiet(before);
        rows.push(...collect());
        if (rows.length === 0) throw new Error('No resident content');
        const result = [];
        for (const row of rows) {
            unchanged();
            result.push({
                key: row.key,
                elev: await texture(row.elev, row.key + ':elev'),
                color: await texture(row.color, row.key + ':color'),
                overlay: await texture(row.overlay, row.key + ':overlay'),
                pixelData: row.pixelData
                    ? {
                          ...(await bytesHash(row.pixelData)),
                          ...bufferIdentity(
                              row.pixelData,
                              row.key + ':pixelData'
                          ),
                      }
                    : null,
            });
        }
        recheckMutableImages();
        unchanged();
        const after = snapshot(),
            ended = now();
        deadline();
        return {
            schema: 1,
            complete: true,
            scope: 'base-rasters-and-resident-heights',
            normalsExcluded: true,
            before,
            after,
            entries: result,
            startedMs: started,
            endedMs: ended,
            elapsedMs: ended - started,
            hashedResources: resources,
            rasterOwners,
            mutableCanvasRechecks: mutableChecks,
            mutableWitnessBytes,
            mutableWitnessRepresentation: 'sha256-32',
            mutableVerificationBytes,
            mutableVerificationMs,
            mutableSyncHashMs,
            hashedBytes: totalBytes,
            peakLiveScratchBytes,
            performanceWindow: false,
            nativeQualified: false,
        };
    } finally {
        reader.close();
        rows.length = 0;
        images.clear();
        mutableImages.clear();

        buffers.clear();
    }
}
export function admitContentPair(
    reference,
    candidate,
    referenceSamples,
    candidateSamples
) {
    const residence = admitResidencePair(referenceSamples, candidateSamples),
        reasons = [...residence.reasons];
    try {
        for (const [label, f, samples] of [
            ['reference', reference, referenceSamples],
            ['candidate', candidate, candidateSamples],
        ]) {
            if (
                f.schema !== 1 ||
                f.complete !== true ||
                f.scope !== 'base-rasters-and-resident-heights' ||
                f.normalsExcluded !== true ||
                f.performanceWindow !== false ||
                f.elapsedMs < 0 ||
                !Number.isFinite(f.elapsedMs) ||
                f.elapsedMs > CONTENT_LIMITS.durationMs ||
                f.entries.length === 0 ||
                f.entries.length > CONTENT_LIMITS.entries
            )
                throw new Error(label + ':invalid-fingerprint');
            if (
                shape(f.before) !== shape(f.after) ||
                shape(f.after) !== shape(samples.at(-1))
            )
                throw new Error(label + ':fingerprint-residence-mismatch');
            if (
                JSON.stringify(f.entries.map((e) => e.key)) !==
                JSON.stringify(f.after.cache.entries.map((e) => e.key))
            )
                throw new Error(label + ':partial-cache-content');
            for (const e of f.entries) {
                if (!e.elev || !e.color)
                    throw new Error(label + ':missing-base-raster');
                const m = f.after.cache.entries.find((x) => x.key === e.key);
                if ((e.pixelData?.bytes ?? 0) !== m.pixelDataBytes)
                    throw new Error(label + ':partial-cpu-heights');
                for (const key of ['elev', 'color', 'overlay', 'pixelData']) {
                    const x = e[key];
                    if (
                        x &&
                        (!/^[a-f0-9]{64}$/.test(x.sha256) ||
                            !Number.isSafeInteger(x.bytes) ||
                            x.bytes <= 0 ||
                            x.bytes > CONTENT_LIMITS.resourceBytes)
                    )
                        throw new Error(label + ':invalid-resource');
                    if (key !== 'pixelData') {
                        const desc = m[key];
                        if (
                            !!x !== !!desc ||
                            (x &&
                                (x.width !== desc.width ||
                                    x.height !== desc.height ||
                                    x.format !== desc.format ||
                                    x.type !== desc.type ||
                                    x.bytes !==
                                        (desc.dataTexture
                                            ? desc.dataBytes
                                            : desc.width * desc.height * 4) ||
                                    x.method !==
                                        (desc.dataTexture
                                            ? 'typed-array-raw'
                                            : 'bitmap-canvas-srgb-rgba')))
                        )
                            throw new Error(
                                label + ':resource-layout-mismatch'
                            );
                    }
                }
            }
        }
        if (
            JSON.stringify(reference.entries) !==
            JSON.stringify(candidate.entries)
        )
            reasons.push('pair:content-mismatch');
    } catch (e) {
        reasons.push(e.message);
    }
    for (const [label, f] of [
        ['reference', reference],
        ['candidate', candidate],
    ]) {
        try {
            if (f.mutableWitnessRepresentation !== 'sha256-32')
                throw Error('invalid-witness-representation');
            const aliases = new Map();
            for (const row of f.entries)
                for (const slot of ['elev', 'color', 'overlay']) {
                    const x = row[slot];
                    if (x && !aliases.has(x.imageAlias))
                        aliases.set(x.imageAlias, x);
                }
            if (
                !Array.isArray(f.rasterOwners) ||
                f.rasterOwners.length !== aliases.size
            )
                throw Error('missing-raster-owner-kinds');
            for (const owner of f.rasterOwners) {
                const x = aliases.get(owner.binding);
                if (
                    !x ||
                    owner.width !== x.width ||
                    owner.height !== x.height ||
                    (x.method === 'typed-array-raw'
                        ? owner.kind !== 'typed-array'
                        : ![
                              'image-bitmap',
                              'html-canvas',
                              'offscreen-canvas',
                          ].includes(owner.kind))
                )
                    throw Error('invalid-raster-owner-kind');
                aliases.delete(owner.binding);
            }
            if (aliases.size) throw Error('partial-raster-owner-kinds');
        } catch (e) {
            reasons.push(label + ':' + e.message);
        }
    }
    if (
        JSON.stringify(reference.rasterOwners) !==
        JSON.stringify(candidate.rasterOwners)
    )
        reasons.push('pair:raster-owner-kind-mismatch');
    return {
        residenceMatched: residence.residenceMatched,
        contentMatched: reasons.length === 0,
        reasons,
        scope: 'base-rasters-and-resident-heights',
        memoryComparisonAdmitted: false,
        performanceAdmitted: false,
        nativeQualified: false,
    };
}
