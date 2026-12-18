import type { JSX } from "@solidjs/web";
import type { ButtonVariant, Size } from "./types";

/** Join class names, filtering out falsy values */
export function cls(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * The classes of `Button`, for a component that draws its own button. Nothing
 * when neither is given, so the button keeps its own look.
 */
export function buttonLook(variant: ButtonVariant | undefined, size: Size | undefined): string | undefined {
  if (!variant && !size) return undefined;
  return cls("so-button", `so-button--${variant ?? "neutral"}`, `so-button--${size ?? "md"}`);
}

/**
 * Whether the user asked for reduced motion.
 *
 * The stylesheet neutralises CSS transitions and animations globally, but it
 * cannot reach motion driven from JavaScript, so scripted scrolling has to ask.
 */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Merge a component's own inline style with the caller's.
 *
 * Spreading caller props over an element that already sets `style` replaces the
 * whole declaration, silently dropping what the component needs to work. Split
 * `style` out of the spread and pass it here instead. The caller wins on
 * conflicts, so an explicit override still has the last word.
 */
export function mergeStyle(
  own: JSX.CSSProperties,
  caller: JSX.CSSProperties | string | false | undefined,
): JSX.CSSProperties | string {
  if (caller === undefined || caller === false) return own;
  if (typeof caller === "string") {
    const ownText = Object.entries(own)
      .map(([prop, value]) => `${prop}:${value}`)
      .join(";");
    return `${ownText};${caller}`;
  }
  return { ...own, ...caller };
}
