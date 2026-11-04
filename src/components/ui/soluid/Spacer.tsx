import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export type SpacerProps = JSX.HTMLAttributes<HTMLDivElement>;

export function Spacer(props: SpacerProps) {
  const others = omit(props, "class");

  return <div class={["so-spacer", props.class]} aria-hidden="true" {...others} />;
}
