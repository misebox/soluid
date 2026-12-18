import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { AxeResults, RunOptions } from "axe-core";
import { stubOtherHosts, watchProblems } from "./support";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

/** Disabled controls have no contrast requirement; the badge copies the shields.io colours beside it. */
const AXE_EXCLUDED = [[".so-switch--disabled"], [".top-badge"]];

const PATHS = ["/", "/getting-started", "/components", "/samples", "/changelog"];
const WIDTHS = [1280, 375];

function overflowing(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll(".component-demo")]
      .filter((el) => el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.closest("[id^=component-]")?.id ?? "page"),
  );
}

function axeViolations(page: Page): Promise<string[]> {
  return page.evaluate(async (exclude) => {
    const { axe } = window as unknown as {
      axe: { run: (context: object, options: RunOptions) => Promise<AxeResults> };
    };
    const results = await axe.run({ exclude }, { resultTypes: ["violations"] });
    return results.violations.flatMap(({ id, nodes }) => nodes.map((node) => `${id}: ${node.target.join(" ")}`));
  }, AXE_EXCLUDED);
}

for (const path of PATHS) {
  for (const width of WIDTHS) {
    test(`${path} at ${width}px`, async ({ page }) => {
      const problems = watchProblems(page);
      await stubOtherHosts(page);
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/soluid${path}`);
      await page.locator("main h1, main h2").first().waitFor();

      expect.soft(await overflowing(page)).toEqual([]);

      await page.addScriptTag({ path: axePath });
      // A colour still in transition would be measured halfway.
      await page.addStyleTag({ content: "* { transition: none !important; }" });
      for (const theme of ["light", "dark"]) {
        await page.evaluate((value) => document.documentElement.setAttribute("data-theme", value), theme);
        expect.soft(await axeViolations(page), theme).toEqual([]);
      }

      expect.soft(problems).toEqual([]);
    });
  }
}
