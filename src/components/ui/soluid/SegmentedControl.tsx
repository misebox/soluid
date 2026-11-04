import { createMemo, For, splitProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, SmallSize } from "./core/types";
import { cls } from "./core/utils";

// onChange is omitted because SegmentedControlProps redefines it with the
// chosen value; the rest are the radiogroup semantics this component owns.
type SegmentedControlAttributes = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "onChange" | "role" | "aria-label" | "onKeyDown"
>;

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean | undefined;
}

export interface SegmentedControlProps<T extends string = string> extends CommonProps {
  value: T;
  onChange: (value: T) => void;
  options: SegmentedControlOption<T>[];
  size?: SmallSize | undefined;
  /** Accessible label describing what is being chosen */
  label?: string | undefined;
  /** Stretch the segments to fill the available width */
  fullWidth?: boolean | undefined;
}

/**
 * Exclusive choice between a small set of options, rendered as a radio group
 * so arrow keys move the selection the way assistive tech expects.
 */
export function SegmentedControl<T extends string = string>(
  props: SegmentedControlProps<T> & SegmentedControlAttributes,
) {
  const [local, others] = splitProps(props, [
    "class",
    "density",
    "value",
    "onChange",
    "options",
    "size",
    "label",
    "fullWidth",
  ]);

  // Memos: every segment reads these, so a plain accessor would re-filter the
  // whole list once per segment.
  const selectable = createMemo(() => local.options.filter((option) => !option.disabled));
  /**
   * Exactly one tab stop: the selection, else the first enabled segment. By
   * position, so a derived options array still matches and two options sharing
   * a value do not both claim it.
   */
  const tabStopIndex = createMemo(() => {
    const selected = local.options.findIndex((option) => option.value === local.value && !option.disabled);
    return selected !== -1 ? selected : local.options.findIndex((option) => !option.disabled);
  });

  let root: HTMLDivElement | undefined;

  // Roving tabindex: the stop moves to the chosen segment, so focus must too.
  function choose(option: SegmentedControlOption<T>): void {
    local.onChange(option.value);
    const index = local.options.indexOf(option);
    root?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[index]?.focus();
  }

  function moveSelection(offset: number): void {
    const options = selectable();
    if (options.length === 0) return;
    const current = options.findIndex((option) => option.value === local.value);
    const option = options[(current + offset + options.length) % options.length];
    if (option) choose(option);
  }

  function handleKeyDown(e: KeyboardEvent): void {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      moveSelection(1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      moveSelection(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = selectable()[0];
      if (first) choose(first);
    } else if (e.key === "End") {
      e.preventDefault();
      const options = selectable();
      const last = options[options.length - 1];
      if (last) choose(last);
    }
  }

  return (
    <div
      ref={root}
      class={cls(
        "so-segmented",
        `so-segmented--${local.size ?? "md"}`,
        local.fullWidth && "so-segmented--full",
        local.class,
      )}
      role="radiogroup"
      aria-label={local.label}
      data-density={local.density}
      onKeyDown={handleKeyDown}
      {...others}
    >
      <For each={local.options}>
        {(option, i) => (
          <button
            type="button"
            class={cls("so-segmented__item", local.value === option.value && "so-segmented__item--active")}
            role="radio"
            aria-checked={local.value === option.value}
            disabled={option.disabled}
            tabIndex={i() === tabStopIndex() ? 0 : -1}
            onClick={() => local.onChange(option.value)}
          >
            {option.label}
          </button>
        )}
      </For>
    </div>
  );
}
