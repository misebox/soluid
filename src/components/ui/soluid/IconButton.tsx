import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ButtonVariant, VariantProps } from "./core/types";
import { cls } from "./core/utils";

export interface IconButtonProps extends VariantProps<ButtonVariant> {
  icon: JSX.Element;
  "aria-label": string;
}

export function IconButton(props: IconButtonProps & JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const others = omit(props, "class", "density", "variant", "size", "disabled", "icon");

  return (
    <button
      // Default to "button" so an IconButton inside a <form> does not submit it.
      type="button"
      class={cls(
        "so-icon-button",
        `so-icon-button--${props.variant ?? "neutral"}`,
        `so-icon-button--${props.size ?? "md"}`,
        props.class,
      )}
      disabled={props.disabled}
      data-density={props.density}
      {...others}
    >
      {props.icon}
    </button>
  );
}
