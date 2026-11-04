import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, Fill, SmallSize, Variant } from "./core/types";
import { cls } from "./core/utils";

export interface TagProps extends CommonProps {
  variant?: Variant | undefined;
  fill?: Fill | undefined;
  size?: SmallSize | undefined;
  onRemove?: (() => void) | undefined;
  /** Accessible label for the remove button (default: "Remove") */
  removeLabel?: string | undefined;
  children: JSX.Element;
}

export function Tag(props: TagProps & JSX.HTMLAttributes<HTMLSpanElement>) {
  const others = omit(props, "class", "density", "variant", "fill", "size", "onRemove", "removeLabel", "children");

  return (
    <span
      class={cls(
        "so-tag",
        `so-tag--${props.variant ?? "neutral"}`,
        `so-tag--${props.size ?? "md"}`,
        props.fill === "solid" && "so-tag--solid",
        props.class,
      )}
      data-density={props.density}
      {...others}
    >
      {props.children}
      <Show when={props.onRemove}>
        <button
          type="button"
          class="so-tag__remove"
          aria-label={props.removeLabel ?? "Remove"}
          // Called through, so a new callback does not recreate the button.
          onClick={() => props.onRemove?.()}
        >
          &#x2715;
        </button>
      </Show>
    </span>
  );
}
