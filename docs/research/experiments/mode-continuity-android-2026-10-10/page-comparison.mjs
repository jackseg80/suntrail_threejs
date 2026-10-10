import { startLoadingObservation } from '../loading-3d-current-attribution-local-2026-10-10/observer.mjs';
import { captureCurrent, currentChecks } from '../loading-3d-current-attribution-local-2026-10-10/page-pilot.mjs';
import { installCommandMarker } from '../loading-pilot-prepared-local-2026-10-09/page-pilot.mjs';
import { finalReleased } from './protocol.mjs';

// Serialized into the WebView. Read-only; no prewarming, loader/camera overrides or GPU readback.
export function ready2D() {
  const a = window.__zoomDiagnostic, s = a?.state;
  if (!s || !s.IS_2D_MODE || document.hidden || s.isFlyingTo || s.isTiltTransitioning ||
      s.isProcessingTiles || a.loadQueue.size || a.fadingOutTiles.size || !a.activeTiles.size) return false;
  return [...a.activeTiles.values()].every(t => t.dataMode2D === true && t.status === 'loaded' &&
    t.mesh && !t.usesFallbackColor && t.mesh.material.opacity >= 0.999);
}
export async function settled2D(page) {
  await page.waitForFunction(ready2D, null, { timeout: 60000 });
  const initial = await page.evaluate(() => ({
    keys: [...window.__zoomDiagnostic.activeTiles.keys()].sort(),
    camera: window.__zoomDiagnostic.state.camera.position.toArray(),
    target: window.__zoomDiagnostic.state.controls.target.toArray(),
  }));
  await page.waitForTimeout(2000);
  if (!await page.evaluate(ready2D)) throw Error('2D admission changed during settling');
  const same = await page.evaluate(v => JSON.stringify(v) === JSON.stringify({
    keys: [...window.__zoomDiagnostic.activeTiles.keys()].sort(),
    camera: window.__zoomDiagnostic.state.camera.position.toArray(),
    target: window.__zoomDiagnostic.state.controls.target.toArray(),
  }), initial);
  if (!same) throw Error('Initial grid or pose is unstable');
}
export async function runPageComparison(page, { record, captureNative, memory, checkInitial }) {
  await settled2D(page);
  await memory('before-2d');
  await settled2D(page);
  const before = await page.evaluate(captureCurrent);
  const keys = await page.evaluate(() => [...window.__zoomDiagnostic.activeTiles.keys()].sort());
  await checkInitial({ profile: before.profile, camera: before.camera, target: before.target, keys });
  await record('before-page', before);
  let marker = false, observer = false;
  try {
    await page.evaluate(installCommandMarker); marker = true;
    const start = await page.evaluate(startLoadingObservation); observer = true;
    if (!start.active) throw Error('Observer did not start');
    await page.locator('#nav-2d-toggle').click();
    const command = await page.evaluate(() => ({ ...window.__loadingCommand.result, handledAfterMs: performance.now() }));
    await record('command', command);
    const brackets = [];
    for (const [targetMs, tag] of [[3000, 'transition-3s'], [8000, 'transition-8s']]) {
      await page.waitForFunction(({ startMs, targetMs }) => performance.now() - startMs >= targetMs,
        { startMs: command.startMs, targetMs }, { timeout: 15000 });
      const beforeCapture = await page.evaluate(() => ({ timeOrigin: performance.timeOrigin, nowMs: performance.now() }));
      await captureNative(tag);
      const afterCapture = await page.evaluate(() => ({ timeOrigin: performance.timeOrigin, nowMs: performance.now() }));
      const memoryResult = await memory(tag);
      const afterMemory = await page.evaluate(() => ({ timeOrigin: performance.timeOrigin, nowMs: performance.now() }));
      brackets.push({ tag, targetMs, beforeCapture, afterCapture, afterMemory, memoryResult });
    }
    await page.waitForFunction(() => window.__loadingCurrentObservation?.result.active === false, null, { timeout: 45000 });
    const o = await page.evaluate(() => window.__loadingCurrentObservation.result);
    await record('observation', o);
    const after = await page.evaluate(captureCurrent);
    await record('after-page', after);
    await record('capture-memory-brackets', brackets);
    await captureNative('after'); await memory('after');
    const checks = { ...currentChecks(before, after, command, o), real3DFinalAndBackdropsReleased: finalReleased(o) };
    await record('page-checks', checks);
    if (!Object.values(checks).every(v => v === true)) throw Error('Comparison pass guard failed');
    return { checks, globalQualification: false };
  } finally {
    await page.evaluate(({ marker, observer }) => {
      if (observer) window.__loadingCurrentObservation?.remove();
      if (marker) window.__loadingCommand?.remove();
    }, { marker, observer });
    const cleanup = await page.evaluate(() => ({ observerAbsent: !window.__loadingCurrentObservation, markerAbsent: !window.__loadingCommand }));
    await record('page-cleanup', cleanup);
    if (!Object.values(cleanup).every(Boolean)) throw Error('Owned page instrumentation cleanup failed');
  }
}
