// outputs/progressive-terrain/loading-phase-summary-local-2026-10-11/lab/tileDiagnosticPhases.ts
function summarizeTilePhases(traces2, traceIds, enabled2) {
  if (!Array.isArray(traceIds) || traceIds.length > 128 || traceIds.some((id) => !Number.isSafeInteger(id) || id < 1) || new Set(traceIds).size !== traceIds.length) {
    throw new Error("Bounded unique trace IDs required");
  }
  if (!enabled2) return { enabled: false, schemaVersion: 1, traces: [] };
  const bits = {
    "load-started": 1,
    "memory-cache-hit": 2,
    "worker-dispatched": 4,
    "worker-completed": 8,
    failed: 16,
    disposed: 32
  };
  return {
    enabled: true,
    schemaVersion: 1,
    traces: traceIds.map((id) => {
      const trace = traces2.get(id);
      if (!trace || trace.id !== id) {
        throw new Error("Exact live trace required");
      }
      if (trace.events.length > 256) {
        throw new Error("Bounded selected phase history required");
      }
      let phaseMask = 0;
      for (const event of trace.events)
        phaseMask |= bits[event.phase] ?? 0;
      return {
        id,
        key: trace.key,
        mode: trace.mode,
        cacheOnly: trace.cacheOnly,
        phaseMask
      };
    })
  };
}

// phase-fixture:cache
function getTileCacheStats() {
  window.__phaseCacheReads = (window.__phaseCacheReads ?? 0) + 1;
  return {};
}

