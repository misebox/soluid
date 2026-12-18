import { renderToString } from "@solidjs/web";
import { expect, it } from "vitest";
import { DEMOS } from "../dev/pages/componentDemos";

it.each(Object.entries(DEMOS))("%s renders on the server", (_, Demo) => {
  expect(renderToString(() => <Demo />)).not.toBe("");
});
