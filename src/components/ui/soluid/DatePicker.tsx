import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";
import { createEffect, createSignal, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { Calendar } from "./Calendar";
import { claimEscape, getFocusableElements, isInsideNewerLayer, takeEscape } from "./core/createFocusTrap";
import { createValue } from "./core/createValue";
import type { InteractiveProps, WeekStart } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";
import { VisuallyHidden } from "./VisuallyHidden";

/** Native button attributes minus the ones this component owns. */
type TriggerAttributes = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "onClick" | "type" | "class" | "size" | "value" | "disabled"
>;

export interface DatePickerControlProps extends InteractiveProps, TriggerAttributes {
  /** Selected day as `YYYY-MM-DD` */
  value?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  min?: string | undefined;
  max?: string | undefined;
  weekStartsOn?: WeekStart | undefined;
  locale?: string | undefined;
  placeholder?: string | undefined;
  required?: boolean | undefined;
  id?: string | undefined;
  name?: string | undefined;
  /** Formats the value for the field; defaults to the raw ISO string */
  format?: ((value: string) => string) | undefined;
  /** Accessible label for the calendar panel and its grid (default: "Choose a date") */
  openLabel?: string | undefined;
}

export interface DatePickerProps extends DatePickerControlProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

export function DatePickerControl(props: DatePickerControlProps) {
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
  const panelId = `so-date-picker-${createUniqueId()}`;

  const [open, setOpen] = createSignal(false);
  let triggerRef: HTMLButtonElement | undefined;
  const [panelRef, setPanelRef] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });

  const [value, setValue] = createValue(props);
  const display = () => {
    const current = value();
    return current ? (props.format?.(current) ?? current) : "";
  };

  function close(): void {
    setOpen(false);
    triggerRef?.focus();
  }

  function updatePosition(panel: HTMLDivElement): void {
    if (!triggerRef) return;
    computePosition(triggerRef, panel, {
      placement: "bottom-start",
      middleware: [offset(4), flip(), shift({ padding: 8 })],
    }).then(({ x, y }) => {
      panel.style.left = `${x}px`;
      panel.style.top = `${y}px`;
      // Until this runs the panel sits at the document origin, so the CSS keeps
      // it hidden and nothing can focus or measure it there.
      const firstPlacement = panel.dataset.soPlaced === undefined;
      panel.dataset.soPlaced = "";
      // Hand focus to whichever day the calendar made its tab stop, now that
      // the panel is where it belongs. preventScroll guards the ordering.
      if (firstPlacement) {
        panel.querySelector<HTMLButtonElement>('[data-so-day][tabindex="0"]')?.focus({ preventScroll: true });
      }
    });
  }

  createEffect(
    () => [open(), panelRef()] as const,
    ([isOpen, panel]) => {
      if (!isOpen || !triggerRef || !panel) return;
      return autoUpdate(triggerRef, panel, () => updatePosition(panel));
    },
  );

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

  function handleClickOutside(e: MouseEvent): void {
    const target = e.target as Node;
    if (triggerRef?.contains(target)) return;
    if (panelRef()?.contains(target)) return;
    if (isInsideNewerLayer(panelId, e)) return;
    setOpen(false);
  }

  createEffect(
    () => [open(), panelRef()] as const,
    ([isOpen, panel]) => {
      if (!isOpen) return;
      document.addEventListener("pointerdown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      const releaseEscape = claimEscape(panelId, panel, triggerRef);
      return () => {
        releaseEscape();
        document.removeEventListener("pointerdown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    },
  );

  // Disabled while open: drop the panel, or it keeps taking picks.
  createEffect(
    () => props.disabled,
    (disabled) => {
      if (disabled) setOpen(false);
    },
  );

  return (
    <div
      class={cls("so-date-picker", `so-date-picker--${props.size ?? "md"}`, props.class)}
      data-density={props.density}
    >
      {/* The trigger is a button, so the form needs its own field to submit. Not
          type="hidden": hidden inputs are barred from constraint validation, so
          `required` would never fire. */}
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
        class="so-date-picker__trigger"
        // A combobox like the TimePicker trigger: a plain button may carry neither
        // aria-required nor an active descendant.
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
        <Show when={display()} fallback={<span class="so-date-picker__placeholder">{props.placeholder}</span>}>
          {(text) => <span class="so-date-picker__value">{text()}</span>}
        </Show>
        <svg
          class="so-date-picker__icon"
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
            class="so-date-picker__panel"
            data-density={props.density}
            role="dialog"
            aria-label={props.openLabel ?? "Choose a date"}
          >
            <Calendar
              value={value()}
              min={props.min}
              max={props.max}
              weekStartsOn={props.weekStartsOn}
              locale={props.locale}
              label={props.openLabel ?? "Choose a date"}
              onChange={(next) => {
                setValue(next);
                props.onChange?.(next);
                close();
              }}
            />
          </div>
        </Portal>
      </Show>
    </div>
  );
}

export function DatePicker(props: DatePickerProps) {
  const control = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={
        <DatePickerControl {...control} required={props.required} class={props.class} density={props.density} />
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
          <DatePickerControl {...control} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
