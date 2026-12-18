import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { ButtonVariant, VariantProps } from "./core/types";
import { cls } from "./core/utils";

export interface ButtonProps extends VariantProps<ButtonVariant> {
  iconLeft?: JSX.Element | undefined;
  iconRight?: JSX.Element | undefined;
  loading?: boolean | undefined;
  children: JSX.Element;
}

export function Button(props: ButtonProps & JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  const others = omit(
    props,
    "class",
    "density",
    "variant",
    "size",
    "disabled",
    "iconLeft",
    "iconRight",
    "loading",
    "children",
  );

  return (
    <button
      // Default to "button" so a Button inside a <form> does not submit it by
      // accident; `others` still lets callers opt into type="submit".
      type="button"
      class={cls(
        "so-button",
        `so-button--${props.variant ?? "neutral"}`,
        `so-button--${props.size ?? "md"}`,
        props.loading && "so-button--loading",
        props.class,
      )}
      disabled={props.disabled || props.loading}
      aria-busy={props.loading ? "true" : undefined}
      data-density={props.density}
      {...others}
    >
      <Show when={props.loading}>
        <span class="so-button__spinner" aria-hidden="true" />
      </Show>
      <Show when={props.iconLeft}>
        {(icon) => (
          <span class="so-button__icon" aria-hidden="true">
            {icon()}
          </span>
        )}
      </Show>
      {props.children}
      <Show when={props.iconRight}>
        {(icon) => (
          <span class="so-button__icon" aria-hidden="true">
            {icon()}
          </span>
        )}
      </Show>
    </button>
  );
}
