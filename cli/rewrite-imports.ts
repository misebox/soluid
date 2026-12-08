// Import specifiers are always POSIX, whatever the host separator is.
import { posix as path } from "node:path";

/** The Solid 1 adapter, relative to componentDir. */
export const SOLID1_ADAPTER = "core/solid1.ts";

/**
 * Point `solid-js` and `@solidjs/web` imports at the Solid 1 adapter, for a
 * project on Solid 1. Subpaths such as `solid-js/store` are left alone.
 */
export function pointSolidImportsAtAdapter(
  content: string,
  filePath: string, // path of this file relative to componentDir
): string {
  let adapter = path.relative(path.dirname(filePath), SOLID1_ADAPTER.replace(/\.ts$/, ""));
  if (!adapter.startsWith(".")) adapter = "./" + adapter;
  return content.replace(/(\bfrom\s+["'])(?:solid-js|@solidjs\/web)(["'])/g, `$1${adapter}$2`);
}

/**
 * Rewrite internal soluid relative imports for the user's project.
 */
export function rewriteImports(
  content: string,
  filePath: string, // path of this file relative to componentDir (e.g. "Button.tsx", "core/types.ts")
): string {
  // Match import statements with relative paths (starting with . or ..)
  const importRegex =
    /((?:import|export)\s+(?:type\s+)?(?:\{[^}]*\}|[\w*]+(?:\s*,\s*\{[^}]*\})?)\s+from\s+["'])(\.[^"']+)(["'])/g;

  return content.replace(importRegex, (_match, prefix: string, importPath: string, suffix: string) => {
    const fileDir = path.dirname(filePath);
    const resolved = path.normalize(path.join(fileDir, importPath));

    let rel = path.relative(fileDir, resolved);
    if (!rel.startsWith(".")) {
      rel = "./" + rel;
    }

    return `${prefix}${rel}${suffix}`;
  });
}
