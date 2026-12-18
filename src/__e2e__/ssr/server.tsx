import { generateHydrationScript, renderToString } from "@solidjs/web";
import { HYDRATED } from "./demos";

/** One root per demo. The root's id starts its hydration keys, so a warning names the demo. */
export function page(): string {
  const roots = HYDRATED.map(
    ([name, Demo]) => `<div id="${name}">${renderToString(() => <Demo />, { renderId: name })}</div>`,
  );
  return `<!doctype html>
<html lang="en">
  <head><link rel="icon" href="data:," />${generateHydrationScript()}</head>
  <body>
    ${roots.join("\n")}
    <script type="module" src="/src/__e2e__/ssr/client.tsx"></script>
  </body>
</html>`;
}
