import { createUniqueId, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createValue } from "./core/createValue";
import type { CommonProps, Orientation } from "./core/types";
import { cls, mergeStyle } from "./core/utils";

export interface SplitterProps extends CommonProps {
  first: JSX.Element;
  second: JSX.Element;
  /** `horizontal` puts the panes side by side, `vertical` stacks them and needs a height (default: "horizontal") */
  orientation?: Orientation | undefined;
  /** Share of the first pane in percent */
  size?: number | undefined;
  /** Share of the first pane while `size` is not given (default: 50) */
  defaultSize?: number | undefined;
  onChange?: ((size: number) => void) | undefined;
  /** Smallest share of the first pane in percent (default: 10) */
  min?: number | undefined;
  /** Largest share of the first pane in percent (default: 90) */
  max?: number | undefined;
  /** Percent moved by one press of an arrow key (default: 5) */
  step?: number | undefined;
  /** Accessible label for the separator (default: "Resize panes") */
  label?: string | undefined;
}

const finite = (value: number | undefined, fallback: number) =>
  value !== undefined && Number.isFinite(value) ? value : fallback;

export function Splitter(props: SplitterProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children">) {
  const others = omit(
    props,
    "class",
    "density",
    "style",
    "first",
    "second",
    "orientation",
    "size",
    "defaultSize",
    "onChange",
    "min",
    "max",
    "step",
    "label",
  );

  const firstId = `so-splitter-first-${createUniqueId()}`;
  const [size, setSize] = createValue({
    get value() {
      return props.size;
    },
  });

  let root: HTMLDivElement | undefined;
  /** Distance from the separator's start edge to the pointer, while dragging. */
  let grab: number | undefined;

  const vertical = () => props.orientation === "vertical";
  const min = () => finite(props.min, 10);
  const max = () => finite(props.max, 90);
  const clamp = (value: number) => Math.max(min(), Math.min(max(), value));
  const current = () => clamp(finite(size(), finite(props.defaultSize, 50)));

  const isRtl = (el: Element) => !vertical() && getComputedStyle(el).direction === "rtl";

  function change(value: number): void {
    const next = clamp(Math.round(value * 100) / 100);
    if (next === current()) return;
    setSize(next);
    props.onChange?.(next);
  }

  /** Pointer position from the start edge of `rect`. */
  function along(rect: DOMRect, e: PointerEvent, rtl: boolean): number {
    if (vertical()) return e.clientY - rect.top;
    return rtl ? rect.right - e.clientX : e.clientX - rect.left;
  }

  function handlePointerDown(e: PointerEvent & { currentTarget: HTMLDivElement }): void {
    if (e.button !== 0) return;
    const separator = e.currentTarget;
    grab = along(separator.getBoundingClientRect(), e, isRtl(separator));
    // The pointer stays with the separator, also over an iframe in a pane.
    separator.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: PointerEvent & { currentTarget: HTMLDivElement }): void {
    if (grab === undefined || !root) return;
    const rect = root.getBoundingClientRect();
    const separator = e.currentTarget.getBoundingClientRect();
    const room = vertical() ? rect.height - separator.height : rect.width - separator.width;
    if (room <= 0) return;
    change(((along(rect, e, isRtl(root)) - grab) / room) * 100);
  }

  function endDrag(): void {
    grab = undefined;
  }

  function handleKeyDown(e: KeyboardEvent & { currentTarget: HTMLDivElement }): void {
    const step = finite(props.step, 5);
    const toward = isRtl(e.currentTarget) ? -step : step;
    const moves: Record<string, number> = vertical()
      ? { ArrowUp: current() - step, ArrowDown: current() + step }
      : { ArrowLeft: current() - toward, ArrowRight: current() + toward };
    const next = { ...moves, Home: min(), End: max() }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    change(next);
  }

  return (
    <div
      {...others}
      ref={(el) => {
        root = el;
      }}
      class={cls("so-splitter", `so-splitter--${props.orientation ?? "horizontal"}`, props.class)}
      style={mergeStyle({ "--so-splitter-size": String(current() / 100) }, props.style || undefined)}
      data-density={props.density}
    >
      <div id={firstId} class="so-splitter__pane so-splitter__pane--first">
        {props.first}
      </div>
      <div
        class="so-splitter__separator"
        role="separator"
        tabindex={0}
        aria-label={props.label ?? "Resize panes"}
        // The line runs across the direction the panes are laid out in.
        aria-orientation={vertical() ? "horizontal" : "vertical"}
        aria-controls={firstId}
        aria-valuenow={Math.round(current())}
        aria-valuemin={min()}
        aria-valuemax={max()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={handleKeyDown}
      />
      <div class="so-splitter__pane so-splitter__pane--second">{props.second}</div>
    </div>
  );
}
