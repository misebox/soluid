// @vitest-environment jsdom
import { createSignal, flush } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { afterEach, expect, it, vi } from "vitest";
import { MultiSelect, MultiSelectControl } from "../components/ui/soluid/MultiSelect";

if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};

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

function q<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

function press(target: EventTarget, key: string) {
  const e = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(e);
  return e;
}

function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
}

const letters = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

it("toggles options with Enter and keeps the list open", () => {
  const onChange = vi.fn();
  mount(() => <MultiSelectControl options={letters} onChange={onChange} />);
  const input = q<HTMLInputElement>("[role=combobox]");
  input.focus();
  press(input, "ArrowDown");
  expect(q("[role=listbox]").getAttribute("aria-multiselectable")).toBe("true");
  press(input, "Enter");
  press(input, "ArrowDown");
  press(input, "Enter");
  expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
  expect(input.getAttribute("aria-expanded")).toBe("true");
  const options = document.querySelectorAll("[role=option]");
  expect(options[0]?.getAttribute("aria-selected")).toBe("true");
  expect(options[2]?.getAttribute("aria-selected")).toBe("false");
  press(input, "Enter");
  expect(onChange).toHaveBeenLastCalledWith(["a"]);
});

it("toggles on click and closes on Escape", () => {
  const onChange = vi.fn();
  mount(() => <MultiSelectControl options={letters} onChange={onChange} />);
  const input = q<HTMLInputElement>("[role=combobox]");
  input.focus();
  input.click();
  q<HTMLElement>("[role=option]:nth-child(3)").click();
  expect(onChange).toHaveBeenLastCalledWith(["c"]);
  expect(document.querySelector("[role=listbox]")).not.toBeNull();
  press(input, "Escape");
  expect(document.querySelector("[role=listbox]")).toBeNull();
});

it("filters by the typed text and clears it after a pick", () => {
  mount(() => <MultiSelectControl options={letters} />);
  const input = q<HTMLInputElement>("[role=combobox]");
  input.focus();
  type(input, "gam");
  expect(document.querySelectorAll("[role=option]")).toHaveLength(1);
  press(input, "Enter");
  expect(input.value).toBe("");
  expect(document.querySelectorAll("[role=option]")).toHaveLength(3);
  expect(input.getAttribute("aria-activedescendant")).toBe(document.querySelectorAll("[role=option]")[2]?.id);
});

it("shows the empty text and no listbox when nothing matches", () => {
  mount(() => <MultiSelectControl options={letters} emptyLabel="Nothing" />);
  const input = q<HTMLInputElement>("[role=combobox]");
  input.focus();
  type(input, "zzz");
  expect(document.querySelector("[role=listbox]")).toBeNull();
  expect(input.getAttribute("aria-expanded")).toBe("false");
  expect(q(".so-multi-select__empty").textContent).toBe("Nothing");
});

it("skips disabled options", () => {
  const onChange = vi.fn();
  const options = [{ value: "x", label: "X", disabled: true }, ...letters];
  mount(() => <MultiSelectControl options={options} onChange={onChange} />);
  const input = q<HTMLInputElement>("[role=combobox]");
  input.focus();
  press(input, "ArrowDown");
  press(input, "Enter");
  expect(onChange).toHaveBeenLastCalledWith(["a"]);
  q<HTMLElement>("[role=option][aria-disabled=true]").click();
  expect(onChange).toHaveBeenCalledTimes(1);
});

it("shows chips whose remove buttons are named and work", () => {
  const [value, setValue] = createSignal(["a", "c"]);
  const root = mount(() => <MultiSelectControl options={letters} value={value()} onChange={setValue} />);
  const chips = root.querySelectorAll(".so-multi-select__chip");
  expect(Array.from(chips, (chip) => chip.firstChild?.textContent)).toEqual(["Alpha", "Gamma"]);
  q<HTMLButtonElement>("button[aria-label='Remove Alpha']").click();
  expect(value()).toEqual(["c"]);
  expect(document.activeElement).toBe(q("[role=combobox]"));
});

it("removes the last chip on Backspace only when the input is empty", () => {
  const onChange = vi.fn();
  mount(() => <MultiSelectControl options={letters} value={["a", "b"]} onChange={onChange} />);
  const input = q<HTMLInputElement>("[role=combobox]");
  input.focus();
  type(input, "x");
  press(input, "Backspace");
  expect(onChange).not.toHaveBeenCalled();
  type(input, "");
  press(input, "Backspace");
  expect(onChange).toHaveBeenLastCalledWith(["a"]);
});

it("keeps picks without a value prop and submits each under the name", () => {
  const form = mount(() => (
    <form>
      <MultiSelect label="Letters" name="letters" options={letters} />
    </form>
  )).querySelector("form");
  if (!form) throw new Error("missing form");
  const input = q<HTMLInputElement>("[role=combobox]");
  input.focus();
  press(input, "ArrowDown");
  press(input, "Enter");
  press(input, "ArrowDown");
  press(input, "ArrowDown");
  press(input, "Enter");
  expect(new FormData(form).getAll("letters")).toEqual(["a", "c"]);
  expect(document.querySelectorAll(".so-multi-select__chip")).toHaveLength(2);
});

it("asks the input to be filled only while nothing is selected", () => {
  const [value, setValue] = createSignal<string[]>([]);
  mount(() => <MultiSelect label="Letters" required options={letters} value={value()} onChange={setValue} />);
  const input = q<HTMLInputElement>("[role=combobox]");
  expect(input.required).toBe(true);
  setValue(["a"]);
  flush();
  expect(input.required).toBe(false);
  expect(input.getAttribute("aria-required")).toBe("true");
});

it("is labelled by the FormField and shows the placeholder only when empty", () => {
  const [value, setValue] = createSignal<string[]>([]);
  mount(() => (
    <MultiSelect label="Letters" placeholder="Pick" error="Bad" options={letters} value={value()} onChange={setValue} />
  ));
  const input = q<HTMLInputElement>("[role=combobox]");
  expect(input.labels?.[0]?.textContent).toContain("Letters");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  expect(input.placeholder).toBe("Pick");
  setValue(["b"]);
  flush();
  expect(input.placeholder).toBe("");
});

it("does nothing while disabled", () => {
  const onChange = vi.fn();
  mount(() => <MultiSelectControl options={letters} value={["a"]} onChange={onChange} disabled />);
  const input = q<HTMLInputElement>("[role=combobox]");
  press(input, "ArrowDown");
  press(input, "Backspace");
  expect(document.querySelector("[role=listbox]")).toBeNull();
  expect(document.querySelector(".so-multi-select__chip button")).toBeNull();
  expect(onChange).not.toHaveBeenCalled();
});
