// WebMCP access point.
// Real browsers with WebMCP expose navigator.modelContext.
// Most browsers don't have it yet, so in DEVELOPMENT we use a small stand-in
// ("dev shim") that stores the tools, so you can test them in the Agent Tools panel.
// In a production build without native support, tools are simply not registered.

const devTools = new Map();
const listeners = new Set();
let snapshot = [];

function emit() {
  snapshot = [...devTools.values()];
  listeners.forEach(fn => fn());
}

const devShim = {
  registerTool(tool) {
    if (devTools.has(tool.name)) throw new Error(`Tool "${tool.name}" is already registered`);
    devTools.set(tool.name, tool);
    emit();
  },
  unregisterTool(name) {
    devTools.delete(name);
    emit();
  }
};

export const hasNativeWebMcp = typeof navigator !== 'undefined' && 'modelContext' in navigator;

export function getModelContext() {
  if (hasNativeWebMcp) return navigator.modelContext;
  if (import.meta.env.DEV) return devShim;
  return null;
}

// For the dev Agent Tools panel (useSyncExternalStore)
export function subscribeDevTools(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function getDevTools() {
  return snapshot;
}

// What a WebMCP host passes to execute(input, client) - dev version
export const devClient = {
  requestUserInteraction: callback => callback()
};
