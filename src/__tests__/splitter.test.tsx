// @vitest-environment jsdom
import { createSignal, flush } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { afterEach, expect, it, vi } from "vitest";
import { Splitter } from "../components/ui/soluid/Splitter";

const cleanups: (() => void)[] = [];

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.replaceChildren();
});

function mount(ui: () => JSX.Element): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  const dispose = render(ui, host);
  cleanups.push(dispose);
  return host;
}

function separator(): HTMLElement {
  const el = document.querySelector<HTMLElement>("[role=separator]");
  if (!el) throw new Error("no separator");
  return el;
}

const now = () => separator().getAttribute("aria-valuenow");

function press(key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  separator().dispatchEvent(event);
  flush();
  return event;
}

/** jsdom has no layout: a 1024x1024 root whose separator sits in the middle. */
function layOut() {
  const root = document.querySelector<HTMLElement>(".so-splitter");
  if (!root) throw new Error("no splitter");
  root.getBoundingClientRect = () => new DOMRect(0, 0, 1024, 1024);
  separator().getBoundingClientRect = () => new DOMRect(500, 500, 24, 24);
  separator().setPointerCapture = vi.fn();
}

function pointer(type: string, at: number, init: MouseEventInit = {}) {
  separator().dispatchEvent(new MouseEvent(type, { clientX: at, clientY: at, bubbles: true, ...init }));
  flush();
}

it("names the separator and ties it to the first pane", () => {
  mount(() => <Splitter first="a" second="b" label="Resize list" min={20} max={70} defaultSize={40} />);

  const el = separator();
  expect(el.getAttribute("aria-label")).toBe("Resize list");
  expect(el.getAttribute("aria-orientation")).toBe("vertical");
  expect([now(), el.getAttribute("aria-valuemin"), el.getAttribute("aria-valuemax")]).toEqual(["40", "20", "70"]);
  expect(document.getElementById(el.getAttribute("aria-controls") ?? "")?.textContent).toBe("a");
});

it("moves with the arrow keys, Home and End, inside min and max", () => {
  const onChange = vi.fn();
  mount(() => <Splitter first="a" second="b" min={20} max={58} onChange={onChange} />);

  press("ArrowRight");
  press("ArrowRight");
  expect(now()).toBe("58");
  press("ArrowLeft");
  expect(now()).toBe("53");
  press("Home");
  press("End");

  expect(onChange.mock.calls.flat()).toEqual([55, 58, 53, 20, 58]);
});

it("does not call onChange when the size stays the same", () => {
  const onChange = vi.fn();
  mount(() => <Splitter first="a" second="b" defaultSize={90} onChange={onChange} />);

  press("End");
  press("ArrowRight");

  expect(onChange).not.toHaveBeenCalled();
});

it("uses the up and down arrows when stacked", () => {
  mount(() => <Splitter orientation="vertical" first="a" second="b" step={10} />);

  expect(separator().getAttribute("aria-orientation")).toBe("horizontal");
  press("ArrowDown");
  expect(now()).toBe("60");
  expect(press("ArrowRight").defaultPrevented).toBe(false);
  expect(now()).toBe("60");
});

it("turns the left and right arrows around in right-to-left text", () => {
  const host = mount(() => <Splitter first="a" second="b" style={{ direction: "rtl" }} />);
  host.style.direction = "rtl";
  separator().style.direction = "rtl";

  press("ArrowLeft");

  expect(now()).toBe("55");
});

it("follows a drag from where the separator was grabbed, and stops on release", () => {
  const onChange = vi.fn();
  mount(() => <Splitter first="a" second="b" onChange={onChange} />);
  layOut();

  pointer("pointermove", 800);
  expect(onChange).not.toHaveBeenCalled();

  pointer("pointerdown", 510);
  pointer("pointermove", 510);
  expect(onChange).not.toHaveBeenCalled();
  pointer("pointermove", 710);
  expect(onChange).toHaveBeenLastCalledWith(70);
  pointer("pointermove", 5000);
  expect(onChange).toHaveBeenLastCalledWith(90);

  pointer("pointerup", 5000);
  pointer("pointermove", 300);
  expect(now()).toBe("90");
});

it("ignores the other mouse buttons", () => {
  mount(() => <Splitter first="a" second="b" />);
  layOut();

  pointer("pointerdown", 510, { button: 2 });
  pointer("pointermove", 710);

  expect(now()).toBe("50");
});

it("shows the size the parent holds", () => {
  const [size, setSize] = createSignal(30);
  const onChange = vi.fn();
  mount(() => <Splitter first="a" second="b" size={size()} onChange={onChange} />);

  press("ArrowRight");
  expect(onChange).toHaveBeenCalledWith(35);
  expect(now()).toBe("30");

  setSize(60);
  flush();
  expect(now()).toBe("60");
});
