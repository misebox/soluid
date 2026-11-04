import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";
import { RadioGroupContext } from "./RadioGroupContext";
import type { RadioGroupContextValue } from "./RadioGroupContext";

/** Native fieldset attributes minus the ones this component owns. */
type RadioGroupAttributes = Omit<
  JSX.FieldsetHTMLAttributes<HTMLFieldSetElement>,
  "onChange" | "role" | "aria-invalid" | "aria-describedby"
>;

export interface RadioGroupProps extends CommonProps {
  value?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  name?: string | undefined;
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
  children: JSX.Element;
}

// onChange is omitted because RadioGroupProps redefines it with the selected value.
export function RadioGroup(props: RadioGroupProps & RadioGroupAttributes) {
  const others = omit(props, "class", "density", "value", "onChange", "name", "label", "error", "hint", "children");

  const generatedName = createUniqueId();
  const id = createUniqueId();
  const errorId = `so-rg-error-${id}`;
  const hintId = `so-rg-hint-${id}`;

  const describedBy = () => {
    if (props.error) return errorId;
    if (props.hint) return hintId;
    return undefined;
  };

  const context: RadioGroupContextValue = {
    get name() {
      return props.name ?? `so-radio-${generatedName}`;
    },
    value: () => props.value,
    onChange(value: string) {
      props.onChange?.(value);
    },
  };

  return (
    <RadioGroupContext value={context}>
      <fieldset
        class={cls("so-radio-group", props.error && "so-radio-group--error", props.class)}
        role="radiogroup"
        aria-invalid={props.error ? "true" : undefined}
        aria-describedby={describedBy()}
        data-density={props.density}
        {...others}
      >
        <Show when={props.label}>
          <legend class="so-radio-group__label">{props.label}</legend>
        </Show>
        <div class="so-radio-group__items">{props.children}</div>
        <Show when={props.error}>
          <p class="so-radio-group__error" id={errorId} role="alert">
            {props.error}
          </p>
        </Show>
        <Show when={!props.error && props.hint}>
          <p class="so-radio-group__hint" id={hintId}>
            {props.hint}
          </p>
        </Show>
      </fieldset>
    </RadioGroupContext>
  );
}
