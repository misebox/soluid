import { For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";

/** Native select attributes minus the ones this component owns. */
type SelectAttributes = Omit<
  JSX.SelectHTMLAttributes<HTMLSelectElement>,
  "value" | "onChange" | "size" | "class" | "children" | "disabled"
>;

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean | undefined;
}

export interface SelectInputProps<T extends string = string> extends InteractiveProps, SelectAttributes {
  value?: T | undefined;
  onChange?: ((value: T) => void) | undefined;
  options: SelectOption<T>[];
  placeholder?: string | undefined;
  required?: boolean | undefined;
  id?: string | undefined;
}

export interface SelectProps<T extends string = string> extends SelectInputProps<T> {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

export function SelectInput<T extends string = string>(props: SelectInputProps<T>) {
  const others = omit(props, "value", "onChange", "options", "placeholder", "size", "class", "density", "id");

  const ctx = useFormField();

  const handleChange: JSX.ChangeEventHandlerUnion<HTMLSelectElement, Event> = (e) => {
    props.onChange?.(e.currentTarget.value as T);
  };

  return (
    <div class={cls("so-select__wrapper", props.class)} data-density={props.density}>
      <select
        {...others}
        id={ctx?.id ?? props.id}
        class={cls("so-select__input", `so-select__input--${props.size ?? "md"}`)}
        aria-invalid={ctx?.hasError ? "true" : undefined}
        aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
        onChange={handleChange}
      >
        {/* `value` on <select> is applied before the options exist, so the browser
            falls back to the first option; selecting per option also survives
            the option list being replaced. */}
        <Show when={props.placeholder}>
          {(placeholder) => (
            <option value="" disabled selected={!props.value}>
              {placeholder()}
            </option>
          )}
        </Show>
        <For each={props.options}>
          {(option) => (
            <option value={option.value} disabled={option.disabled} selected={option.value === props.value}>
              {option.label}
            </option>
          )}
        </For>
      </select>
      <svg
        class="so-select__arrow"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m5 9 7 7 7-7" />
      </svg>
    </div>
  );
}

export function Select<T extends string = string>(props: SelectProps<T>) {
  const input = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={<SelectInput {...input} required={props.required} class={props.class} density={props.density} />}
    >
      {(label) => (
        <FormField
          label={label()}
          id={input.id}
          error={props.error}
          hint={props.hint}
          required={props.required}
          class={props.class}
          density={props.density}
        >
          <SelectInput {...input} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
