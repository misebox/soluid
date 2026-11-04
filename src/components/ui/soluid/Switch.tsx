import { children, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createToggle } from "./core/createToggle";
import type { CommonProps, SmallSize } from "./core/types";
import { cls } from "./core/utils";

/** Native button attributes minus the ones this component owns. */
type SwitchAttributes = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "onClick" | "onKeyDown" | "type" | "role" | "class" | "children"
>;

export interface SwitchProps extends CommonProps, SwitchAttributes {
  checked?: boolean | undefined;
  onChange?: ((checked: boolean) => void) | undefined;
  disabled?: boolean | undefined;
  size?: SmallSize | undefined;
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
  children?: JSX.Element | undefined;
}

export function Switch(props: SwitchProps) {
  const others = omit(
    props,
    "class",
    "density",
    "checked",
    "onChange",
    "disabled",
    "size",
    "label",
    "error",
    "hint",
    "children",
    "name",
    "value",
  );

  const id = createUniqueId();
  const errorId = `so-sw-error-${id}`;
  const hintId = `so-sw-hint-${id}`;

  const toggle = createToggle({
    pressed: () => props.checked,
    onPressedChange(pressed) {
      props.onChange?.(pressed);
    },
  });

  const handleClick = () => {
    if (!props.disabled) {
      toggle.toggle();
    }
  };

  const handleKeyDown: JSX.EventHandlerUnion<HTMLButtonElement, KeyboardEvent> = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!props.disabled) {
        toggle.toggle();
      }
    }
  };

  const describedBy = () => {
    if (props.error) return errorId;
    if (props.hint) return hintId;
    return undefined;
  };

  // Resolved once: reading `props.children` twice would create it twice.
  const content = children(() => props.children);

  return (
    <div class={cls("so-switch-wrapper", props.error && "so-switch-wrapper--error")} data-density={props.density}>
      <label
        class={cls(
          "so-switch",
          `so-switch--${props.size ?? "md"}`,
          props.disabled && "so-switch--disabled",
          props.class,
        )}
      >
        {/* The track is a button, so the form needs a field of its own; like a
            checkbox it only submits while on. */}
        <Show when={props.name && toggle.pressed()}>
          <input type="hidden" name={props.name} value={props.value == null ? "on" : String(props.value)} />
        </Show>
        <button
          {...others}
          type="button"
          role="switch"
          class="so-switch__track"
          aria-checked={toggle.pressed() ? "true" : "false"}
          aria-invalid={props.error ? "true" : undefined}
          aria-describedby={describedBy()}
          disabled={props.disabled}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
        >
          <span class="so-switch__thumb" />
        </button>
        <Show when={props.label || content()}>
          <span class="so-switch__label">{content() ?? props.label}</span>
        </Show>
      </label>
      <Show when={props.error}>
        <p class="so-switch__error" id={errorId} role="alert">
          {props.error}
        </p>
      </Show>
      <Show when={!props.error && props.hint}>
        <p class="so-switch__hint" id={hintId}>
          {props.hint}
        </p>
      </Show>
    </div>
  );
}
