import { children, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, Size } from "./core/types";
import { cls } from "./core/utils";

export interface AvatarGroupProps extends CommonProps {
  /** Avatars to show before collapsing the rest into a +N chip */
  max?: number | undefined;
  /** Size of the overflow chip; match the Avatar size you pass in */
  size?: Size | undefined;
  /** Accessible label for the overflow chip, given the hidden count */
  overflowLabel?: ((count: number) => string) | undefined;
  children: JSX.Element;
}

export function AvatarGroup(props: AvatarGroupProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "max", "size", "overflowLabel", "children");

  const avatars = children(() => props.children);

  // No `??`: the absence of a limit is not a default value to document.
  const limit = () => {
    const requested = props.max;
    return requested !== undefined && Number.isFinite(requested)
      ? Math.max(0, Math.trunc(requested))
      : Number.POSITIVE_INFINITY;
  };
  const visible = () => avatars.toArray().slice(0, limit());
  const hidden = () => Math.max(0, avatars.toArray().length - limit());

  return (
    <div class={cls("so-avatar-group", props.class)} data-density={props.density} {...others}>
      {visible()}
      <Show when={hidden() > 0}>
        <span
          class={cls("so-avatar", `so-avatar--${props.size ?? "md"}`, "so-avatar-group__overflow")}
          role="img"
          aria-label={props.overflowLabel?.(hidden()) ?? `${hidden()} more`}
        >
          +{hidden()}
        </span>
      </Show>
    </div>
  );
}
