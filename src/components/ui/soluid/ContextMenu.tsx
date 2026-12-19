import type { VirtualElement } from "@floating-ui/dom";
import { createSignal, createUniqueId, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { takeEscape } from "./core/createFocusTrap";
import { createPopup } from "./core/createPopup";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

const ITEM_SELECTOR = '[role="menuitem"]:not([aria-disabled="true"])';

export interface ContextMenuProps extends CommonProps {
  /** Menu body — compose from MenuItem and MenuSeparator */
  content: JSX.Element;
  /** Accessible label for the menu */
  label?: string | undefined;
  /** Region that responds to a right-click */
  children: JSX.Element;
}

/** Anchors the menu to the pointer position rather than to an element. */
function pointAnchor(x: number, y: number): VirtualElement {
  return {
    getBoundingClientRect: () => ({ x, y, top: y, left: x, right: x, bottom: y, width: 0, height: 0 }),
  };
}

// onContextMenu is omitted because opening the menu is the component's own.
export function ContextMenu(props: ContextMenuProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "onContextMenu">) {
  const others = omit(props, "class", "density", "content", "label", "children");

  const menuId = `so-context-menu-${createUniqueId()}`;

  const [open, setOpen] = createSignal(false);
  const [anchor, setAnchor] = createSignal<VirtualElement | undefined>(undefined);
  let region: HTMLDivElement | undefined;
  const [panelRef, setPanelRef] = createPopup<HTMLDivElement>({
    id: menuId,
    open,
    anchor: () => region,
    reference: anchor,
    onPlaced: (panel) => panel.querySelector<HTMLElement>(ITEM_SELECTOR)?.focus(),
    onPressOutside: () => setOpen(false),
    onKeyDown: handleKeyDown,
  });

  function handleContextMenu(e: MouseEvent): void {
    e.preventDefault();
    setAnchor(pointAnchor(e.clientX, e.clientY));
    setOpen(true);
  }

  function close(): void {
    // Reclaim focus only if it is still ours; a pick may have opened a dialog.
    const active = document.activeElement;
    const focusWithin = !!panelRef()?.contains(active) || active === document.body;
    setOpen(false);
    if (focusWithin) region?.focus();
  }

  function handleKeyDown(e: KeyboardEvent): void {
    const panel = panelRef();
    if (!panel) return;

    if (e.key === "Escape") {
      if (!takeEscape(menuId, e)) return;
      close();
      return;
    }

    // Only when the keyboard is in the menu; the listener is on the document.
    if (e.key === "Tab") {
      if (panel.contains(document.activeElement)) close();
      return;
    }

    const items = Array.from(panel.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
    if (items.length === 0) return;
    // e.target, not activeElement: MenuItem's onSelect has run and may have moved focus.
    const index = items.indexOf(e.target as HTMLElement);

    // MenuItem has already run onSelect for this key; the menu goes away after it.
    if ((e.key === "Enter" || e.key === " ") && index !== -1) {
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[index < items.length - 1 ? index + 1 : 0]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[index > 0 ? index - 1 : items.length - 1]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items.at(-1)?.focus();
    }
  }

  return (
    <div
      ref={region}
      class={cls("so-context-menu-region", props.class)}
      // Focusable so keyboard users can reach the same actions via the
      // context-menu key, which browsers dispatch as a contextmenu event.
      tabindex={0}
      aria-haspopup="menu"
      // No aria-expanded: it needs a role that supports it, and this region has
      // none. Opening moves focus into the menu, which announces it instead.
      aria-controls={open() ? menuId : undefined}
      data-density={props.density}
      onContextMenu={handleContextMenu}
      {...others}
    >
      {props.children}
      <Show when={open()}>
        <Portal>
          <div
            ref={setPanelRef}
            id={menuId}
            class="so-context-menu"
            role="menu"
            aria-label={props.label}
            tabindex={-1}
            data-density={props.density}
            // A pick closes the menu; MenuItem has run onSelect by the time this bubbles up.
            onClick={(e) => e.target instanceof Element && e.target.closest(ITEM_SELECTOR) && close()}
          >
            {props.content}
          </div>
        </Portal>
      </Show>
    </div>
  );
}
