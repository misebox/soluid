import { children, createEffect, createSignal, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useCheckboxGroup } from "./CheckboxGroupContext";
import type { CommonProps, SmallSize } from "./core/types";
import { cls } from "./core/utils";

/** Native input attributes minus the ones this component owns. */
type CheckboxAttributes = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "checked" | "onChange" | "value" | "type" | "size" | "class" | "children"
>;

export interface CheckboxProps extends CommonProps, CheckboxAttributes {
  checked?: boolean | undefined;
  onChange?: ((checked: boolean) => void) | undefined;
  indeterminate?: boolean | undefined;
  disabled?: boolean | undefined;
  size?: SmallSize | undefined;
  label?: string | undefined;
  value?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
  children?: JSX.Element | undefined;
}

export function Checkbox(props: CheckboxProps) {
  const others = omit(
    props,
    "class",
    "density",
    "checked",
    "onChange",
    "indeterminate",
    "disabled",
    "size",
    "label",
    "value",
    "error",
    "hint",
    "children",
  );

  let inputRef: HTMLInputElement | undefined;

  const group = useCheckboxGroup();

  const id = createUniqueId();
  const errorId = `so-cb-error-${id}`;
  const hintId = `so-cb-hint-${id}`;

  // Own state for a checkbox rendered without `checked`.
  const [internal, setInternal] = createSignal(false);

  const isChecked = () => {
    if (group && props.value != null) {
      return group.value().includes(props.value);
    }
    return props.checked ?? internal();
  };

  const handleChange: JSX.ChangeEventHandlerUnion<HTMLInputElement, Event> = (e) => {
    const next = !isChecked();
    setInternal(next);
    if (group && props.value != null) {
      group.onChange(props.value, next);
    }
    props.onChange?.(next);
    // A controlled parent may keep the old value; the box must follow the model.
    e.currentTarget.checked = isChecked();
  };

  const describedBy = () => {
    if (props.error) return errorId;
    if (props.hint) return hintId;
    return undefined;
  };

  createEffect(
    () => props.indeterminate ?? false,
    (indeterminate) => {
      if (inputRef) {
        inputRef.indeterminate = indeterminate;
      }
    },
  );

  // Resolved once: reading `props.children` twice would create it twice.
  const content = children(() => props.children);

  return (
    <div class={cls("so-checkbox-wrapper", props.error && "so-checkbox-wrapper--error")} data-density={props.density}>
      <label
        class={cls(
          "so-checkbox",
          `so-checkbox--${props.size ?? "md"}`,
          props.disabled && "so-checkbox--disabled",
          props.class,
        )}
      >
        <input
          {...others}
          ref={inputRef}
          type="checkbox"
          class="so-checkbox__input"
          value={props.value}
          checked={isChecked()}
          disabled={props.disabled}
          onChange={handleChange}
          aria-invalid={props.error ? "true" : undefined}
          aria-describedby={describedBy()}
        />
        <span class="so-checkbox__indicator" aria-hidden="true">
          <Show when={props.indeterminate}>
            <svg
              class="so-checkbox__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M4 12h16" />
            </svg>
          </Show>
          <Show when={!props.indeterminate && isChecked()}>
            <svg
              class="so-checkbox__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m4 12 6 6 10-12" />
            </svg>
          </Show>
        </span>
        <Show when={props.label || content()}>
          <span class="so-checkbox__label">{content() ?? props.label}</span>
        </Show>
      </label>
      <Show when={props.error}>
        <p class="so-checkbox__error" id={errorId} role="alert">
          {props.error}
        </p>
      </Show>
      <Show when={!props.error && props.hint}>
        <p class="so-checkbox__hint" id={hintId}>
          {props.hint}
        </p>
      </Show>
    </div>
  );
}
