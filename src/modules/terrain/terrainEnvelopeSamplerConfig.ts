/** Build opt-in only; URLs and persisted settings cannot enable this experiment. */
export function isSolarTerrainEnvelopeEnabled(): boolean {
    return import.meta.env.VITE_SOLAR_TERRAIN_ENVELOPE === '1';
}
