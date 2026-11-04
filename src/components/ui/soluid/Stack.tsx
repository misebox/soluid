import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Align, CommonProps, Gap, Justify } from "./core/types";
import { cls } from "./core/utils";

export interface StackProps extends CommonProps {
  gap?: Gap | undefined;
  align?: Align | undefined;
  justify?: Justify | undefined;
  children: JSX.Element;
}

export function Stack(props: StackProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "gap", "align", "justify", "children");

  return (
    <div
      class={cls(
        "so-stack",
        props.gap !== undefined && `so-stack--gap-${props.gap}`,
        props.align && `so-stack--align-${props.align}`,
        props.justify && `so-stack--justify-${props.justify}`,
        props.class,
      )}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </div>
  );
}
