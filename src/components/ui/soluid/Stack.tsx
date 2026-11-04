import { splitProps } from "solid-js";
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
  const [local, others] = splitProps(props, ["class", "density", "gap", "align", "justify", "children"]);

  return (
    <div
      class={cls(
        "so-stack",
        local.gap !== undefined && `so-stack--gap-${local.gap}`,
        local.align && `so-stack--align-${local.align}`,
        local.justify && `so-stack--justify-${local.justify}`,
        local.class,
      )}
      data-density={local.density}
      {...others}
    >
      {local.children}
    </div>
  );
}
