import { createContext, createUniqueId, Show, splitProps, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { createOverlay } from "./core/createOverlay";
import type { CommonProps, Size } from "./core/types";
import { cls } from "./core/utils";

const DrawerContext = createContext<string>();

export type DrawerSide = "left" | "right";

/** Native div attributes minus the dialog semantics this component owns. */
type DrawerAttributes = Omit<JSX.HTMLAttributes<HTMLDivElement>, "role" | "aria-modal" | "aria-labelledby">;

export interface DrawerProps extends CommonProps {
  open: boolean;
  onClose: () => void;
  side?: DrawerSide | undefined;
  /** `full` takes the whole viewport width, for a phone. The others stop at 80vw. */
  size?: Size | "full" | undefined;
  children: JSX.Element;
}

export interface DrawerHeaderProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface DrawerBodyProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface DrawerFooterProps {
  class?: string | undefined;
  children: JSX.Element;
}

export function Drawer(props: DrawerProps & DrawerAttributes) {
  const [local, others] = splitProps(props, ["class", "density", "open", "onClose", "side", "size", "children"]);

  const titleId = `so-drawer-title-${createUniqueId()}`;

  const overlay = createOverlay({
    isOpen: () => local.open,
    onClose: () => local.onClose(),
  });

  return (
    <Show when={overlay.mounted()}>
      <Portal>
        <DrawerContext.Provider value={titleId}>
          <div
            class={cls("so-drawer-backdrop", overlay.closing() && "so-drawer-backdrop--closing")}
            on:mousedown={overlay.handleBackdropMouseDown}
            on:click={overlay.handleBackdropClick}
            onAnimationEnd={overlay.handleAnimationEnd}
          >
            <div
              ref={overlay.setContainerRef}
              class={cls(
                "so-drawer",
                `so-drawer--${local.side ?? "right"}`,
                `so-drawer--${local.size ?? "md"}`,
                overlay.closing() && "so-drawer--closing",
                local.class,
              )}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              data-density={local.density}
              {...others}
            >
              {local.children}
            </div>
          </div>
        </DrawerContext.Provider>
      </Portal>
    </Show>
  );
}

export function DrawerHeader(props: DrawerHeaderProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "id">) {
  const [local, others] = splitProps(props, ["class", "children"]);
  const titleId = useContext(DrawerContext);

  return (
    <div id={titleId} class={cls("so-drawer__header", local.class)} {...others}>
      {local.children}
    </div>
  );
}

export function DrawerBody(props: DrawerBodyProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const [local, others] = splitProps(props, ["class", "children"]);

  return (
    <div class={cls("so-drawer__body", local.class)} {...others}>
      {local.children}
    </div>
  );
}

export function DrawerFooter(props: DrawerFooterProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const [local, others] = splitProps(props, ["class", "children"]);

  return (
    <div class={cls("so-drawer__footer", local.class)} {...others}>
      {local.children}
    </div>
  );
}
