import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Dynamic } from "@solidjs/web";
import type { CommonProps, TextAlign } from "./core/types";
import { cls } from "./core/utils";

export type TextElement = "p" | "span" | "div" | "small" | "label";
export type TextSize = "xs" | "sm" | "md" | "lg";
export type TextWeight = "normal" | "medium" | "semibold" | "bold";
export type TextTone = "default" | "muted" | "primary" | "danger" | "success" | "warning" | "info";

export interface TextProps extends CommonProps {
  /** Element to render (default: "p") */
  as?: TextElement | undefined;
  size?: TextSize | undefined;
  weight?: TextWeight | undefined;
  /** Colour role (default: "default") */
  tone?: TextTone | undefined;
  align?: TextAlign | undefined;
  /** Clamp to a single line with an ellipsis */
  truncate?: boolean | undefined;
  children: JSX.Element;
}

export function Text(props: TextProps & JSX.HTMLAttributes<HTMLElement>) {
  const others = omit(props, "class", "density", "as", "size", "weight", "tone", "align", "truncate", "children");

  return (
    <Dynamic
      component={props.as ?? "p"}
      class={cls(
        "so-text",
        `so-text--${props.size ?? "md"}`,
        `so-text--weight-${props.weight ?? "normal"}`,
        `so-text--tone-${props.tone ?? "default"}`,
        props.align && `so-text--align-${props.align}`,
        props.truncate && "so-text--truncate",
        props.class,
      )}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </Dynamic>
  );
}
