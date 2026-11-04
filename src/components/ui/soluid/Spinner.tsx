import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, Size, Variant } from "./core/types";
import { cls } from "./core/utils";

export interface SpinnerProps extends CommonProps {
  size?: Size | undefined;
  variant?: Variant | undefined;
  /** Accessible label announced while loading (default: "Loading") */
  label?: string | undefined;
}

export function Spinner(props: SpinnerProps & Omit<JSX.HTMLAttributes<HTMLSpanElement>, "role" | "aria-label">) {
  const others = omit(props, "class", "density", "size", "variant", "label");

  return (
    <span
      class={cls(
        "so-spinner",
        `so-spinner--${props.size ?? "md"}`,
        `so-spinner--${props.variant ?? "primary"}`,
        props.class,
      )}
      role="status"
      aria-label={props.label ?? "Loading"}
      data-density={props.density}
      {...others}
    />
  );
}
