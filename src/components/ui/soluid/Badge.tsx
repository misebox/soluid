import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, Fill, SmallSize, Variant } from "./core/types";
import { cls } from "./core/utils";

export interface BadgeProps extends CommonProps {
  variant?: Variant | undefined;
  fill?: Fill | undefined;
  size?: SmallSize | undefined;
  children: JSX.Element;
}

export function Badge(props: BadgeProps & JSX.HTMLAttributes<HTMLSpanElement>) {
  const others = omit(props, "class", "density", "variant", "fill", "size", "children");

  return (
    <span
      class={cls(
        "so-badge",
        `so-badge--${props.variant ?? "neutral"}`,
        `so-badge--${props.size ?? "md"}`,
        props.fill === "solid" && "so-badge--solid",
        props.class,
      )}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </span>
  );
}
