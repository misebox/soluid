import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";

/** Native input attributes minus the ones this component owns. */
type NumberAttributes = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onInput" | "onBlur" | "type" | "size" | "class" | "min" | "max" | "step" | "disabled"
>;

interface NumberControlProps extends InteractiveProps, NumberAttributes {
  value?: number | undefined;
  onInput?: ((value: number) => void) | undefined;
  /** Runs after the typed value has been clamped into [min, max]. */
  onBlur?: ((event: FocusEvent) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  decrementLabel?: string | undefined;
  incrementLabel?: string | undefined;
}

export interface NumberInputProps extends NumberControlProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

/**
 * Decimal places to round a stepped value to. Undefined when a value is
 * written in exponential form, where the count would be misleading.
 */
function precisionOf(...values: number[]): number | undefined {
  let places = 0;
  for (const value of values) {
    const text = String(value);
    if (text.includes("e")) return undefined;
    const dot = text.indexOf(".");
    places = Math.max(places, dot === -1 ? 0 : text.length - dot - 1);
  }
  return places;
}

function NumberControl(props: NumberControlProps) {
  const others = omit(
    props,
    "value",
    "onInput",
    "min",
    "max",
    "step",
    "size",
    "class",
    "density",
    "id",
    "disabled",
    "readonly",
    "onBlur",
    "decrementLabel",
    "incrementLabel",
  );

  const ctx = useFormField();

  const stepValue = () => props.step ?? 1;

  let root: HTMLDivElement | undefined;
  // Through the root, because the input's own ref belongs to the caller.
  const box = () => root?.querySelector("input");

  /** Without a `value` prop the box is the model, so it is written directly. */
  function emit(next: number): void {
    const input = box();
    if (input && !("value" in props)) input.value = String(next);
    props.onInput?.(next);
  }

  function clamp(val: number): number {
    let result = val;
    if (props.min != null && result < props.min) result = props.min;
    if (props.max != null && result > props.max) result = props.max;
    return result;
  }

  function nudge(direction: 1 | -1): void {
    const current = ("value" in props ? props.value : parseFloat(box()?.value ?? "")) || 0;
    const next = current + direction * stepValue();
    // A step like 0.1 has no exact binary form, so repeated nudges drift
    // (0.2 + 0.1 = 0.30000000000000004). Rounding back to the decimals the
    // step and the value carry keeps the number the one on screen.
    const places = precisionOf(stepValue(), current);
    emit(clamp(places === undefined ? next : Number(next.toFixed(places))));
  }

  // Pass the raw parsed value through while typing. Clamping mid-input
  // prevents users from typing values that pass through min on the way
  // (e.g. typing "100" with min=64 would get stuck at 64 after the "1").
  const handleInput: JSX.InputEventHandlerUnion<HTMLInputElement, InputEvent> = (e) => {
    const parsed = parseFloat(e.currentTarget.value);
    if (!Number.isNaN(parsed)) {
      props.onInput?.(parsed);
    }
  };

  const handleBlur: JSX.FocusEventHandlerUnion<HTMLInputElement, FocusEvent> = (e) => {
    const parsed = parseFloat(e.currentTarget.value);
    if (!Number.isNaN(parsed)) {
      const clamped = clamp(parsed);
      if (clamped !== parsed) emit(clamped);
    }
    // The box may be empty or hold a value the parent rejected; repaint from
    // the model so what is shown is what is stored. Uncontrolled, the box is
    // the model.
    if (props.value != null) e.currentTarget.value = String(props.value);
    props.onBlur?.(e);
  };

  return (
    <div
      ref={root}
      class={cls("so-number-input", `so-number-input--${props.size ?? "md"}`, props.class)}
      data-density={props.density}
    >
      <button
        type="button"
        class="so-number-input__button so-number-input__button--decrement"
        disabled={props.disabled || props.readonly}
        tabindex={-1}
        aria-label={props.decrementLabel ?? "Decrement"}
        onClick={() => nudge(-1)}
      >
        -
      </button>
      <input
        {...others}
        id={ctx?.id ?? props.id}
        class="so-number-input__input"
        type="number"
        value={props.value ?? ""}
        min={props.min}
        max={props.max}
        step={props.step}
        disabled={props.disabled}
        readonly={props.readonly}
        aria-invalid={ctx?.hasError ? "true" : undefined}
        aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
        onInput={handleInput}
        onBlur={handleBlur}
      />
      <button
        type="button"
        class="so-number-input__button so-number-input__button--increment"
        disabled={props.disabled || props.readonly}
        tabindex={-1}
        aria-label={props.incrementLabel ?? "Increment"}
        onClick={() => nudge(1)}
      >
        +
      </button>
    </div>
  );
}

export function NumberInput(props: NumberInputProps) {
  const control = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={<NumberControl {...control} required={props.required} class={props.class} density={props.density} />}
    >
      {(label) => (
        <FormField
          label={label()}
          id={control.id || undefined}
          error={props.error}
          hint={props.hint}
          required={props.required || undefined}
          class={props.class}
          density={props.density}
        >
          <NumberControl {...control} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
