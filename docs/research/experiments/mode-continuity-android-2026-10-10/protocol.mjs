export const order = ['reference', 'candidate', 'candidate', 'reference'];
export function validCampaign(name, authorization) {
  return /^native-v[1-9]\d*-mode-continuity$/.test(name ?? '') &&
    authorization === '--authorized-mode-continuity-comparison';
}
export function sameInitial(a, b) {
  if (!a || !b || JSON.stringify(a.profile) !== JSON.stringify(b.profile) ||
      JSON.stringify(a.keys) !== JSON.stringify(b.keys)) return false;
  return ['camera', 'target'].every(k => a[k]?.length === 3 && b[k]?.length === 3 &&
    a[k].every((v, i) => Number.isFinite(v) && Number.isFinite(b[k][i]) && Math.abs(v - b[k][i]) <= 0.001));
}
export function finalReleased(observation) {
  const s = observation.samples?.at(-1);
  return !!s && s.mode2D === false && !s.processing && s.pending.length === 0 &&
    s.retained.length === 0 && s.active.length > 0 &&
    s.active.every(t => t.mode2D === false && t.status === 'loaded' && t.mesh && !t.fallbackColor);
}
