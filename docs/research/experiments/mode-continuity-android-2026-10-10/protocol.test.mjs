import test from 'node:test';
import assert from 'node:assert/strict';
import { validCampaign, sameInitial, finalReleased, order } from './protocol.mjs';
import { runNative } from './native-run.mjs';
import vm from 'node:vm';
import { ready2D, runPageComparison } from './page-comparison.mjs';
const state = () => ({ profile: { resolution: 64 }, keys: ['a', 'b'], camera: [1, 2, 3], target: [0, 0, 0] });
const observed = () => ({ samples: [{ mode2D: false, processing: false, pending: [], retained: [],
  active: [{ mode2D: false, status: 'loaded', mesh: true, fallbackColor: false }] }] });
test('ABBA order is explicit', () => assert.deepEqual(order, ['reference', 'candidate', 'candidate', 'reference']));
test('fresh names and explicit comparison authorization required', () => {
  assert(validCampaign('native-v1-mode-continuity', '--authorized-mode-continuity-comparison'));
  for (const n of ['native-v0-mode-continuity', '../native-v1-mode-continuity', 'native-v1-current-3d'])
    assert(!validCampaign(n, '--authorized-mode-continuity-comparison'));
  assert(!validCampaign('native-v1-mode-continuity', '--authorized-current-3d-pilot'));
});
test('unauthorized native entry exits before ADB or filesystem mutation', async () => {
  await assert.rejects(runNative('native-v1-mode-continuity', 'go'), /authorization/);
});
test('identical initial grid and pose accepted with bounded numeric tolerance', () => {
  const a = state(), b = state(); b.camera[0] += 0.0001;
  assert(sameInitial(a, b)); b.camera[0] += 0.002; assert(!sameInitial(a, b));
});
test('different grid, profile and invalid coordinates prevent comparison', () => {
  const a = state();
  for (const modify of [b => b.keys.reverse(), b => b.profile.resolution = 32, b => b.target[0] = NaN]) {
    const b = state(); modify(b); assert(!sameInitial(a, b));
  }
});
test('pending loads or retained flat images prevent successful completion', () => {
  assert(finalReleased(observed()));
  for (const k of ['pending', 'retained']) { const o = observed(); o.samples[0][k].push({}); assert(!finalReleased(o)); }
});
test('fallback, flat, empty, processing and missing meshes are rejected as final relief', () => {
  for (const modify of [s => s.active[0].fallbackColor = true, s => s.active[0].mode2D = true,
    s => s.active[0].mesh = false, s => s.active = [], s => s.processing = true]) {
    const o = observed(); modify(o.samples[0]); assert(!finalReleased(o));
  }
  assert(!finalReleased({ samples: [] }));
});
const browserFixture = () => {
  const tile = { dataMode2D: true, status: 'loaded', mesh: { material: { opacity: 1 } }, usesFallbackColor: false };
  const vector = { toArray: () => [0, 0, 0] };
  const s = { IS_2D_MODE: true, camera: { position: vector }, controls: { target: vector }, renderer: { getPixelRatio: () => 1 } };
  const context = vm.createContext({ document: { hidden: false }, performance: { now: () => 100, timeOrigin: 1 },
    window: { __zoomDiagnostic: { state: s, activeTiles: new Map([['a', tile]]), loadQueue: new Map(), fadingOutTiles: new Map() },
      Capacitor: { isNativePlatform: () => true }, suntrailTileDiagnostics: { snapshot: () => ({ enabled: true, traces: [] }) } } });
  return { context, tile, s };
};
test('2D admission refuses pending, fading, fallback or transparent initial images', () => {
  const { context, tile } = browserFixture();
  const ready = () => vm.runInContext('(' + ready2D.toString() + ')()', context);
  assert(ready()); tile.usesFallbackColor = true; assert(!ready()); tile.usesFallbackColor = false;
  tile.mesh.material.opacity = 0.5; assert(!ready()); tile.mesh.material.opacity = 1;
  context.window.__zoomDiagnostic.loadQueue.set('pending', {}); assert(!ready());
  context.window.__zoomDiagnostic.loadQueue.clear();
  context.window.__zoomDiagnostic.fadingOutTiles.set('retained', tile); assert(!ready());
});
test('failed native screenshot removes only owned page instrumentation', async () => {
  const { context, s } = browserFixture();
  const page = {
    waitForFunction: async () => {}, waitForTimeout: async () => {},
    locator: () => ({ click: async () => { context.window.__loadingCommand.result.startMs = 100; s.IS_2D_MODE = false; } }),
    evaluate: async (fn, arg) => {
      if (fn.name === 'installCommandMarker') {
        context.window.__loadingCommand = { result: { startMs: null, timeOrigin: 1 }, remove: () => delete context.window.__loadingCommand }; return {};
      }
      if (fn.name === 'startLoadingObservation') {
        context.window.__loadingCurrentObservation = { remove: () => delete context.window.__loadingCurrentObservation }; return { active: true };
      }
      context.argument = arg; return vm.runInContext('(' + fn.toString() + ')(argument)', context);
    },
  };
  const records = [];
  await assert.rejects(runPageComparison(page, { record: async (n, d) => records.push({ n, d }),
    captureNative: async () => { throw Error('capture failed'); }, memory: async () => ({}), checkInitial: async () => {} }), /capture failed/);
  assert.equal(context.window.__loadingCommand, undefined);
  assert.equal(context.window.__loadingCurrentObservation, undefined);
  assert.equal(context.window.__zoomDiagnostic.activeTiles.size, 1);
  assert(records.some(r => r.n === 'page-cleanup' && r.d.observerAbsent && r.d.markerAbsent));
});
