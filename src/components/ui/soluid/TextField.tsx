import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";

/** Native input attributes minus the ones this component owns. */
type InputAttributes = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onInput" | "type" | "size" | "class" | "disabled"
>;

export type TextFieldType = "text" | "email" | "password" | "url" | "tel" | "search" | "number" | "date";

export interface TextFieldInputProps extends InteractiveProps, InputAttributes {
  value?: string | undefined;
  onInput?: ((value: string) => void) | undefined;
  type?: TextFieldType | undefined;
}

export interface TextFieldProps extends TextFieldInputProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

export function TextFieldInput(props: TextFieldInputProps) {
  const others = omit(props, "value", "onInput", "type", "size", "class", "density", "id");

  const ctx = useFormField();

  const handleInput: JSX.InputEventHandlerUnion<HTMLInputElement, InputEvent> = (e) => {
    props.onInput?.(e.currentTarget.value);
  };

  return (
    <input
      {...others}
      // Inside a FormField the id belongs to the field so <label for> matches;
      // standalone, the caller's id applies.
      id={ctx?.id ?? props.id}
      class={cls("so-text-field__input", `so-text-field__input--${props.size ?? "md"}`, props.class)}
      type={props.type ?? "text"}
      value={props.value ?? ""}
      data-density={props.density}
      aria-invalid={ctx?.hasError ? "true" : undefined}
      aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
      onInput={handleInput}
    />
  );
}

export function TextField(props: TextFieldProps) {
  const input = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={<TextFieldInput {...input} required={props.required} class={props.class} density={props.density} />}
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
          <TextFieldInput {...input} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
