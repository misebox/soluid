import { children, createEffect, createMemo, For, onCleanup, onMount, Show, splitProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls, prefersReducedMotion } from "./core/utils";

export interface CarouselProps extends CommonProps {
  /** Index of the visible slide */
  index: number;
  onIndexChange: (index: number) => void;
  /** Wrap around at either end (default: false) */
  loop?: boolean | undefined;
  /** Hide the dot indicators */
  hideDots?: boolean | undefined;
  /** Accessible label for the carousel region */
  label?: string | undefined;
  previousLabel?: string | undefined;
  nextLabel?: string | undefined;
  /** Accessible label for a slide and its dot, given the 1-based position */
  dotLabel?: ((position: number, total: number) => string) | undefined;
  children: JSX.Element;
}

// onKeyDown is omitted because the arrow keys are the component's own.
export function Carousel(props: CarouselProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "children" | "onKeyDown">) {
  const [local, others] = splitProps(props, [
    "class",
    "density",
    "index",
    "onIndexChange",
    "loop",
    "hideDots",
    "label",
    "previousLabel",
    "nextLabel",
    "dotLabel",
    "children",
  ]);

  const slides = children(() => local.children);
  const count = createMemo(() => slides.toArray().length);

  let viewport: HTMLDivElement | undefined;

  // A fractional or NaN index matches no slide, which would leave every slide
  // inert and both arrows reporting NaN.
  const index = () => (Number.isFinite(local.index) ? Math.round(local.index) : 0);

  const atStart = () => index() <= 0;
  const atEnd = () => index() >= count() - 1;

  function go(delta: number): void {
    const total = count();
    if (total === 0) return;
    const next = index() + delta;
    if (local.loop) {
      local.onIndexChange((next + total) % total);
      return;
    }
    // Clamped rather than dropped, so an index past the end can still come back.
    const clamped = Math.min(Math.max(next, 0), total - 1);
    if (clamped !== index()) local.onIndexChange(clamped);
  }

  function handleKeyDown(e: KeyboardEvent): void {
    // Arrow keys inside a text field or slider belong to that control.
    if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  }

  // The browser owns the scroll position, so a swipe reports back through
  // onIndexChange while `syncing` keeps our own programmatic scroll from
  // being mistaken for one.
  let syncing = false;
  let syncTimer: ReturnType<typeof setTimeout> | undefined;

  function scrollToIndex(index: number): void {
    if (!viewport || viewport.clientWidth === 0) return;
    syncing = true;
    viewport.scrollTo({
      left: viewport.clientWidth * index,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    // One timer per scroll, so a second move does not end the first window early.
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => (syncing = false), 400);
  }
  onCleanup(() => clearTimeout(syncTimer));

  onMount(() => {
    if (!viewport) return;
    const element = viewport;

    const observer = new ResizeObserver(() => scrollToIndex(index()));
    observer.observe(element);
    onCleanup(() => observer.disconnect());

    const onScroll = () => {
      if (syncing || element.clientWidth === 0) return;
      const nearest = Math.round(element.scrollLeft / element.clientWidth);
      if (nearest !== index()) local.onIndexChange(nearest);
    };
    element.addEventListener("scroll", onScroll, { passive: true });
    onCleanup(() => element.removeEventListener("scroll", onScroll));
  });

  // Reading index inside the effect is what makes a controlled change scroll.
  createEffect(() => scrollToIndex(index()));

  return (
    <div
      class={cls("so-carousel", local.class)}
      role="region"
      aria-roledescription="carousel"
      aria-label={local.label}
      data-density={local.density}
      onKeyDown={handleKeyDown}
      {...others}
    >
      <div class="so-carousel__viewport" ref={viewport} tabIndex={0}>
        <For each={slides.toArray()}>
          {(slide, i) => (
            <div
              class="so-carousel__slide"
              role="group"
              aria-roledescription="slide"
              // Off-screen slides are hidden from readers and, with inert, from Tab too.
              aria-hidden={i() !== index()}
              inert={i() !== index()}
              aria-label={local.dotLabel?.(i() + 1, count()) ?? `${i() + 1} / ${count()}`}
            >
              {slide}
            </div>
          )}
        </For>
      </div>

      <button
        type="button"
        class="so-carousel__nav so-carousel__nav--prev"
        aria-label={local.previousLabel ?? "Previous slide"}
        disabled={!local.loop && atStart()}
        onClick={() => go(-1)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="15 6 9 12 15 18" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        class="so-carousel__nav so-carousel__nav--next"
        aria-label={local.nextLabel ?? "Next slide"}
        disabled={!local.loop && atEnd()}
        onClick={() => go(1)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <polyline points="9 6 15 12 9 18" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <Show when={!local.hideDots}>
        <div class="so-carousel__dots">
          <For each={Array.from({ length: count() }, (_, i) => i)}>
            {(i) => (
              <button
                type="button"
                class={cls("so-carousel__dot", i === index() && "so-carousel__dot--active")}
                aria-label={local.dotLabel?.(i + 1, count()) ?? `${i + 1} / ${count()}`}
                aria-current={i === index()}
                onClick={() => local.onIndexChange(i)}
              />
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
