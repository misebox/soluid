import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";
import { FormFieldContext } from "./FormFieldContext";
import type { FormFieldContextValue } from "./FormFieldContext";

export interface FormFieldProps extends CommonProps {
  label: string;
  /** Id of the control the label points at; generated when omitted */
  id?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
  required?: boolean | undefined;
  children: JSX.Element;
}

// id is omitted because FormFieldProps uses it for the control, not the wrapper.
export function FormField(props: FormFieldProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "id">) {
  const others = omit(props, "class", "density", "label", "id", "error", "hint", "required", "children");

  const id = createUniqueId();
  const fieldId = () => props.id ?? `so-field-${id}`;
  const errorId = `so-field-error-${id}`;
  const hintId = `so-field-hint-${id}`;

  const context: FormFieldContextValue = {
    get id() {
      return fieldId();
    },
    get errorId() {
      return errorId;
    },
    get hintId() {
      return props.hint ? hintId : undefined;
    },
    get hasError() {
      return !!props.error;
    },
  };

  return (
    <FormFieldContext value={context}>
      <div
        class={cls("so-form-field", props.error && "so-form-field--error", props.class)}
        data-density={props.density}
        {...others}
      >
        <label class="so-form-field__label" for={fieldId()}>
          {props.label}
          <Show when={props.required}>
            <span class="so-form-field__required" aria-hidden="true">
              *
            </span>
          </Show>
        </label>
        {props.children}
        <Show when={props.error}>
          <p class="so-form-field__error" id={errorId} role="alert">
            {props.error}
          </p>
        </Show>
        <Show when={!props.error && props.hint}>
          <p class="so-form-field__hint" id={hintId}>
            {props.hint}
          </p>
        </Show>
      </div>
    </FormFieldContext>
  );
}
