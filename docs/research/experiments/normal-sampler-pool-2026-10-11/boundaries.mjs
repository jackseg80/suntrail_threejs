import { state } from './fixture-state.mjs';
export { state };
export const activeTiles = new Map();
const disabled = () => {
    throw new Error('Disabled ancillary fixture path unexpectedly used');
};
export const createForestForTile = disabled,
    loadPOIsForTile = disabled,
    loadBuildingsForTile = disabled,
    loadHydrologyForTile = disabled;
export const reportNetworkFailure = disabled;
export function reportNetworkSuccess() {}
export function rotateMapTilerKey() {
    return false;
}
