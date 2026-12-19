// @vitest-environment jsdom
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, expect, it, vi } from "vitest";
import { Calendar } from "../components/ui/soluid/Calendar";
import { Checkbox } from "../components/ui/soluid/Checkbox";
import { CheckboxGroup } from "../components/ui/soluid/CheckboxGroup";
import { ColorPicker } from "../components/ui/soluid/ColorPicker";
import { Combobox } from "../components/ui/soluid/Combobox";
import { DatePicker } from "../components/ui/soluid/DatePicker";
import { NumberInput } from "../components/ui/soluid/NumberInput";
import { SearchField } from "../components/ui/soluid/SearchField";
import { Slider } from "../components/ui/soluid/Slider";
import { TimePicker } from "../components/ui/soluid/TimePicker";

if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};

let dispose: (() => void) | undefined;

afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.replaceChildren();
});

function mount(ui: () => JSX.Element): HTMLFormElement {
  const form = document.createElement("form");
  document.body.append(form);
  dispose = render(ui, form);
  return form;
}

function q<T extends Element = HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

function type(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new InputEvent("input", { bubbles: true }));
}

const submitted = (form: HTMLFormElement) => new FormData(form).get("f");
const letters = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

it("Combobox keeps the option picked without a value prop", () => {
  const form = mount(() => <Combobox label="l" name="f" options={letters} />);
  const input = q<HTMLInputElement>(".so-combobox input[role=combobox]");
  input.click();
  q(".so-combobox__option").click();

  expect(input.value).toBe("Alpha");
  expect(submitted(form)).toBe("a");
});

it("DatePicker keeps the day picked without a value prop", () => {
  const form = mount(() => <DatePicker label="l" name="f" />);
  q(".so-date-picker__trigger").click();
  const day = q(".so-calendar__day:not(.so-calendar__day--outside)");
  const iso = day.dataset.soDay;
  day.click();

  expect(q(".so-date-picker__value").textContent).toBe(iso);
  expect(submitted(form)).toBe(iso);
});

it("TimePicker keeps the time picked without a value prop", () => {
  const form = mount(() => <TimePicker label="l" name="f" min="09:00" />);
  q(".so-time-picker__trigger").click();
  q(".so-time-picker__option").click();

  expect(submitted(form)).toBe("09:00");
});

it("ColorPicker keeps the swatch picked without a value prop", () => {
  const form = mount(() => <ColorPicker label="l" name="f" swatches={["#ff0000"]} />);
  q(".so-color-picker__trigger").click();
  q(".so-color-picker__swatch").click();

  expect(submitted(form)).toBe("#ff0000");
});

it("Calendar marks the day picked without a value prop", () => {
  mount(() => <Calendar month="2026-05" />);
  q('[data-so-day="2026-05-20"]').click();

  expect(q('[data-so-day="2026-05-20"]').getAttribute("aria-selected")).toBe("true");
});

it("CheckboxGroup keeps every box ticked without a value prop", () => {
  const onChange = vi.fn();
  mount(() => (
    <CheckboxGroup label="l" onChange={onChange}>
      <Checkbox value="a" label="A" />
      <Checkbox value="b" label="B" />
    </CheckboxGroup>
  ));
  const boxes = Array.from(document.querySelectorAll<HTMLInputElement>("input"));
  for (const box of boxes) box.click();

  expect(boxes.map((box) => box.checked)).toEqual([true, true]);
  expect(onChange).toHaveBeenLastCalledWith(["a", "b"]);
});

it("NumberInput steps from what is typed without a value prop", () => {
  const onInput = vi.fn();
  const form = mount(() => <NumberInput label="l" name="f" max={6} onInput={onInput} />);
  type(q<HTMLInputElement>("input"), "5");
  const increment = q(".so-number-input__button--increment");
  increment.click();
  increment.click();

  expect(submitted(form)).toBe("6");
  expect(onInput).toHaveBeenLastCalledWith(6);
});

it("NumberInput clamps on blur without a value prop", () => {
  const form = mount(() => <NumberInput label="l" name="f" max={6} />);
  const input = q<HTMLInputElement>("input");
  type(input, "99");
  input.dispatchEvent(new FocusEvent("blur"));

  expect(submitted(form)).toBe("6");
});

it("SearchField offers its clear button without a value prop", () => {
  const form = mount(() => <SearchField label="l" name="f" />);
  type(q<HTMLInputElement>("input"), "abc");
  q(".so-search-field__clear").click();

  expect(submitted(form)).toBe("");
  expect(document.querySelector(".so-search-field__clear")).toBeNull();
});

it("Slider moves its fill and readout without a value prop", () => {
  mount(() => <Slider label="l" showValue />);
  const input = q<HTMLInputElement>("input");
  type(input, "40");

  expect(q(".so-slider__value").textContent).toBe("40");
  expect(input.style.getPropertyValue("--so-slider-progress")).toBe("40%");
});

it("a parent that clears with undefined does not bring the last pick back", () => {
  const [value, setValue] = createSignal<string | undefined>("a");
  const form = mount(() => <Combobox label="l" name="f" options={letters} value={value()} onChange={setValue} />);
  q(".so-combobox input[role=combobox]").click();
  q(".so-combobox__option:last-child").click();
  expect(submitted(form)).toBe("b");

  setValue(undefined);
  flush();

  expect(submitted(form)).toBe("");
});

it("a parent whose value starts undefined can clear it again", () => {
  const [value, setValue] = createSignal<string>();
  const form = mount(() => <Combobox label="l" name="f" options={letters} value={value()} onChange={setValue} />);
  q(".so-combobox input[role=combobox]").click();
  q(".so-combobox__option:last-child").click();
  flush();
  expect(submitted(form)).toBe("b");

  setValue(undefined);
  flush();

  expect(submitted(form)).toBe("");
});

it("a pick the parent ignored does not come back when the parent clears", () => {
  const [value, setValue] = createSignal<string | undefined>("a");
  const form = mount(() => <Combobox label="l" name="f" options={letters} value={value()} />);
  q(".so-combobox input[role=combobox]").click();
  q(".so-combobox__option:last-child").click();
  expect(submitted(form)).toBe("a");

  setValue(undefined);
  flush();

  expect(submitted(form)).toBe("");
});

it("a wrapper that forwards an undefined value keeps the pick", () => {
  function Wrapper(props: { value?: string }) {
    return <Combobox label="l" name="f" options={letters} value={props.value} />;
  }
  const form = mount(() => <Wrapper />);
  q(".so-combobox input[role=combobox]").click();
  q(".so-combobox__option:last-child").click();

  expect(submitted(form)).toBe("b");
});

it("a parent that keeps the old value wins over the pick", () => {
  const form = mount(() => <NumberInput label="l" name="f" value={3} />);
  q(".so-number-input__button--increment").click();

  expect(submitted(form)).toBe("3");
});
