import { expect, test } from "@playwright/test";
import { watchProblems } from "./support";

test("the demos hydrate without a warning", async ({ page }) => {
  const problems = watchProblems(page);

  await page.goto("http://localhost:5302/");
  await page.locator("body[data-hydrated]").waitFor();

  expect(problems).toEqual([]);
});
