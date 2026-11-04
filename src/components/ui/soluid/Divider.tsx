import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, Orientation } from "./core/types";
import { cls } from "./core/utils";

export interface DividerProps extends CommonProps {
  orientation?: Orientation | undefined;
}

export function Divider(props: DividerProps & JSX.HTMLAttributes<HTMLHRElement>) {
  const others = omit(props, "class", "density", "orientation");

  const orientation = () => props.orientation ?? "horizontal";

  return (
    <hr
      class={cls("so-divider", `so-divider--${orientation()}`, props.class)}
      aria-orientation={orientation()}
      data-density={props.density}
      {...others}
    />
  );
}
