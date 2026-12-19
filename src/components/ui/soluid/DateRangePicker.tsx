import { createEffect, createSignal, createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { Calendar } from "./Calendar";
import { getFocusableElements, takeEscape } from "./core/createFocusTrap";
import { createPopup } from "./core/createPopup";
import { createValue } from "./core/createValue";
import type { InteractiveProps, WeekStart } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";
import { VisuallyHidden } from "./VisuallyHidden";

/** First and last day as `YYYY-MM-DD`, start never after end. */
export type DateRange = [start: string, end: string];

/** Native button attributes minus the ones this component owns. */
type TriggerAttributes = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "onClick" | "type" | "class" | "size" | "value" | "disabled"
>;

export interface DateRangePickerControlProps extends InteractiveProps, TriggerAttributes {
  /** Selected range as `[start, end]`, each `YYYY-MM-DD` */
  value?: DateRange | undefined;
  /** Called once both days are picked */
  onChange?: ((value: DateRange) => void) | undefined;
  min?: string | undefined;
  max?: string | undefined;
  weekStartsOn?: WeekStart | undefined;
  locale?: string | undefined;
  placeholder?: string | undefined;
  required?: boolean | undefined;
  id?: string | undefined;
  /** Form field name; the days are submitted as `<name>-start` and `<name>-end` */
  name?: string | undefined;
  /** Formats each day for the field; defaults to the raw ISO string */
  format?: ((value: string) => string) | undefined;
  /** Accessible label for the calendar panel and its grid (default: "Choose a date range") */
  openLabel?: string | undefined;
}

export interface DateRangePickerProps extends DateRangePickerControlProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

export function DateRangePickerControl(props: DateRangePickerControlProps) {
  const others = omit(
    props,
    "value",
    "onChange",
    "min",
    "max",
    "weekStartsOn",
    "locale",
    "placeholder",
    "size",
    "class",
    "density",
    "id",
    "disabled",
    "format",
    "openLabel",
    "name",
    "required",
  );

  const ctx = useFormField();
  const panelId = `so-date-range-picker-${createUniqueId()}`;

  const [open, setOpen] = createSignal(false);
  // The first day picked, held until the second one completes the range.
  const [pending, setPending] = createSignal<string>();
  let triggerRef: HTMLButtonElement | undefined;
  const [panelRef, setPanelRef] = createPopup<HTMLDivElement>({
    id: panelId,
    open,
    anchor: () => triggerRef,
    // Hand focus to whichever day the calendar made its tab stop. preventScroll
    // guards the ordering.
    onPlaced: (panel) =>
      panel.querySelector<HTMLButtonElement>('[data-so-day][tabindex="0"]')?.focus({ preventScroll: true }),
    onPressOutside: () => setOpen(false),
    onKeyDown: handleKeyDown,
  });

  const [value, setValue] = createValue(props);
  const display = () => {
    const current = value();
    if (!current) return "";
    const format = (day: string) => props.format?.(day) ?? day;
    return `${format(current[0])} – ${format(current[1])}`;
  };
  const label = () => props.openLabel ?? "Choose a date range";

  function close(): void {
    setOpen(false);
    triggerRef?.focus();
  }

  function pick(day: string): void {
    const start = pending();
    if (!start) {
      setPending(day);
      return;
    }
    const next: DateRange = day < start ? [day, start] : [start, day];
    setValue(next);
    props.onChange?.(next);
    close();
  }

  function handleKeyDown(e: KeyboardEvent): void {
    if (e.key === "Escape") {
      if (takeEscape(panelId, e)) close();
      return;
    }
    if (e.key !== "Tab") return;

    const panel = panelRef();
    const active = document.activeElement;
    if (!panel || !(active instanceof HTMLElement) || !panel.contains(active)) return;
    // Leaving the panel: close it and carry on from the trigger. Backwards
    // that means landing on the trigger itself.
    const items = getFocusableElements(panel);
    const atEdge = e.shiftKey ? active === items[0] : active === items[items.length - 1];
    if (!atEdge && items.length > 0) return;
    if (e.shiftKey) e.preventDefault();
    close();
  }

  // A half-picked range is dropped whenever the panel closes, so each opening
  // starts from the first day again.
  createEffect(open, (isOpen) => {
    if (!isOpen) setPending(undefined);
  });

  // Disabled while open: drop the panel, or it keeps taking picks.
  createEffect(
    () => props.disabled,
    (disabled) => {
      if (disabled) setOpen(false);
    },
  );

  return (
    <div
      class={cls("so-date-range-picker", `so-date-range-picker--${props.size ?? "md"}`, props.class)}
      data-density={props.density}
    >
      {/* The trigger is a button, so the form needs its own fields to submit. Not
          type="hidden": hidden inputs are barred from constraint validation, so
          `required` would never fire. */}
      <Show when={props.name}>
        {(name) => (
          <VisuallyHidden>
            <For each={["start", "end"] as const}>
              {(part, index) => {
                const day = () => value()?.[index()] ?? "";
                return (
                  <input
                    type="text"
                    tabindex={-1}
                    aria-hidden="true"
                    name={`${name()}-${part}`}
                    value={day()}
                    required={props.required}
                    disabled={props.disabled}
                    onInput={(e) => (e.currentTarget.value = day())}
                  />
                );
              }}
            </For>
          </VisuallyHidden>
        )}
      </Show>
      <button
        {...others}
        ref={triggerRef}
        type="button"
        id={ctx?.id ?? props.id}
        class="so-date-range-picker__trigger"
        // A combobox like the DatePicker trigger: a plain button may carry
        // neither aria-required nor an active descendant.
        role="combobox"
        disabled={props.disabled}
        aria-required={props.required ? "true" : undefined}
        aria-haspopup="dialog"
        aria-expanded={open() ? "true" : "false"}
        aria-controls={open() ? panelId : undefined}
        aria-invalid={ctx?.hasError ? "true" : undefined}
        aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
        onClick={() => setOpen(!open())}
      >
        <Show when={display()} fallback={<span class="so-date-range-picker__placeholder">{props.placeholder}</span>}>
          {(text) => <span class="so-date-range-picker__value">{text()}</span>}
        </Show>
        <svg
          class="so-date-range-picker__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </button>

      <Show when={open()}>
        <Portal>
          <div
            ref={setPanelRef}
            id={panelId}
            class="so-date-range-picker__panel"
            data-density={props.density}
            role="dialog"
            aria-label={label()}
          >
            <Calendar
              value={pending() ?? value()?.[0]}
              rangeStart={pending() ?? value()?.[0]}
              rangeEnd={pending() ? undefined : value()?.[1]}
              min={props.min}
              max={props.max}
              weekStartsOn={props.weekStartsOn}
              locale={props.locale}
              label={label()}
              onChange={pick}
            />
          </div>
        </Portal>
      </Show>
    </div>
  );
}

export function DateRangePicker(props: DateRangePickerProps) {
  const control = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={
        <DateRangePickerControl {...control} required={props.required} class={props.class} density={props.density} />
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
          <DateRangePickerControl {...control} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
