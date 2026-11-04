/** Where the catalog is served; the dev and build commands pass the same value as vite's `base`. */
export const BASE = "/soluid";

/** An in-app link. Routes match without the base, but an anchor needs the whole URL. */
export function href(path: string): string {
  return `${BASE}${path}`;
}
