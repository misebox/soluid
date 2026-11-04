import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Align, CommonProps, Gap, Justify } from "./core/types";
import { cls } from "./core/utils";

export interface HStackProps extends CommonProps {
  gap?: Gap | undefined;
  align?: Align | undefined;
  justify?: Justify | undefined;
  wrap?: boolean | undefined;
  children: JSX.Element;
}

export function HStack(props: HStackProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "gap", "align", "justify", "wrap", "children");

  return (
    <div
      class={cls(
        "so-hstack",
        props.gap !== undefined && `so-hstack--gap-${props.gap}`,
        props.align && `so-hstack--align-${props.align}`,
        props.justify && `so-hstack--justify-${props.justify}`,
        props.wrap && "so-hstack--wrap",
        props.class,
      )}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </div>
  );
}
