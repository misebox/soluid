import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface VisuallyHiddenProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, "class"> {
  children: JSX.Element;
}

export function VisuallyHidden(props: VisuallyHiddenProps) {
  const others = omit(props, "children");

  return (
    <span class="so-visually-hidden" {...others}>
      {props.children}
    </span>
  );
}
