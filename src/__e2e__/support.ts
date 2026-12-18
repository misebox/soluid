import type { Page } from "@playwright/test";

/** Collects every console error, console warning and uncaught exception of the page. */
export function watchProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  return problems;
}

/** Answers requests to other hosts here, so a run does not depend on the network. */
export async function stubOtherHosts(page: Page): Promise<void> {
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) =>
      route.request().resourceType() === "image"
        ? route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg"/>' })
        : route.fulfill({ json: [] }),
  );
}
