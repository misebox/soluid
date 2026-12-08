import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [solid()],
  // Solid ships separate server and browser builds; tests need the browser one.
  resolve: { conditions: ["development", "browser"] },
  test: {
    environment: "jsdom",
    setupFiles: ["src/__tests__/flushAfterEvents.ts"],
    // Both extensions: a .ts test under src/__tests__ would otherwise be skipped in silence.
    include: ["cli/__tests__/**/*.test.ts", "scripts/__tests__/**/*.test.ts", "src/__tests__/**/*.test.{ts,tsx}"],
  },
});
