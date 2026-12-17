import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";
import { children, createEffect, createSignal, createUniqueId, omit, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

export interface TooltipProps extends CommonProps {
  content?: string | undefined;
  placement?: TooltipPlacement | undefined;
  children: JSX.Element;
}

// Long enough for the pointer to cross the gap onto the tip, which has to stay
// reachable (WCAG 1.4.13).
const HIDE_DELAY_MS = 100;

export function Tooltip(props: TooltipProps & JSX.HTMLAttributes<HTMLSpanElement>) {
  const others = omit(props, "content", "placement", "class", "density", "children");

  const tooltipId = `so-tooltip-${createUniqueId()}`;
  const trigger = children(() => props.children);

  // Point aria-describedby at the resolved trigger element rather than at a
  // wrapper span: only the trigger takes focus, so only it can announce the
  // description to a screen reader.
  createEffect(
    () => ({ describedBy: props.content ? tooltipId : undefined, nodes: trigger.toArray() }),
    ({ describedBy, nodes }) => {
      for (const node of nodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (describedBy) node.setAttribute("aria-describedby", describedBy);
        else node.removeAttribute("aria-describedby");
      }
    },
  );

  // The wrapper stays put whether or not there is content: swapping the trigger
  // between two parents would blur it.
  // Escape hides the tip until the pointer or focus leaves (WCAG 1.4.13).
  const [shown, setShown] = createSignal(false);
  const [dismissed, setDismissed] = createSignal(false);
  const visible = () => Boolean(props.content) && shown() && !dismissed();

  // A tip shown by hover can have the focus anywhere on the page. The key is not
  // taken from there: it may also be closing a Dialog the pointer rests in.
  createEffect(visible, (isVisible) => {
    if (!isVisible) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDismissed(true);
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  });

  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  const show = () => {
    clearTimeout(hideTimer);
    setShown(true);
  };
  const hide = () => {
    setShown(false);
    setDismissed(false);
  };
  // The tip stays up while the pointer is over the trigger or the tip, or focus is on the trigger.
  let hovered = false;
  let focused = false;
  const settle = () => {
    if (hovered || focused) {
      show();
      return;
    }
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, HIDE_DELAY_MS);
  };
  const setHovered = (value: boolean) => {
    hovered = value;
    settle();
  };
  const setFocused = (value: boolean) => {
    focused = value;
    settle();
  };
  onCleanup(() => clearTimeout(hideTimer));

  let wrapperRef: HTMLSpanElement | undefined;
  // Set from a ref callback, which runs while the component is rendering.
  const [tipRef, setTipRef] = createSignal<HTMLSpanElement | undefined>(undefined, { ownedWrite: true });

  // The tip lives at the end of the document, so no scrolling ancestor of the
  // trigger can clip it. Only a tip that is on screen is kept anchored.
  createEffect(
    () => ({ tip: tipRef(), content: props.content, shown: visible(), placement: props.placement ?? "top" }),
    ({ tip, content, shown, placement }) => {
      const anchor = wrapperRef;
      if (!tip || !anchor || !content || !shown) return;
      const stopUpdate = autoUpdate(anchor, tip, () => {
        computePosition(anchor, tip, {
          placement,
          strategy: "fixed",
          middleware: [offset(6), flip(), shift({ padding: 8 })],
        }).then(({ x, y }) => {
          if (!visible()) return;
          tip.style.left = `${x}px`;
          tip.style.top = `${y}px`;
          // Until this runs the tip sits at the document origin, hidden by the CSS.
          tip.dataset.soPlaced = "";
        });
      });
      return () => {
        stopUpdate();
        delete tip.dataset.soPlaced;
      };
    },
  );

  return (
    <span
      ref={wrapperRef}
      class={cls("so-tooltip-wrapper", props.class)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusIn={() => setFocused(true)}
      onFocusOut={() => setFocused(false)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !visible()) return;
        e.preventDefault();
        setDismissed(true);
      }}
      {...others}
    >
      {trigger()}
      <Show when={props.content}>
        <Portal>
          <span
            ref={setTipRef}
            id={tooltipId}
            class={cls("so-tooltip", visible() && "so-tooltip--shown")}
            role="tooltip"
            data-density={props.density}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            {props.content}
          </span>
        </Portal>
      </Show>
    </span>
  );
}
