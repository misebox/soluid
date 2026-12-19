import solid from "vite-plugin-solid";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [solid()],
        resolve: { conditions: ["development", "browser"] },
        test: {
          name: "browser",
          environment: "jsdom",
          setupFiles: ["src/__tests__/flushAfterEvents.ts"],
          include: ["src/__tests__/**/*.test.{ts,tsx}"],
        },
      },
      {
        plugins: [solid({ ssr: true })],
        resolve: { conditions: ["node", "solid"] },
        test: { name: "server", environment: "node", include: ["src/__ssr__/**/*.test.tsx"] },
      },
    ],
  },
});
