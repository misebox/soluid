import { autoUpdate, computePosition, flip, offset, shift, size } from "@floating-ui/dom";
import type { Middleware, Placement, ReferenceElement } from "@floating-ui/dom";
import { createEffect, createSignal } from "solid-js";
import type { Accessor } from "solid-js";
import { claimEscape, isInsideNewerLayer } from "./createFocusTrap";

export interface PopupOptions {
  /** The panel's id, which Escape and nested layers are told apart by. */
  id: string;
  open: () => boolean;
  /** What opened the panel. A press on it is not a press outside. */
  anchor: () => HTMLElement | undefined;
  /**
   * What the panel is placed against, when that is not the anchor, such as
   * the point a context menu was opened at. A press on the anchor then counts
   * as outside, and the panel sits right at the point.
   */
  reference?: () => ReferenceElement | undefined;
  placement?: () => Placement | undefined;
  /** For a list: as wide as the anchor and at most this tall, in pixels. */
  listHeight?: number;
  /** Runs when the panel is first placed. Before that it sits at the document origin, so focus moved in there would scroll the page. */
  onPlaced?: (panel: HTMLElement) => void;
  onPressOutside: () => void;
  /** Keys pressed anywhere while the panel is open. */
  onKeyDown?: (e: KeyboardEvent) => void;
}

/**
 * Keeps a floating panel next to what opened it while it is open, closes it
 * on a press outside, and holds its place in the Escape order. Returns the
 * panel and the ref that sets it.
 */
export function createPopup<T extends HTMLElement>(
  options: PopupOptions,
): [panel: Accessor<T | undefined>, setPanel: (panel: T) => void] {
  // Set from a ref callback, which runs while the component is rendering.
  const [panel, setPanel] = createSignal<T | undefined>(undefined, { ownedWrite: true });

  const middleware = (): Middleware[] => {
    const list: Middleware[] = options.reference ? [] : [offset(4)];
    list.push(flip(), shift({ padding: 8 }));
    const height = options.listHeight;
    if (height !== undefined) {
      list.push(
        size({
          apply({ rects, elements, availableHeight }) {
            elements.floating.style.width = `${rects.reference.width}px`;
            // A soft keyboard leaves little room; the list shrinks to what is left.
            elements.floating.style.maxHeight = `${Math.min(height, availableHeight)}px`;
          },
        }),
      );
    }
    return list;
  };

  function place(reference: ReferenceElement, floating: T): void {
    computePosition(reference, floating, {
      placement: options.placement?.() ?? "bottom-start",
      middleware: middleware(),
    }).then(({ x, y }) => {
      floating.style.left = `${x}px`;
      floating.style.top = `${y}px`;
      // Until this runs the panel sits at the document origin, hidden by the CSS.
      const first = floating.dataset.soPlaced === undefined;
      floating.dataset.soPlaced = "";
      if (first) options.onPlaced?.(floating);
    });
  }

  function handlePointerDown(e: PointerEvent): void {
    const target = e.target as Node;
    if (!options.reference && options.anchor()?.contains(target)) return;
    if (panel()?.contains(target)) return;
    if (isInsideNewerLayer(options.id, e)) return;
    options.onPressOutside();
  }

  function handleKeyDown(e: KeyboardEvent): void {
    options.onKeyDown?.(e);
  }

  // Registering and unregistering inside the same effect ties the listeners to
  // the open state and disposes them with the component.
  createEffect(
    () => ({
      open: options.open(),
      floating: panel(),
      reference: options.reference ? options.reference() : options.anchor(),
    }),
    ({ open, floating, reference }) => {
      if (!open) return;
      document.addEventListener("pointerdown", handlePointerDown);
      if (options.onKeyDown) document.addEventListener("keydown", handleKeyDown);
      const releaseEscape = claimEscape(options.id, floating, options.anchor());
      // Kept in place for as long as it is open; a one-shot computePosition
      // would drift on scroll, resize or layout changes.
      const stop =
        floating && reference ? autoUpdate(reference, floating, () => place(reference, floating)) : undefined;
      return () => {
        stop?.();
        releaseEscape();
        document.removeEventListener("pointerdown", handlePointerDown);
        document.removeEventListener("keydown", handleKeyDown);
      };
    },
  );

  return [panel, (value) => void setPanel(() => value)];
}
