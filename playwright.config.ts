import { defineConfig } from "@playwright/test";

const CATALOG = "--config vite.config.catalog.ts --outDir node_modules/.e2e";

/** Uses the Chrome installed on the machine, so no browser is downloaded. */
export default defineConfig({
  testDir: "src/__e2e__",
  fullyParallel: true,
  reporter: "list",
  use: {
    channel: "chrome",
    baseURL: "http://localhost:5301",
    locale: "en-US",
  },
  webServer: [
    // Built, because a page of unbundled modules loads slowly; in development
    // mode, because Solid only prints its warnings there.
    {
      command: `bunx vite build ${CATALOG} --mode development && bunx vite preview ${CATALOG} --port 5301 --strictPort`,
      env: { NODE_ENV: "development" },
      url: "http://localhost:5301/soluid/",
    },
    { command: "bun src/__e2e__/ssr/serve.ts", url: "http://localhost:5302/" },
  ],
});
