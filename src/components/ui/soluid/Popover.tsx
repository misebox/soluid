import type { Placement } from "@floating-ui/dom";
import { createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { getFocusableElements, takeEscape } from "./core/createFocusTrap";
import { createPopup } from "./core/createPopup";
import type { ButtonVariant, CommonProps, Size } from "./core/types";
import { buttonLook, cls } from "./core/utils";

export interface PopoverProps extends CommonProps {
  open: boolean;
  /** Accessible label for the panel */
  label?: string | undefined;
  onOpenChange: (open: boolean) => void;
  placement?: Placement | undefined;
  /** Accessible name for the trigger button, needed when the trigger shows only an icon. */
  triggerLabel?: string | undefined;
  /** Gives the trigger the look of a `Button` of this variant. Without it or `triggerSize` the trigger is unstyled. */
  triggerVariant?: ButtonVariant | undefined;
  /** Gives the trigger the look of a `Button` of this size. */
  triggerSize?: Size | undefined;
  children: JSX.Element;
  content: JSX.Element;
}

export function Popover(props: PopoverProps & JSX.HTMLAttributes<HTMLSpanElement>) {
  const others = omit(
    props,
    "class",
    "density",
    "open",
    "onOpenChange",
    "label",
    "placement",
    "triggerLabel",
    "triggerVariant",
    "triggerSize",
    "content",
    "children",
  );

  const panelId = `so-popover-${createUniqueId()}`;

  let triggerRef: HTMLButtonElement | undefined;
  const [panelRef, setPanelRef] = createPopup<HTMLDivElement>({
    id: panelId,
    open: () => props.open,
    anchor: () => triggerRef,
    placement: () => props.placement,
    onPlaced: focusPanel,
    onPressOutside: () => props.onOpenChange(false),
    onKeyDown: handleKeyDown,
  });

  // The panel lives at the end of the document, outside the Tab order, so
  // focus is moved in by hand: the first control, else the panel itself.
  function focusPanel(panel: HTMLElement): void {
    (getFocusableElements(panel)[0] ?? panel).focus();
  }

  function close(): void {
    props.onOpenChange(false);
    triggerRef?.focus();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      if (takeEscape(panelId, e)) close();
      return;
    }
    if (e.key !== "Tab") return;

    const panel = panelRef();
    const active = document.activeElement;
    if (!panel || !(active instanceof HTMLElement)) return;

    if (active === triggerRef && !e.shiftKey) {
      e.preventDefault();
      focusPanel(panel);
      return;
    }
    if (!panel.contains(active)) return;

    const items = getFocusableElements(panel);
    const atEdge = e.shiftKey ? active === items[0] : active === items[items.length - 1];
    if (!atEdge && items.length > 0) return;
    // Leaving the panel: close it and carry on from the trigger. Backwards
    // that means landing on the trigger itself; forwards the browser moves on
    // from the trigger once it has focus.
    if (e.shiftKey) e.preventDefault();
    close();
  }

  function handleTriggerClick() {
    props.onOpenChange(!props.open);
  }

  return (
    <span class={cls("so-popover-anchor", props.class)} data-density={props.density} {...others}>
      <button
        ref={triggerRef}
        type="button"
        class={cls("so-popover-trigger", buttonLook(props.triggerVariant, props.triggerSize))}
        aria-label={props.triggerLabel}
        aria-expanded={props.open ? "true" : "false"}
        aria-haspopup="dialog"
        aria-controls={props.open ? panelId : undefined}
        onClick={handleTriggerClick}
      >
        {props.children}
      </button>
      <Show when={props.open}>
        <Portal>
          <div
            ref={setPanelRef}
            id={panelId}
            class="so-popover"
            role="dialog"
            aria-label={props.label}
            tabindex={-1}
            data-density={props.density}
          >
            {props.content}
          </div>
        </Portal>
      </Show>
    </span>
  );
}
