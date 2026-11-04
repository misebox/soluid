/**
 * Preloaded by the audit. Bun compiles JSX to calls into a JSX runtime, but
 * Solid compiles JSX ahead of time and `@solidjs/web` has no such runtime. The
 * audit only reads which demos exist and never renders one, so a runtime that
 * fails when called is enough to let the demo module load.
 */
import { plugin } from "bun";

function unavailable(): never {
  throw new Error("JSX is not rendered under the audit");
}

plugin({
  name: "stub-jsx-runtime",
  setup(build) {
    for (const specifier of ["@solidjs/web/jsx-runtime", "@solidjs/web/jsx-dev-runtime"]) {
      build.module(specifier, () => ({
        exports: { jsx: unavailable, jsxs: unavailable, jsxDEV: unavailable, Fragment: unavailable },
        loader: "object",
      }));
    }
  },
});
