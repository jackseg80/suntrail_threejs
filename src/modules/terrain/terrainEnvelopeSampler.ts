import { Box3 } from 'three';

interface EnvelopeTile {
    status: string;
    bounds?: unknown;
}

type Sampler = (x: number, z: number) => number | null;

/**
 * Conservative rejection only, for one synchronous analysis invocation.
 * Inside the union rectangle the original selector/sampler remains authoritative.
 * Never retain this callback across tile/bounds changes or an async boundary.
 * No tile or pixel buffer is captured; only four coordinates and the fallback.
 */
export function createTerrainEnvelopeSampler(
    tiles: Iterable<EnvelopeTile | null>,
    sample: Sampler
): Sampler {
    let minX = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxZ = -Infinity;
    for (const tile of tiles) {
        if (!tile || tile.status !== 'loaded' || !tile.bounds) continue;
        const bounds = tile.bounds;
        // Opaque/custom predicates cannot be bounded safely. Delegate everything.
        if (
            !(bounds instanceof Box3) ||
            Object.getPrototypeOf(bounds) !== Box3.prototype ||
            bounds.containsPoint !== Box3.prototype.containsPoint ||
            !Number.isFinite(bounds.min.x) ||
            !Number.isFinite(bounds.min.y) ||
            !Number.isFinite(bounds.min.z) ||
            !Number.isFinite(bounds.max.x) ||
            !Number.isFinite(bounds.max.y) ||
            !Number.isFinite(bounds.max.z)
        ) {
            return sample;
        }
        minX = Math.min(minX, bounds.min.x);
        minZ = Math.min(minZ, bounds.min.z);
        maxX = Math.max(maxX, bounds.max.x);
        maxZ = Math.max(maxZ, bounds.max.z);
    }
    return (x, z) => {
        // Nonfinite inputs retain even the reference's unusual NaN behavior.
        if (
            Number.isFinite(x) &&
            Number.isFinite(z) &&
            (x < minX || x > maxX || z < minZ || z > maxZ)
        ) {
            return null;
        }
        return sample(x, z);
    };
}
