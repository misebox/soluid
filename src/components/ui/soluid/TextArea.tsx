import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";

/** Native textarea attributes minus the ones this component owns. */
type TextAreaAttributes = Omit<
  JSX.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "onInput" | "class" | "disabled"
>;

export interface TextAreaInputProps extends InteractiveProps, TextAreaAttributes {
  value?: string | undefined;
  onInput?: ((value: string) => void) | undefined;
}

export interface TextAreaProps extends TextAreaInputProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

export function TextAreaInput(props: TextAreaInputProps) {
  const others = omit(props, "value", "onInput", "rows", "size", "class", "density", "id");

  const ctx = useFormField();

  const handleInput: JSX.InputEventHandlerUnion<HTMLTextAreaElement, InputEvent> = (e) => {
    props.onInput?.(e.currentTarget.value);
  };

  return (
    <textarea
      {...others}
      id={ctx?.id ?? props.id}
      class={cls("so-textarea__input", `so-textarea__input--${props.size ?? "md"}`, props.class)}
      value={props.value ?? ""}
      rows={props.rows ?? 3}
      data-density={props.density}
      aria-invalid={ctx?.hasError ? "true" : undefined}
      aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
      onInput={handleInput}
    />
  );
}

export function TextArea(props: TextAreaProps) {
  const input = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={<TextAreaInput {...input} required={props.required} class={props.class} density={props.density} />}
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
          <TextAreaInput {...input} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
