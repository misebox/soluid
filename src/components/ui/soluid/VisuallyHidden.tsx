import { splitProps } from "solid-js";
import type { JSX } from "@solidjs/web";

export interface VisuallyHiddenProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, "class"> {
  children: JSX.Element;
}

export function VisuallyHidden(props: VisuallyHiddenProps) {
  const [local, others] = splitProps(props, ["children"]);

  return (
    <span class="so-visually-hidden" {...others}>
      {local.children}
    </span>
  );
}