// outputs/progressive-terrain/loading-phase-summary-local-2026-10-11/lab/tileDiagnostics.ts
var MAX_TRACES = 2e3;
var sessionStartedAt = (/* @__PURE__ */ new Date()).toISOString();
var traces = /* @__PURE__ */ new Map();
var nextTraceId = 1;
var enabled = false;
function now() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}
function round(value) {
  return Math.round(value * 100) / 100;
}
function queryEnablesDiagnostics() {
  if (false) return true;
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get(
      "tileDiagnostics"
    ) === "1";
  } catch {
    return false;
  }
}
function isTileDiagnosticsEnabled() {
  return enabled;
}
function enableTileDiagnostics() {
  enabled = true;
  if (typeof document !== "undefined") {
    document.documentElement.dataset.tileDiagnostics = "enabled";
    installTileDiagnosticSnapshotControl();
  }
}
function disableTileDiagnostics() {
  enabled = false;
  if (typeof document !== "undefined")
    document.documentElement.dataset.tileDiagnostics = "disabled";
}
function clearTileDiagnostics() {
  traces.clear();
  nextTraceId = 1;
}
function beginTileTrace(tile) {
  if (!enabled) return null;
  if (traces.size >= MAX_TRACES) {
    const oldestId = traces.keys().next().value;
    if (oldestId !== void 0) traces.delete(oldestId);
  }
  const id = nextTraceId++;
  const startedAtMs = now();
  traces.set(id, {
    id,
    key: tile.key,
    x: tile.tx,
    y: tile.ty,
    zoom: tile.zoom,
    cacheOnly: tile.cacheOnly,
    mode: tile.is2D ? "2d" : "3d",
    preset: tile.preset,
    startedAtMs: round(startedAtMs),
    events: [{ atMs: 0, phase: "created" }],
    resources: []
  });
  return id;
}
function markTileTrace(traceId, phase, details) {
  if (!enabled || traceId == null) return;
  const trace = traces.get(traceId);
  if (!trace) return;
  trace.events.push({
    atMs: round(now() - trace.startedAtMs),
    phase,
    details
  });
}
function recordTileResource(traceId, diagnostic) {
  if (!enabled || traceId == null) return;
  const trace = traces.get(traceId);
  if (!trace) return;
  trace.resources.push({
    ...diagnostic,
    atMs: round(now() - trace.startedAtMs),
    durationMs: round(diagnostic.durationMs),
    cacheLookupMs: diagnostic.cacheLookupMs === void 0 ? void 0 : round(diagnostic.cacheLookupMs),
    readMs: diagnostic.readMs === void 0 ? void 0 : round(diagnostic.readMs),
    networkMs: diagnostic.networkMs === void 0 ? void 0 : round(diagnostic.networkMs),
    decodeMs: diagnostic.decodeMs === void 0 ? void 0 : round(diagnostic.decodeMs)
  });
}
function getTileDiagnosticPhaseSummary(traceIds) {
  return summarizeTilePhases(traces, traceIds, enabled);
}
function getTileDiagnosticSnapshot() {
  const width = typeof window === "undefined" ? 0 : window.innerWidth;
  const height = typeof window === "undefined" ? 0 : window.innerHeight;
  return {
    enabled,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    sessionStartedAt,
    environment: {
      userAgent: typeof navigator === "undefined" ? "" : navigator.userAgent,
      viewport: `${width}x${height}`,
      devicePixelRatio: typeof window === "undefined" ? 1 : window.devicePixelRatio || 1,
      hardwareConcurrency: typeof navigator === "undefined" ? null : navigator.hardwareConcurrency || null
    },
    cache: getTileCacheStats(),
    traces: Array.from(traces.values()).map((trace) => ({
      ...trace,
      events: trace.events.map((event) => ({
        ...event,
        details: event.details ? { ...event.details } : void 0
      })),
      resources: trace.resources.map((resource) => ({ ...resource }))
    }))
  };
}
function downloadTileDiagnostics() {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const json = JSON.stringify(getTileDiagnosticSnapshot(), null, 2);
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json" })
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `suntrail-tile-diagnostics-${Date.now()}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
function publishTileDiagnosticSnapshot() {
  if (typeof document === "undefined") return;
  let output = document.getElementById("suntrail-tile-diagnostics-data");
  if (!output) {
    output = document.createElement("script");
    output.id = "suntrail-tile-diagnostics-data";
    output.setAttribute("type", "application/json");
    output.hidden = true;
    document.documentElement.appendChild(output);
  }
  output.textContent = JSON.stringify(getTileDiagnosticSnapshot());
}
function installTileDiagnosticSnapshotControl() {
  if (typeof document === "undefined" || !enabled) return;
  if (document.getElementById("suntrail-tile-diagnostics-snapshot")) return;
  const button = document.createElement("button");
  button.id = "suntrail-tile-diagnostics-snapshot";
  button.type = "button";
  button.setAttribute("aria-label", "Publier le diagnostic des tuiles");
  button.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0.01;padding:0;border:0;z-index:2147483647";
  button.addEventListener("click", publishTileDiagnosticSnapshot);
  document.body.appendChild(button);
  for (const action of [
    { id: "east", axis: "x", direction: 1 },
    { id: "west", axis: "x", direction: -1 },
    { id: "south", axis: "z", direction: 1 },
    { id: "north", axis: "z", direction: -1 }
  ]) {
    const actionId = `suntrail-tile-diagnostics-pan-${action.id}`;
    if (document.getElementById(actionId)) continue;
    const panButton = document.createElement("button");
    panButton.id = actionId;
    panButton.type = "button";
    panButton.setAttribute(
      "aria-label",
      `D\xE9placer la carte de diagnostic vers ${action.id}`
    );
    panButton.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0.01;padding:0;border:0;z-index:2147483647";
    panButton.addEventListener("click", () => {
      window.dispatchEvent(
        new CustomEvent("suntrail:tileDiagnosticPan", {
          detail: {
            axis: action.axis,
            direction: action.direction
          }
        })
      );
    });
    document.body.appendChild(panButton);
  }
}
if (queryEnablesDiagnostics()) enabled = true;
if (typeof window !== "undefined") {
  window.suntrailTileDiagnostics = {
    enable: enableTileDiagnostics,
    disable: disableTileDiagnostics,
    clear: clearTileDiagnostics,
    snapshot: getTileDiagnosticSnapshot,
    phaseSummary: getTileDiagnosticPhaseSummary,
    download: downloadTileDiagnostics
  };
  document.documentElement.dataset.tileDiagnostics = enabled ? "enabled" : "disabled";
  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      installTileDiagnosticSnapshotControl,
      { once: true }
    );
  } else {
    installTileDiagnosticSnapshotControl();
  }
  window.addEventListener(
    "suntrail:requestTileDiagnostics",
    publishTileDiagnosticSnapshot
  );
  if (typeof MutationObserver !== "undefined") {
    const snapshotRequestObserver = new MutationObserver((mutations) => {
      if (mutations.some(
        (mutation) => mutation.attributeName === "data-tile-diagnostics-request"
      )) {
        publishTileDiagnosticSnapshot();
      }
    });
    snapshotRequestObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-tile-diagnostics-request"]
    });
  }
}
export {
  beginTileTrace,
  clearTileDiagnostics,
  disableTileDiagnostics,
  downloadTileDiagnostics,
  enableTileDiagnostics,
  getTileDiagnosticPhaseSummary,
  getTileDiagnosticSnapshot,
  isTileDiagnosticsEnabled,
  markTileTrace,
  recordTileResource
};
