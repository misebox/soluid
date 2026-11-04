import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export type SkeletonVariant = "text" | "circle" | "rect";

export interface SkeletonProps extends CommonProps {
  variant?: SkeletonVariant | undefined;
  width?: string | undefined;
  height?: string | undefined;
}

// style is omitted because the sizing is set after the spread; aria-hidden
// because a placeholder is always decorative.
export function Skeleton(props: SkeletonProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "style" | "aria-hidden">) {
  const others = omit(props, "class", "density", "variant", "width", "height");

  return (
    <div
      class={cls("so-skeleton", `so-skeleton--${props.variant ?? "text"}`, props.class)}
      data-density={props.density}
      aria-hidden="true"
      {...others}
      // Set after the spread so a caller cannot drop the sizing this needs.
      style={{
        width: props.width,
        height: props.height,
      }}
    />
  );
}
