// @vitest-environment jsdom
import { createSignal, flush } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { afterEach, expect, it, vi } from "vitest";
import { Calendar } from "../components/ui/soluid/Calendar";
import { DateRangePicker, DateRangePickerControl } from "../components/ui/soluid/DateRangePicker";

const cleanups: (() => void)[] = [];

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.replaceChildren();
});

function mount(ui: () => JSX.Element): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  const dispose = render(ui, host);
  cleanups.push(() => {
    dispose();
    host.remove();
  });
  return host;
}

function q<T extends HTMLElement = HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no element for ${selector}`);
  return el;
}

const day = (iso: string) => q<HTMLButtonElement>(`[data-so-day="${iso}"]`);
const trigger = () => q<HTMLButtonElement>(".so-date-range-picker__trigger");
const panel = () => document.querySelector(".so-date-range-picker__panel");

async function settle() {
  await Promise.resolve();
  await Promise.resolve();
  flush();
}

function click(el: HTMLElement) {
  el.click();
  flush();
}

function inRange() {
  return [...document.querySelectorAll<HTMLElement>(".so-calendar__day--in-range")].map((el) => el.dataset.soDay);
}

it("the second pick completes the range, closes the panel and calls onChange once", async () => {
  const onChange = vi.fn();
  mount(() => <DateRangePickerControl value={["2026-05-01", "2026-05-02"]} onChange={onChange} />);
  click(trigger());
  await settle();

  click(day("2026-05-10"));
  expect(panel()).not.toBeNull();
  expect(onChange).not.toHaveBeenCalled();

  click(day("2026-05-13"));
  await settle();

  expect(onChange).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith(["2026-05-10", "2026-05-13"]);
  expect(panel()).toBeNull();
  expect(document.activeElement).toBe(trigger());
});

it("an end picked before the start swaps the two", async () => {
  const onChange = vi.fn();
  mount(() => <DateRangePickerControl value={["2026-05-15", "2026-05-15"]} onChange={onChange} />);
  click(trigger());
  await settle();

  click(day("2026-05-20"));
  click(day("2026-05-12"));

  expect(onChange).toHaveBeenCalledWith(["2026-05-12", "2026-05-20"]);
});

it("highlights the days between start and end and marks them selected", async () => {
  mount(() => <DateRangePickerControl value={["2026-05-10", "2026-05-13"]} />);
  click(trigger());
  await settle();

  expect(inRange()).toEqual(["2026-05-11", "2026-05-12"]);
  for (const iso of ["2026-05-10", "2026-05-11", "2026-05-12", "2026-05-13"]) {
    expect(day(iso).getAttribute("aria-selected"), iso).toBe("true");
  }
  expect(day("2026-05-14").getAttribute("aria-selected")).toBe("false");
});

it("previews the range to the hovered day until the end is picked", async () => {
  mount(() => <DateRangePickerControl value={["2026-05-01", "2026-05-02"]} />);
  click(trigger());
  await settle();
  click(day("2026-05-10"));

  day("2026-05-13").dispatchEvent(new MouseEvent("mouseenter"));
  flush();

  expect(inRange()).toEqual(["2026-05-11", "2026-05-12", "2026-05-13"]);
  // Not chosen yet, so not selected.
  expect(day("2026-05-12").getAttribute("aria-selected")).toBe("false");

  q(".so-calendar__days").dispatchEvent(new MouseEvent("mouseleave"));
  flush();
  expect(inRange()).toEqual([]);
});

it("previews the range to the day keyboard focus moves to", async () => {
  mount(() => <DateRangePickerControl value={["2026-05-01", "2026-05-02"]} />);
  click(trigger());
  await settle();
  click(day("2026-05-10"));

  day("2026-05-10").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
  await settle();

  expect(document.activeElement).toBe(day("2026-05-11"));
  expect(inRange()).toEqual(["2026-05-11"]);
});

it("Escape closes the panel, returns focus and drops a half-picked range", async () => {
  const onChange = vi.fn();
  mount(() => <DateRangePickerControl value={["2026-05-01", "2026-05-03"]} onChange={onChange} />);
  click(trigger());
  await settle();
  click(day("2026-05-20"));

  day("2026-05-20").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  flush();

  expect(panel()).toBeNull();
  expect(document.activeElement).toBe(trigger());
  expect(onChange).not.toHaveBeenCalled();

  click(trigger());
  await settle();
  expect(inRange()).toEqual(["2026-05-02"]);
});

it("keeps the range picked without a value prop and submits both days", async () => {
  mount(() => (
    <form>
      <DateRangePicker label="Stay" name="stay" format={(iso) => iso.slice(5)} />
    </form>
  ));
  click(trigger());
  await settle();
  const days = document.querySelectorAll<HTMLButtonElement>(".so-calendar__day:not(.so-calendar__day--outside)");
  const [first, last] = [days[2], days[5]];
  if (!first || !last) throw new Error("month too short");
  const [start = "", end = ""] = [first.dataset.soDay, last.dataset.soDay];

  click(last);
  click(first);
  await settle();

  expect(q(".so-date-range-picker__value").textContent).toBe(`${start.slice(5)} – ${end.slice(5)}`);
  const data = new FormData(q<HTMLFormElement>("form"));
  expect(data.get("stay-start")).toBe(start);
  expect(data.get("stay-end")).toBe(end);
});

it("required blocks submission while empty", () => {
  mount(() => (
    <form>
      <DateRangePickerControl name="d" required />
    </form>
  ));

  expect(q<HTMLFormElement>("form").checkValidity()).toBe(false);
  expect(trigger().getAttribute("aria-required")).toBe("true");
});

it("drops its panel once disabled", async () => {
  const [disabled, setDisabled] = createSignal(false);
  mount(() => <DateRangePickerControl value={["2026-05-01", "2026-05-03"]} disabled={disabled()} />);
  click(trigger());
  await settle();
  expect(panel()).not.toBeNull();

  setDisabled(true);
  flush();

  expect(panel()).toBeNull();
});

it("Calendar without range props marks no day in range", () => {
  mount(() => <Calendar value="2026-05-10" />);

  expect(inRange()).toEqual([]);
  expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
});
