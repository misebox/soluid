import { For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, FeedbackVariant, SmallSize } from "./core/types";
import { cls } from "./core/utils";

/** Native div attributes minus the progressbar semantics this component owns. */
type ProgressAttributes = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "role" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax"
>;

export interface ProgressSegment {
  value: number;
  variant?: FeedbackVariant | undefined;
}

export interface ProgressProps extends CommonProps {
  value?: number | undefined;
  variant?: FeedbackVariant | undefined;
  /**
   * Multi-segment mode. When provided, segments render side-by-side and
   * `value` / `variant` are ignored. Each segment's `value` is a percentage
   * 0-100; the sum may be less than 100 (the remainder shows the empty track).
   */
  segments?: ProgressSegment[] | undefined;
  size?: SmallSize | undefined;
  /** Required: role="progressbar" is meaningless to a screen reader without a name. */
  "aria-label": string;
}

function clamp(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(100, n));
}

export function Progress(props: ProgressProps & ProgressAttributes) {
  const others = omit(props, "class", "density", "value", "variant", "segments", "size", "aria-label");

  const isSegmented = () => Array.isArray(props.segments) && props.segments.length > 0;

  const singleValue = () => clamp(props.value ?? 0);

  const segmentTotal = () => {
    const segs = props.segments;
    if (!segs) return 0;
    let total = 0;
    for (const s of segs) total += clamp(s.value);
    return clamp(total);
  };

  return (
    <div
      class={cls(
        "so-progress",
        `so-progress--${props.size ?? "md"}`,
        isSegmented() ? "so-progress--multi" : `so-progress--${props.variant ?? "info"}`,
        props.class,
      )}
      role="progressbar"
      aria-valuenow={isSegmented() ? segmentTotal() : singleValue()}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={props["aria-label"]}
      data-density={props.density}
      {...others}
    >
      <Show when={isSegmented()} fallback={<div class="so-progress__bar" style={{ width: `${singleValue()}%` }} />}>
        <For each={props.segments}>
          {(seg) => (
            <div
              class={cls("so-progress__bar", `so-progress__bar--${seg.variant ?? "info"}`)}
              style={{ "flex-basis": `${clamp(seg.value)}%` }}
            />
          )}
        </For>
      </Show>
    </div>
  );
}
