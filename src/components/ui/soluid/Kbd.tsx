import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, SmallSize } from "./core/types";
import { cls } from "./core/utils";

export interface KbdProps extends CommonProps {
  size?: SmallSize | undefined;
  children: JSX.Element;
}

export function Kbd(props: KbdProps & JSX.HTMLAttributes<HTMLElement>) {
  const others = omit(props, "class", "density", "size", "children");

  return (
    <kbd class={cls("so-kbd", `so-kbd--${props.size ?? "md"}`, props.class)} data-density={props.density} {...others}>
      {props.children}
    </kbd>
  );
}
