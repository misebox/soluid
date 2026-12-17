import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createValue } from "./core/createValue";
import type { InteractiveProps } from "./core/types";
import { cls, mergeStyle } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";

/** Native range attributes minus the ones this component owns. */
type RangeAttributes = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onInput" | "type" | "size" | "class" | "min" | "max" | "step" | "disabled"
>;

export interface SliderInputProps extends InteractiveProps, RangeAttributes {
  value?: number | undefined;
  onInput?: ((value: number) => void) | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  /** Show the current value next to the track */
  showValue?: boolean | undefined;
  /** Formats the value for display and for aria-valuetext */
  formatValue?: ((value: number) => string) | undefined;
}

export interface SliderProps extends SliderInputProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

export function SliderInput(props: SliderInputProps) {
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
    "showValue",
    "formatValue",
    "style",
  );

  const ctx = useFormField();

  // parseFloat("") is a normal way to end up with NaN here, and NaN would reach
  // the DOM as min="NaN" and a NaN% track.
  const finite = (value: number, fallback: number) => (Number.isFinite(value) ? value : fallback);
  const min = () => finite(props.min ?? 0, 0);
  const max = () => finite(props.max ?? 100, 100);
  const [value, setValue] = createValue(props);
  const current = () => finite(value() ?? min(), min());
  const display = () => props.formatValue?.(current()) ?? String(current());

  /** Position of the filled portion, used to paint the track. */
  const progress = () => {
    const span = max() - min();
    return span === 0 ? 0 : ((current() - min()) / span) * 100;
  };

  const handleInput: JSX.InputEventHandlerUnion<HTMLInputElement, InputEvent> = (e) => {
    const input = e.currentTarget;
    setValue(input.valueAsNumber);
    props.onInput?.(input.valueAsNumber);
    // Updates made in an event handler are batched, so the model has only
    // settled a microtask later. A parent that keeps the old value would
    // otherwise leave the thumb where the drag ended while the filled track
    // and the readout still show the value it kept.
    queueMicrotask(() => {
      // Uncontrolled: there is no model to disagree with.
      if (props.value == null) return;
      const settled = String(current());
      if (input.value !== settled) input.value = settled;
    });
  };

  return (
    <div class={cls("so-slider", `so-slider--${props.size ?? "md"}`, props.class)} data-density={props.density}>
      {/* A range input clamps and snaps `value` against the bounds it has when the
          value lands, so `min`, `max` and `step` must be set before it. */}
      <input
        {...others}
        id={ctx?.id ?? props.id}
        class="so-slider__input"
        type="range"
        min={min()}
        max={max()}
        step={props.step}
        value={current()}
        style={mergeStyle({ "--so-slider-progress": `${progress()}%` }, props.style || undefined)}
        aria-valuetext={props.formatValue ? display() : undefined}
        aria-invalid={ctx?.hasError ? "true" : undefined}
        aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
        onInput={handleInput}
      />
      <Show when={props.showValue}>
        <output class="so-slider__value">{display()}</output>
      </Show>
    </div>
  );
}

export function Slider(props: SliderProps) {
  const input = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={<SliderInput {...input} required={props.required} class={props.class} density={props.density} />}
    >
      {(label) => (
        <FormField
          label={label()}
          id={input.id || undefined}
          error={props.error}
          hint={props.hint}
          required={props.required || undefined}
          class={props.class}
          density={props.density}
        >
          <SliderInput {...input} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
