// Safe access to window for code that might run in non-browser contexts.
export function getWindow(): (Window & typeof globalThis) | null {
  return typeof window !== 'undefined' ? window : null;
}
