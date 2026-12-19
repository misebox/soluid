import { autoUpdate, computePosition, flip, offset, shift, size } from "@floating-ui/dom";
import { createEffect, createMemo, createSignal, createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { claimEscape, isInsideNewerLayer, takeEscape } from "./core/createFocusTrap";
import { createValue } from "./core/createValue";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";
import { VisuallyHidden } from "./VisuallyHidden";

/** Native button attributes minus the ones this component owns. */
type TriggerAttributes = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "onClick" | "onKeyDown" | "type" | "class" | "size" | "value" | "disabled"
>;

/** Times are `HH:MM` on a 24-hour clock, matching `<input type="time">`. */
export interface TimePickerControlProps extends InteractiveProps, TriggerAttributes {
  value?: string | undefined;
  /** Submitted through a visually hidden text input, since the trigger is a button; `required` applies to it */
  name?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  /** Minutes between offered times (default: 30) */
  step?: number | undefined;
  /** Earliest and latest offered time, inclusive */
  min?: string | undefined;
  max?: string | undefined;
  placeholder?: string | undefined;
  required?: boolean | undefined;
  id?: string | undefined;
  /** Formats an option for display; defaults to the raw `HH:MM` */
  format?: ((value: string) => string) | undefined;
  /** Accessible label for the list of times */
  listLabel?: string | undefined;
}

export interface TimePickerProps extends TimePickerControlProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

function toMinutes(time: string): number {
  const [hours = Number.NaN, minutes = Number.NaN] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function TimePickerControl(props: TimePickerControlProps) {
  const others = omit(
    props,
    "value",
    "onChange",
    "step",
    "min",
    "max",
    "placeholder",
    "size",
    "class",
    "density",
    "id",
    "disabled",
    "required",
    "name",
    "format",
    "listLabel",
  );

  const ctx = useFormField();
  const baseId = createUniqueId();
  const listId = `so-time-picker-list-${baseId}`;
  const optionId = (index: number) => `so-time-picker-option-${baseId}-${index}`;

  const [open, setOpen] = createSignal(false);
  const [active, setActive] = createSignal(0);

  let triggerRef: HTMLButtonElement | undefined;
  const [listRef, setListRef] = createSignal<HTMLUListElement | undefined>(undefined, { ownedWrite: true });

  const options = createMemo(() => {
    const requested = props.step ?? 30;
    // A fractional step would build times like "00:1.5" and commit them as HH:MM.
    const step = Number.isFinite(requested) ? Math.max(1, Math.trunc(requested)) : 30;
    const from = toMinutes(props.min ?? "00:00");
    const to = toMinutes(props.max ?? "23:59");
    const times: string[] = [];
    for (let minutes = from; minutes <= to; minutes += step) times.push(toTime(minutes));
    return times;
  });

  const [value, setValue] = createValue(props);
  const display = () => {
    const current = value();
    return current ? (props.format?.(current) ?? current) : "";
  };
  // min, max and step can leave no time to offer; then there is no list.
  const hasList = () => open() && options().length > 0;

  // step/min/max can change while the list is open; keep the highlight on a row that exists.
  createEffect(
    () => [active(), options().length] as const,
    ([index, length]) => {
      if (index >= length) setActive(Math.max(0, length - 1));
    },
  );

  // Disabled while the list is open: drop it, or it keeps taking picks.
  createEffect(
    () => props.disabled,
    (disabled) => {
      if (disabled) setOpen(false);
    },
  );

  function openList(): void {
    if (props.disabled) return;
    const index = options().indexOf(value() ?? "");
    setActive(index >= 0 ? index : 0);
    setOpen(true);
  }

  function close(): void {
    setOpen(false);
    triggerRef?.focus();
  }

  function commit(index: number): void {
    const time = options()[index];
    if (!time) return;
    setValue(time);
    props.onChange?.(time);
    close();
  }

  function handleKeyDown(e: KeyboardEvent): void {
    if (!open()) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(options().length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options().length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      commit(active());
    } else if (e.key === "Escape") {
      if (takeEscape(listId, e)) close();
    } else if (e.key === "Tab") {
      // Focus is leaving; drop the list without pulling focus back.
      setOpen(false);
    }
  }

  function updatePosition(list: HTMLUListElement): void {
    if (!triggerRef) return;
    computePosition(triggerRef, list, {
      placement: "bottom-start",
      middleware: [
        offset(4),
        flip(),
        shift({ padding: 8 }),
        size({
          apply({ rects, elements, availableHeight }) {
            elements.floating.style.width = `${rects.reference.width}px`;
            // A soft keyboard leaves little room; the list shrinks to what is left.
            elements.floating.style.maxHeight = `${Math.min(224, availableHeight)}px`;
          },
        }),
      ],
    }).then(({ x, y }) => {
      list.style.left = `${x}px`;
      list.style.top = `${y}px`;
      // Until this runs the list sits at the document origin, so the CSS keeps
      // it hidden and nothing can focus or measure it there.
      list.dataset.soPlaced = "";
    });
  }

  createEffect(
    () => [open(), listRef()] as const,
    ([isOpen, list]) => {
      if (!isOpen || !triggerRef || !list) return;
      return autoUpdate(triggerRef, list, () => updatePosition(list));
    },
  );

  // Keep the highlighted time in view as the arrow keys walk the list. Scrolls
  // the list itself rather than calling scrollIntoView, which also scrolls the
  // page while floating-ui has yet to position the list.
  createEffect(
    () => [open(), active()] as const,
    ([isOpen, index]) => {
      if (!isOpen) return;
      queueMicrotask(() => {
        const list = listRef();
        const option = document.getElementById(optionId(index));
        if (!list || !option) return;
        const top = option.offsetTop;
        const bottom = top + option.offsetHeight;
        if (top < list.scrollTop) list.scrollTop = top;
        else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
      });
    },
  );

  function handleClickOutside(e: MouseEvent): void {
    const target = e.target as Node;
    if (triggerRef?.contains(target)) return;
    if (listRef()?.contains(target)) return;
    if (isInsideNewerLayer(listId, e)) return;
    setOpen(false);
  }

  createEffect(
    () => [open(), listRef()] as const,
    ([isOpen, list]) => {
      if (!isOpen) return;
      document.addEventListener("pointerdown", handleClickOutside);
      const releaseEscape = claimEscape(listId, list, triggerRef);
      return () => {
        releaseEscape();
        document.removeEventListener("pointerdown", handleClickOutside);
      };
    },
  );

  return (
    <div
      class={cls("so-time-picker", `so-time-picker--${props.size ?? "md"}`, props.class)}
      data-density={props.density}
    >
      {/* The trigger is a button, so the form needs its own field to submit; a
          text input rather than hidden so `required` takes part in validation. */}
      <Show when={props.name}>
        {(name) => (
          <VisuallyHidden>
            <input
              type="text"
              tabindex={-1}
              aria-hidden="true"
              name={name()}
              value={value() ?? ""}
              required={props.required}
              disabled={props.disabled}
              onInput={(e) => (e.currentTarget.value = value() ?? "")}
            />
          </VisuallyHidden>
        )}
      </Show>
      <button
        {...others}
        ref={triggerRef}
        type="button"
        id={ctx?.id ?? props.id}
        class="so-time-picker__trigger"
        // aria-activedescendant is only valid on a combobox, not a plain button.
        role="combobox"
        disabled={props.disabled}
        aria-required={props.required ? "true" : undefined}
        aria-haspopup="listbox"
        aria-expanded={hasList() ? "true" : "false"}
        aria-controls={hasList() ? listId : undefined}
        aria-activedescendant={hasList() ? optionId(active()) : undefined}
        aria-invalid={ctx?.hasError ? "true" : undefined}
        aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
        onClick={() => (open() ? close() : openList())}
        onKeyDown={handleKeyDown}
      >
        <Show when={display()} fallback={<span class="so-time-picker__placeholder">{props.placeholder}</span>}>
          {(text) => <span class="so-time-picker__value">{text()}</span>}
        </Show>
        <svg
          class="so-time-picker__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      </button>

      <Show when={open()}>
        <Portal>
          <ul
            ref={setListRef}
            id={listId}
            class="so-time-picker__list"
            data-density={props.density}
            role="listbox"
            aria-label={props.listLabel}
          >
            <For each={options()}>
              {(time, i) => (
                <li
                  id={optionId(i())}
                  class={cls("so-time-picker__option", i() === active() && "so-time-picker__option--active")}
                  role="option"
                  aria-selected={time === value() ? "true" : "false"}
                  // mousedown is prevented so the trigger keeps focus; the pick
                  // itself waits for click, so a touch scroll does not commit.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => commit(i())}
                  onMouseEnter={() => setActive(i())}
                >
                  {props.format?.(time) ?? time}
                </li>
              )}
            </For>
          </ul>
        </Portal>
      </Show>
    </div>
  );
}

export function TimePicker(props: TimePickerProps) {
  const control = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={
        <TimePickerControl {...control} required={props.required} class={props.class} density={props.density} />
      }
    >
      {(label) => (
        <FormField
          label={label()}
          id={control.id}
          error={props.error}
          hint={props.hint}
          required={props.required}
          class={props.class}
          density={props.density}
        >
          <TimePickerControl {...control} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
