import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { CheckboxGroupContext } from "./CheckboxGroupContext";
import type { CheckboxGroupContextValue } from "./CheckboxGroupContext";
import { createValue } from "./core/createValue";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

/** Native fieldset attributes minus the ones this component owns. */
type CheckboxGroupAttributes = Omit<
  JSX.FieldsetHTMLAttributes<HTMLFieldSetElement>,
  "onChange" | "role" | "aria-invalid" | "aria-describedby"
>;

export interface CheckboxGroupProps extends CommonProps {
  value?: string[] | undefined;
  onChange?: ((value: string[]) => void) | undefined;
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
  children: JSX.Element;
}

// onChange is omitted because CheckboxGroupProps redefines it with the selected values.
export function CheckboxGroup(props: CheckboxGroupProps & CheckboxGroupAttributes) {
  const others = omit(props, "class", "density", "value", "onChange", "label", "error", "hint", "children");

  const id = createUniqueId();
  const errorId = `so-cbg-error-${id}`;
  const hintId = `so-cbg-hint-${id}`;

  const describedBy = () => {
    if (props.error) return errorId;
    if (props.hint) return hintId;
    return undefined;
  };

  const [value, setValue] = createValue(props);

  const context: CheckboxGroupContextValue = {
    value: () => value() ?? [],
    onChange(itemValue: string, checked: boolean) {
      const current = value() ?? [];
      const next = checked ? [...current, itemValue] : current.filter((v) => v !== itemValue);
      setValue(next);
      props.onChange?.(next);
    },
  };

  return (
    <CheckboxGroupContext value={context}>
      <fieldset
        class={cls("so-checkbox-group", props.error && "so-checkbox-group--error", props.class)}
        role="group"
        aria-invalid={props.error ? "true" : undefined}
        aria-describedby={describedBy()}
        data-density={props.density}
        {...others}
      >
        <Show when={props.label}>
          <legend class="so-checkbox-group__label">{props.label}</legend>
        </Show>
        <div class="so-checkbox-group__items">{props.children}</div>
        <Show when={props.error}>
          <p class="so-checkbox-group__error" id={errorId} role="alert">
            {props.error}
          </p>
        </Show>
        <Show when={!props.error && props.hint}>
          <p class="so-checkbox-group__hint" id={hintId}>
            {props.hint}
          </p>
        </Show>
      </fieldset>
    </CheckboxGroupContext>
  );
}
