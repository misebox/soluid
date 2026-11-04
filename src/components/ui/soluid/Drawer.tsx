import { createContext, createUniqueId, omit, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { createOverlay } from "./core/createOverlay";
import type { CommonProps, Size } from "./core/types";
import { cls } from "./core/utils";

const DrawerContext = createContext<string | null>(null);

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
  const others = omit(props, "class", "density", "open", "onClose", "side", "size", "children");

  const titleId = `so-drawer-title-${createUniqueId()}`;

  const overlay = createOverlay({
    isOpen: () => props.open,
    onClose: () => props.onClose(),
  });

  return (
    <Show when={overlay.mounted()}>
      <Portal>
        <DrawerContext value={titleId}>
          <div
            class={cls("so-drawer-backdrop", overlay.closing() && "so-drawer-backdrop--closing")}
            onMouseDown={overlay.handleBackdropMouseDown}
            onClick={overlay.handleBackdropClick}
            onAnimationEnd={overlay.handleAnimationEnd}
          >
            <div
              ref={overlay.setContainerRef}
              class={cls(
                "so-drawer",
                `so-drawer--${props.side ?? "right"}`,
                `so-drawer--${props.size ?? "md"}`,
                overlay.closing() && "so-drawer--closing",
                props.class,
              )}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              data-density={props.density}
              {...others}
            >
              {props.children}
            </div>
          </div>
        </DrawerContext>
      </Portal>
    </Show>
  );
}

export function DrawerHeader(props: DrawerHeaderProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "id">) {
  const others = omit(props, "class", "children");
  const titleId = useContext(DrawerContext);

  return (
    <div id={titleId ?? undefined} class={cls("so-drawer__header", props.class)} {...others}>
      {props.children}
    </div>
  );
}

export function DrawerBody(props: DrawerBodyProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "children");

  return (
    <div class={cls("so-drawer__body", props.class)} {...others}>
      {props.children}
    </div>
  );
}

export function DrawerFooter(props: DrawerFooterProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "children");

  return (
    <div class={cls("so-drawer__footer", props.class)} {...others}>
      {props.children}
    </div>
  );
}
