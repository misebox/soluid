import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Align, CommonProps, Gap, GridColumns } from "./core/types";
import { cls, mergeStyle } from "./core/utils";

export interface GridProps extends CommonProps {
  /** Fixed column count. Ignored when `minItemWidth` is set. */
  columns?: GridColumns | undefined;
  /**
   * Responsive mode: fit as many columns as possible, each at least this wide
   * (any CSS length, e.g. "16rem"). Takes precedence over `columns`.
   */
  minItemWidth?: string | undefined;
  /**
   * With `minItemWidth`: "fit" (default) stretches the columns that hold an item
   * to fill the row, so a lone item spans it; "fill" keeps the empty columns, so
   * an item stays one column wide.
   */
  fit?: "fit" | "fill" | undefined;
  gap?: Gap | undefined;
  align?: Align | undefined;
  children: JSX.Element;
}

export function Grid(props: GridProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "density", "columns", "minItemWidth", "fit", "gap", "align", "children", "style");

  // min() keeps a single narrow item from overflowing its container.
  const autoColumns = () =>
    props.minItemWidth
      ? `repeat(auto-${props.fit ?? "fit"}, minmax(min(${props.minItemWidth}, 100%), 1fr))`
      : undefined;

  return (
    <div
      class={cls(
        "so-grid",
        props.minItemWidth === undefined && `so-grid--cols-${props.columns ?? 1}`,
        props.gap !== undefined && `so-grid--gap-${props.gap}`,
        props.align && `so-grid--align-${props.align}`,
        props.class,
      )}
      style={mergeStyle({ "grid-template-columns": autoColumns() }, props.style)}
      data-density={props.density}
      {...others}
    >
      {props.children}
    </div>
  );
}
