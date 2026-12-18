import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export type DeltaTone = "positive" | "negative" | "neutral";

export interface StatProps extends CommonProps {
  label: string;
  value: JSX.Element;
  /** Secondary text under the value */
  hint?: string | undefined;
  /** Change indicator, e.g. "+12.5%" */
  delta?: string | undefined;
  /** Colour of the change indicator (default: "neutral") */
  deltaTone?: DeltaTone | undefined;
  icon?: JSX.Element | undefined;
}

export function Stat(props: StatProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "label", "value", "hint", "delta", "deltaTone", "icon");

  return (
    <div class={cls("so-stat", props.class)} data-density={props.density} {...others}>
      <Show when={props.icon}>
        {(icon) => (
          <div class="so-stat__icon" aria-hidden="true">
            {icon()}
          </div>
        )}
      </Show>
      <div class="so-stat__body">
        <dl class="so-stat__pair">
          <dt class="so-stat__label">{props.label}</dt>
          <dd class="so-stat__value">{props.value}</dd>
        </dl>
        <Show when={props.delta}>
          {(delta) => (
            <span class={cls("so-stat__delta", `so-stat__delta--${props.deltaTone ?? "neutral"}`)}>{delta()}</span>
          )}
        </Show>
        <Show when={props.hint}>
          <p class="so-stat__hint">{props.hint}</p>
        </Show>
      </div>
    </div>
  );
}
