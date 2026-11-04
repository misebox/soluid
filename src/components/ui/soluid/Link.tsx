import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";
import { VisuallyHidden } from "./VisuallyHidden";

export type LinkUnderline = "always" | "hover" | "none";
export type LinkTone = "primary" | "neutral" | "danger";

export interface LinkProps extends CommonProps {
  href?: string | undefined;
  /** Open in a new tab, with the matching rel and an announced hint */
  external?: boolean | undefined;
  /** Text appended for screen readers on external links */
  externalLabel?: string | undefined;
  underline?: LinkUnderline | undefined;
  tone?: LinkTone | undefined;
  children: JSX.Element;
}

export function Link(props: LinkProps & JSX.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const others = omit(props, "class", "density", "external", "externalLabel", "rel", "underline", "tone", "children");

  return (
    <a
      // noreferrer alongside noopener keeps the referrer off cross-origin tabs.
      target={props.external ? "_blank" : undefined}
      rel={props.external ? cls("noopener noreferrer", props.rel) : props.rel}
      class={cls(
        "so-link",
        `so-link--${props.tone ?? "primary"}`,
        `so-link--underline-${props.underline ?? "hover"}`,
        props.class,
      )}
      data-density={props.density}
      {...others}
    >
      {props.children}
      <Show when={props.external}>
        <svg
          class="so-link__external-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M9 4h11v11M20 4 10 14M16 16v4H4V8h4" />
        </svg>
        <VisuallyHidden>{props.externalLabel ?? "(opens in a new tab)"}</VisuallyHidden>
      </Show>
    </a>
  );
}
