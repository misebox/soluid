import { Show, splitProps } from "solid-js";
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
  const [local, others] = splitProps(props, ["class", "density", "variant", "children", "onDismiss", "dismissLabel"]);

  return (
    <div
      class={cls("so-alert", `so-alert--${local.variant ?? "info"}`, local.class)}
      role="alert"
      data-density={local.density}
      {...others}
    >
      <div class="so-alert__content">{local.children}</div>
      <Show when={local.onDismiss}>
        <button
          type="button"
          class="so-alert__dismiss"
          onClick={() => local.onDismiss?.()}
          aria-label={local.dismissLabel ?? "Dismiss"}
        >
          &times;
        </button>
      </Show>
    </div>
  );
}
