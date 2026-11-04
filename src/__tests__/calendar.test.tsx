// @vitest-environment jsdom
import { createSignal, flush } from "solid-js";
import { render } from "@solidjs/web";
import { afterEach, expect, it } from "vitest";
import { Calendar } from "../components/ui/soluid/Calendar";
import { nth } from "./support";

let dispose: (() => void) | undefined;
let host: HTMLElement | undefined;

afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  host = undefined;
});

function mount(ui: () => ReturnType<typeof Calendar>) {
  host = document.createElement("div");
  document.body.append(host);
  dispose = render(ui, host);
  return host;
}

function press(el: Element, key: string): void {
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
}

it("moves focus within its own grid when another calendar shows the same month", async () => {
  const root = mount(() => (
    <>
      <Calendar month="2026-05" label="first" />
      <Calendar month="2026-05" label="second" />
    </>
  ));

  const second = nth(root.querySelectorAll(".so-calendar"), 1);
  const day = second.querySelector<HTMLButtonElement>('[data-so-day="2026-05-10"]');
  day?.focus();
  press(day as Element, "ArrowRight");
  await Promise.resolve();

  expect(document.activeElement?.getAttribute("data-so-day")).toBe("2026-05-11");
  expect(second.contains(document.activeElement)).toBe(true);
});

it("puts the tab stop on a day that can actually be reached", () => {
  const root = mount(() => <Calendar month="2026-05" min="2026-05-20" />);

  const tabStop = root.querySelector<HTMLButtonElement>('.so-calendar__day[tabindex="0"]');

  expect(tabStop).not.toBeNull();
  expect(tabStop?.disabled).toBe(false);
});

it("moves to the month of a value that arrives after mount", () => {
  const [value, setValue] = createSignal<string>();
  const root = mount(() => <Calendar label="cal" value={value()} />);

  setValue("2026-03-15");
  flush();

  expect(root.querySelector('[data-so-day="2026-03-15"]')?.getAttribute("aria-selected")).toBe("true");
});

it("lays the grid out from the configured first weekday", () => {
  const root = mount(() => <Calendar month="2026-09" weekStartsOn={1} />);

  // 2026-09-01 is a Tuesday, so a Monday-first grid opens on 2026-08-31.
  expect(root.querySelector<HTMLButtonElement>(".so-calendar__day")?.dataset.soDay).toBe("2026-08-31");
});

it("keeps focus on the day it arrows to across a month boundary", async () => {
  const [month, setMonth] = createSignal("2026-09");
  const root = mount(() => <Calendar month={month()} onMonthChange={setMonth} />);
  const first = root.querySelector<HTMLButtonElement>('[data-so-day="2026-09-01"]');
  first?.focus();

  press(first as Element, "ArrowLeft");
  await Promise.resolve();

  expect(month()).toBe("2026-08");
  expect((document.activeElement as HTMLElement)?.dataset.soDay).toBe("2026-08-31");
});

it("labels the month in the page language when no locale is given", () => {
  document.documentElement.lang = "ja";
  try {
    const root = mount(() => <Calendar month="2026-05" label="date" />);

    expect(root.querySelector(".so-calendar")?.textContent).toContain("2026年5月");
  } finally {
    document.documentElement.removeAttribute("lang");
  }
});

it("follows the page language when it changes while mounted", async () => {
  document.documentElement.lang = "en-US";
  try {
    const root = mount(() => <Calendar month="2026-05" label="date" />);
    expect(root.querySelector(".so-calendar")?.textContent).toContain("May 2026");

    document.documentElement.lang = "ja";
    await Promise.resolve();

    expect(root.querySelector(".so-calendar")?.textContent).toContain("2026年5月");
  } finally {
    document.documentElement.removeAttribute("lang");
  }
});

it("lets the locale prop win over the page language", () => {
  document.documentElement.lang = "ja";
  try {
    const root = mount(() => <Calendar month="2026-05" label="date" locale="en-US" />);

    expect(root.querySelector(".so-calendar")?.textContent).toContain("May 2026");
  } finally {
    document.documentElement.removeAttribute("lang");
  }
});
