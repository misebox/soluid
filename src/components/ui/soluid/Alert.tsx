import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, FeedbackVariant } from "./core/types";
import { cls } from "./core/utils";

export interface AlertProps extends CommonProps {
  variant?: FeedbackVariant | undefined;
  children: JSX.Element;
  onDismiss?: (() => void) | undefined;
  /** Accessible label for the dismiss button (default: "Dismiss") */
  dismissLabel?: string | undefined;
}

export function Alert(props: AlertProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "role">) {
  const others = omit(props, "class", "density", "variant", "children", "onDismiss", "dismissLabel");

  return (
    <div
      class={cls("so-alert", `so-alert--${props.variant ?? "info"}`, props.class)}
      role="alert"
      data-density={props.density}
      {...others}
    >
      <div class="so-alert__content">{props.children}</div>
      <Show when={props.onDismiss}>
        <button
          type="button"
          class="so-alert__dismiss"
          onClick={() => props.onDismiss?.()}
          aria-label={props.dismissLabel ?? "Dismiss"}
        >
          &times;
        </button>
      </Show>
    </div>
  );
}
