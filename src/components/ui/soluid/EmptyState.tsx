import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export interface EmptyStateProps extends CommonProps {
  title: string;
  description?: string | undefined;
  icon?: JSX.Element | undefined;
  action?: JSX.Element | undefined;
}

// title is omitted because EmptyStateProps uses it for the heading, not the tooltip.
export function EmptyState(props: EmptyStateProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "title">) {
  const others = omit(props, "class", "density", "title", "description", "icon", "action");

  return (
    <div class={cls("so-empty-state", props.class)} data-density={props.density} {...others}>
      <Show when={props.icon}>
        <div class="so-empty-state__icon">{props.icon}</div>
      </Show>
      <h3 class="so-empty-state__title">{props.title}</h3>
      <Show when={props.description}>
        <p class="so-empty-state__description">{props.description}</p>
      </Show>
      <Show when={props.action}>
        <div class="so-empty-state__action">{props.action}</div>
      </Show>
    </div>
  );
}
