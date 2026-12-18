/** Serves the catalog demos rendered on the server, on one page. */
import { createServer as createHttpServer } from "node:http";
import solid from "@solidjs/vite-plugin";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false,
  cacheDir: "node_modules/.vite-ssr",
  // A port of its own: the default is taken while another dev server runs.
  server: { middlewareMode: true, hmr: { port: 5303 } },
  appType: "custom",
  plugins: [solid({ ssr: true })],
  logLevel: "warn",
});

createHttpServer((request, response) => {
  vite.middlewares(request, response, async () => {
    try {
      const { page } = await vite.ssrLoadModule("/src/__e2e__/ssr/server.tsx");
      response.setHeader("content-type", "text/html");
      response.end(page());
    } catch (error) {
      response.statusCode = 500;
      response.end(String(error));
    }
  });
}).listen(5302);
