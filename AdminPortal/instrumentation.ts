export async function register() {
  // Node.js 22+ ships a partial Web Storage implementation that creates a
  // `localStorage` global with non-functional methods when no
  // --localstorage-file is supplied. Next.js SSR hits getItem/setItem during
  // server-side rendering of client components and throws a TypeError.
  // Patch it here — before any page module is evaluated — so SSR can complete.
  if (typeof globalThis.localStorage !== "undefined") {
    const isNoOp = typeof globalThis.localStorage.getItem !== "function";
    if (isNoOp) {
      const store: Record<string, string> = {};
      globalThis.localStorage = {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => { store[k] = String(v); },
        removeItem: (k: string) => { delete store[k]; },
        clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
        key: (i: number) => Object.keys(store)[i] ?? null,
        get length() { return Object.keys(store).length; },
      } as Storage;
    }
  }
}
