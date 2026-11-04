import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";
import type { Placement } from "@floating-ui/dom";
import { createEffect, createSignal, createUniqueId, onCleanup, Show, splitProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { claimEscape, isInsideNewerLayer, takeEscape } from "./core/createFocusTrap";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export interface MenuProps extends CommonProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placement?: Placement | undefined;
  trigger: JSX.Element;
  /** Accessible name for the trigger button, needed when the trigger shows only an icon. */
  triggerLabel?: string | undefined;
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
  "role" | "tabIndex" | "aria-disabled" | "onClick" | "onKeyDown" | "onSelect"
>;

const ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';

export function Menu(props: MenuProps & JSX.HTMLAttributes<HTMLSpanElement>) {
  const [local, others] = splitProps(props, [
    "class",
    "density",
    "open",
    "onOpenChange",
    "placement",
    "trigger",
    "triggerLabel",
    "children",
  ]);

  const menuId = `so-menu-${createUniqueId()}`;

  let triggerRef: HTMLButtonElement | undefined;
  const [panelRef, setPanelRef] = createSignal<HTMLDivElement | undefined>(undefined);

  function updatePosition() {
    const panel = panelRef();
    if (!triggerRef || !panel) return;

    computePosition(triggerRef, panel, {
      placement: local.placement ?? "bottom-start",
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
  createEffect(() => {
    const panel = panelRef();
    if (!local.open || !triggerRef || !panel) return;
    onCleanup(autoUpdate(triggerRef, panel, updatePosition));
    requestAnimationFrame(focusFirstItem);
  });

  function focusFirstItem() {
    const panel = panelRef();
    if (!panel) return;
    const first = panel.querySelector<HTMLElement>(ITEM_SELECTOR);
    first?.focus();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      if (!takeEscape(menuId, e)) return;
      local.onOpenChange(false);
      triggerRef?.focus();
      return;
    }

    const panel = panelRef();
    if (!panel) return;

    // Tab leaves the menu: close it and let the key carry on from the trigger.
    // Only when the keyboard is in the menu; the listener is on the document.
    if (e.key === "Tab") {
      if (!panel.contains(document.activeElement)) return;
      local.onOpenChange(false);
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
    local.onOpenChange(false);
  }

  // Registering and unregistering inside the same effect ties the listeners to
  // the open state and disposes them with the component.
  createEffect(() => {
    if (!local.open) return;
    document.addEventListener("pointerdown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    onCleanup(claimEscape(menuId, panelRef(), triggerRef));
    onCleanup(() => {
      document.removeEventListener("pointerdown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    });
  });

  function handleTriggerClick() {
    local.onOpenChange(!local.open);
  }

  return (
    <span class={cls("so-menu-anchor", local.class)} data-density={local.density} {...others}>
      <button
        ref={triggerRef}
        type="button"
        class="so-menu-trigger"
        aria-label={local.triggerLabel}
        aria-haspopup="menu"
        aria-expanded={local.open}
        aria-controls={local.open ? menuId : undefined}
        onClick={handleTriggerClick}
      >
        {local.trigger}
      </button>
      <Show when={local.open}>
        <Portal>
          <div
            ref={(el) => {
              setPanelRef(el);
              // Closed while focus was inside (an item was picked): hand focus
              // back to the trigger instead of dropping it on <body>.
              onCleanup(() => el.contains(document.activeElement) && triggerRef?.focus());
            }}
            id={menuId}
            class="so-menu"
            role="menu"
            data-density={local.density}
          >
            {local.children}
          </div>
        </Portal>
      </Show>
    </span>
  );
}

export function MenuItem(props: MenuItemProps & MenuItemAttributes) {
  const [local, others] = splitProps(props, ["class", "disabled", "onSelect", "children"]);

  function handleClick() {
    if (!local.disabled) {
      local.onSelect?.();
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if ((e.key === "Enter" || e.key === " ") && !local.disabled) {
      e.preventDefault();
      local.onSelect?.();
    }
  }

  return (
    <div
      class={cls("so-menu-item", local.disabled && "so-menu-item--disabled", local.class)}
      role="menuitem"
      tabIndex={local.disabled ? -1 : 0}
      aria-disabled={local.disabled || undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...others}
    >
      {local.children}
    </div>
  );
}

export function MenuSeparator(props: MenuSeparatorProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "role">) {
  const [local, others] = splitProps(props, ["class"]);

  return <div class={cls("so-menu-separator", local.class)} role="separator" {...others} />;
}
