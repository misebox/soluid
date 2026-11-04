import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export type ContainerSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ContainerProps extends CommonProps {
  /** Maximum content width (default: "lg") */
  size?: ContainerSize | undefined;
  /** Horizontal padding inside the container (default: true) */
  padded?: boolean | undefined;
  children: JSX.Element;
}

export function Container(props: ContainerProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "size", "padded", "children");

  return (
    <div
      class={cls(
        "so-container",
        `so-container--${props.size ?? "lg"}`,
        props.padded !== false && "so-container--padded",
        props.class,
      )}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </div>
  );
}
