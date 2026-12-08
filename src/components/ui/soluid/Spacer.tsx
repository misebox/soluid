import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import { cls } from "./core/utils";

export type SpacerProps = Omit<JSX.HTMLAttributes<HTMLDivElement>, "class"> & { class?: string | undefined };

export function Spacer(props: SpacerProps) {
  const others = omit(props, "class");

  return <div class={cls("so-spacer", props.class)} aria-hidden="true" {...others} />;
}
