import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";
import type { Placement } from "@floating-ui/dom";
import { createEffect, createSignal, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { claimEscape, isInsideNewerLayer, takeEscape } from "./core/createFocusTrap";
import type { ButtonVariant, CommonProps, Size } from "./core/types";
import { buttonLook, cls } from "./core/utils";

export interface MenuProps extends CommonProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placement?: Placement | undefined;
  trigger: JSX.Element;
  /** Accessible name for the trigger button, needed when the trigger shows only an icon. */
  triggerLabel?: string | undefined;
  /** Gives the trigger the look of a `Button` of this variant. Without it or `triggerSize` the trigger is unstyled. */
  triggerVariant?: ButtonVariant | undefined;
  /** Gives the trigger the look of a `Button` of this size. */
  triggerSize?: Size | undefined;
  children: JSX.Element;
}

export interface MenuItemProps {
  class?: string | undefined;
  disabled?: boolean | undefined;
  onSelect?: (() => void) | undefined;
  children: JSX.Element;
}

export interface MenuSeparatorProps {
  class?: string | undefined;
}

// onSelect is omitted because MenuItemProps redefines it without the event;
// the rest are the item's own menuitem semantics.
type MenuItemAttributes = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "role" | "tabindex" | "aria-disabled" | "onClick" | "onKeyDown" | "onSelect"
>;

const ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';

export function Menu(props: MenuProps & JSX.HTMLAttributes<HTMLSpanElement>) {
  const others = omit(
    props,
    "class",
    "density",
    "open",
    "onOpenChange",
    "placement",
    "trigger",
    "triggerLabel",
    "triggerVariant",
    "triggerSize",
    "children",
  );

  const menuId = `so-menu-${createUniqueId()}`;

  let triggerRef: HTMLButtonElement | undefined;
  // Set from a ref callback, which runs while the component is rendering.
  const [panelRef, setPanelRef] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });

  function updatePosition(panel: HTMLDivElement) {
    if (!triggerRef) return;

    computePosition(triggerRef, panel, {
      placement: props.placement ?? "bottom-start",
      middleware: [offset(4), flip(), shift({ padding: 8 })],
    }).then(({ x, y }) => {
      panel.style.left = `${x}px`;
      panel.style.top = `${y}px`;
      // Until this runs the panel sits at the document origin, hidden by the CSS.
      panel.dataset.soPlaced = "";
    });
  }

  // Keep the panel anchored for as long as it is open. A one-shot
  // computePosition would drift on scroll, resize or layout changes.
  createEffect(
    () => (props.open ? panelRef() : undefined),
    (panel) => {
      if (!triggerRef || !panel) return;
      requestAnimationFrame(focusFirstItem);
      const stop = autoUpdate(triggerRef, panel, () => updatePosition(panel));
      // The panel is already out of the document when this cleans up, so
      // whether focus was inside is tracked while it is still there.
      let focusInside = panel.contains(document.activeElement);
      const handleFocusIn = () => (focusInside = true);
      const handleFocusOut = (e: FocusEvent) => {
        if (e.relatedTarget instanceof Node) focusInside = panel.contains(e.relatedTarget);
      };
      panel.addEventListener("focusin", handleFocusIn);
      panel.addEventListener("focusout", handleFocusOut);
      return () => {
        stop();
        panel.removeEventListener("focusin", handleFocusIn);
        panel.removeEventListener("focusout", handleFocusOut);
        // Closed while focus was inside (an item was picked): hand focus
        // back to the trigger instead of dropping it on <body>.
        const active = document.activeElement;
        if (focusInside && (active === document.body || panel.contains(active))) triggerRef?.focus();
      };
    },
  );

  function focusFirstItem() {
    const panel = panelRef();
    if (!panel) return;
    const first = panel.querySelector<HTMLElement>(ITEM_SELECTOR);
    first?.focus();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      if (!takeEscape(menuId, e)) return;
      props.onOpenChange(false);
      triggerRef?.focus();
      return;
    }

    const panel = panelRef();
    if (!panel) return;

    // Tab leaves the menu: close it and let the key carry on from the trigger.
    // Only when the keyboard is in the menu; the listener is on the document.
    if (e.key === "Tab") {
      if (!panel.contains(document.activeElement)) return;
      props.onOpenChange(false);
      triggerRef?.focus();
      return;
    }

    const items = Array.from(panel.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
    if (items.length === 0) return;

    const active = document.activeElement as HTMLElement;
    const idx = items.indexOf(active);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = idx < items.length - 1 ? idx + 1 : 0;
      items[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = idx > 0 ? idx - 1 : items.length - 1;
      items[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items.at(-1)?.focus();
    }
  }

  function handleClickOutside(e: MouseEvent) {
    const panel = panelRef();
    const target = e.target as Node;
    if (triggerRef?.contains(target)) return;
    if (panel?.contains(target)) return;
    if (isInsideNewerLayer(menuId, e)) return;
    props.onOpenChange(false);
  }

  // Registering and unregistering inside the same effect ties the listeners to
  // the open state and disposes them with the component.
  createEffect(
    () => ({ open: props.open, panel: panelRef() }),
    ({ open, panel }) => {
      if (!open) return;
      document.addEventListener("pointerdown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      const releaseEscape = claimEscape(menuId, panel, triggerRef);
      return () => {
        releaseEscape();
        document.removeEventListener("pointerdown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    },
  );

  function handleTriggerClick() {
    props.onOpenChange(!props.open);
  }

  return (
    <span class={cls("so-menu-anchor", props.class)} data-density={props.density} {...others}>
      <button
        ref={triggerRef}
        type="button"
        class={cls("so-menu-trigger", buttonLook(props.triggerVariant, props.triggerSize))}
        aria-label={props.triggerLabel}
        aria-haspopup="menu"
        aria-expanded={props.open ? "true" : "false"}
        aria-controls={props.open ? menuId : undefined}
        onClick={handleTriggerClick}
      >
        {props.trigger}
      </button>
      <Show when={props.open}>
        <Portal>
          <div ref={setPanelRef} id={menuId} class="so-menu" role="menu" data-density={props.density}>
            {props.children}
          </div>
        </Portal>
      </Show>
    </span>
  );
}

export function MenuItem(props: MenuItemProps & MenuItemAttributes) {
  const others = omit(props, "class", "disabled", "onSelect", "children");

  function handleClick() {
    if (!props.disabled) {
      props.onSelect?.();
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if ((e.key === "Enter" || e.key === " ") && !props.disabled) {
      e.preventDefault();
      props.onSelect?.();
    }
  }

  return (
    <div
      class={cls("so-menu-item", props.disabled && "so-menu-item--disabled", props.class)}
      role="menuitem"
      tabindex={props.disabled ? -1 : 0}
      aria-disabled={props.disabled ? "true" : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...others}
    >
      {props.children}
    </div>
  );
}

export function MenuSeparator(props: MenuSeparatorProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "role">) {
  const others = omit(props, "class");

  return <div class={cls("so-menu-separator", props.class)} role="separator" {...others} />;
}
