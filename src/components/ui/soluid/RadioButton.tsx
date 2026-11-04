import { children, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";
import { useRadioGroup } from "./RadioGroupContext";

/** Native input attributes minus the ones this component owns. */
type RadioAttributes = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "value" | "checked" | "onChange" | "type" | "size" | "class" | "children"
>;

export interface RadioButtonProps extends CommonProps, RadioAttributes {
  value: string;
  label?: string | undefined;
  disabled?: boolean | undefined;
  children?: JSX.Element | undefined;
}

export function RadioButton(props: RadioButtonProps) {
  const others = omit(props, "class", "density", "value", "label", "disabled", "children");

  const group = useRadioGroup();

  const isChecked = () => group?.value() === props.value;

  const handleChange: JSX.ChangeEventHandlerUnion<HTMLInputElement, Event> = () => {
    group?.onChange(props.value);
  };

  // Resolved once: reading `props.children` twice would create it twice.
  const content = children(() => props.children);

  return (
    <label
      class={cls("so-radio-button", props.disabled && "so-radio-button--disabled", props.class)}
      data-density={props.density}
    >
      <input
        {...others}
        type="radio"
        class="so-radio-button__input"
        // The group owns the name so the browser treats the buttons as one set.
        name={group?.name ?? others.name}
        value={props.value}
        checked={isChecked()}
        disabled={props.disabled}
        onChange={handleChange}
      />
      <span class="so-radio-button__indicator" aria-hidden="true">
        <span class="so-radio-button__dot" />
      </span>
      <Show when={props.label || content()}>
        <span class="so-radio-button__label">{content() ?? props.label}</span>
      </Show>
    </label>
  );
}
