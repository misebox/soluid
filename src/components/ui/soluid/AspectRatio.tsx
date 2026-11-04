import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls, mergeStyle } from "./core/utils";

export interface AspectRatioProps extends CommonProps {
  /** Width divided by height, e.g. 16 / 9 (default: 1) */
  ratio?: number | undefined;
  children: JSX.Element;
}

export function AspectRatio(props: AspectRatioProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "ratio", "children", "style");

  return (
    <div
      class={cls("so-aspect-ratio", props.class)}
      style={mergeStyle({ "aspect-ratio": String(props.ratio ?? 1) }, props.style)}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </div>
  );
}
