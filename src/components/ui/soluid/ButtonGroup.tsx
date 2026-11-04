import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, Orientation } from "./core/types";
import { cls } from "./core/utils";

export interface ButtonGroupProps extends CommonProps {
  orientation?: Orientation | undefined;
  /** Join adjacent buttons into one visual unit (default: true) */
  attached?: boolean | undefined;
  /** Accessible label describing what the group of actions is for */
  label?: string | undefined;
  children: JSX.Element;
}

export function ButtonGroup(props: ButtonGroupProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "orientation", "attached", "label", "children");

  return (
    <div
      class={cls(
        "so-button-group",
        `so-button-group--${props.orientation ?? "horizontal"}`,
        props.attached !== false && "so-button-group--attached",
        props.class,
      )}
      role="group"
      aria-label={props.label}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </div>
  );
}
