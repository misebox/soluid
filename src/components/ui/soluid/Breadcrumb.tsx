import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export interface BreadcrumbProps extends CommonProps {
  /** Accessible label for the navigation landmark (default: "Breadcrumb") */
  label?: string | undefined;
  children: JSX.Element;
}

export interface BreadcrumbItemProps {
  href?: string | undefined;
  current?: boolean | undefined;
  class?: string | undefined;
  children: JSX.Element;
}

export function Breadcrumb(props: BreadcrumbProps & Omit<JSX.HTMLAttributes<HTMLElement>, "aria-label">) {
  const others = omit(props, "class", "density", "label", "children");

  return (
    <nav
      class={cls("so-breadcrumb", props.class)}
      aria-label={props.label ?? "Breadcrumb"}
      data-density={props.density}
      {...others}
    >
      <ol class="so-breadcrumb__list">{props.children}</ol>
    </nav>
  );
}

export function BreadcrumbItem(props: BreadcrumbItemProps & Omit<JSX.LiHTMLAttributes<HTMLLIElement>, "aria-current">) {
  const others = omit(props, "href", "current", "class", "children");

  return (
    <li
      class={cls("so-breadcrumb__item", props.current && "so-breadcrumb__item--current", props.class)}
      {...(props.current ? { "aria-current": "page" } : {})}
      {...others}
    >
      <Show when={props.href && !props.current} fallback={<span>{props.children}</span>}>
        <a href={props.href}>{props.children}</a>
      </Show>
    </li>
  );
}
