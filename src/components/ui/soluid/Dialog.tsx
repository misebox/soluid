import { createContext, createSignal, createUniqueId, omit, onSettled, Show, useContext } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { createOverlay } from "./core/createOverlay";
import type { CommonProps, Size } from "./core/types";
import { cls } from "./core/utils";

interface DialogIds {
  titleId: string;
  descriptionId: string;
  /** Set by DialogHeader, so aria-labelledby only points at an element that exists. */
  setTitled: (present: boolean) => void;
  /** Set by DialogDescription, so aria-describedby only points at an element that exists. */
  setDescribed: (present: boolean) => void;
}

const DialogContext = createContext<DialogIds | null>(null);

/** Native div attributes minus the dialog semantics this component owns. */
type DialogAttributes = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "role" | "aria-modal" | "aria-labelledby" | "aria-describedby"
>;

export interface DialogProps extends CommonProps {
  open: boolean;
  onClose: () => void;
  size?: Size | undefined;
  children: JSX.Element;
}

export interface DialogHeaderProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface DialogBodyProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface DialogFooterProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface DialogDescriptionProps {
  class?: string | undefined;
  children: JSX.Element;
}

export function Dialog(props: DialogProps & DialogAttributes) {
  const others = omit(props, "class", "density", "open", "onClose", "size", "children");

  const id = createUniqueId();
  const titleId = `so-dialog-title-${id}`;
  const descriptionId = `so-dialog-description-${id}`;
  const [titled, setTitled] = createSignal(false);
  const [described, setDescribed] = createSignal(false);

  const overlay = createOverlay({
    isOpen: () => props.open,
    onClose: () => props.onClose(),
  });

  return (
    <Show when={overlay.mounted()}>
      <Portal>
        <DialogContext value={{ titleId, descriptionId, setTitled, setDescribed }}>
          <div
            class={cls("so-dialog-backdrop", overlay.closing() && "so-dialog-backdrop--closing")}
            onMouseDown={overlay.handleBackdropMouseDown}
            onClick={overlay.handleBackdropClick}
            onAnimationEnd={overlay.handleAnimationEnd}
          >
            <div
              ref={overlay.setContainerRef}
              class={cls(
                "so-dialog",
                `so-dialog--${props.size ?? "md"}`,
                overlay.closing() && "so-dialog--closing",
                props.class,
              )}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titled() ? titleId : undefined}
              aria-describedby={described() ? descriptionId : undefined}
              data-density={props.density}
              {...others}
            >
              {props.children}
            </div>
          </div>
        </DialogContext>
      </Portal>
    </Show>
  );
}

export function DialogHeader(props: DialogHeaderProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "id">) {
  const others = omit(props, "class", "children");
  const ids = useContext(DialogContext);

  onSettled(() => {
    ids?.setTitled(true);
    return () => ids?.setTitled(false);
  });

  return (
    <div id={ids?.titleId} class={cls("so-dialog__header", props.class)} {...others}>
      {props.children}
    </div>
  );
}

export function DialogBody(props: DialogBodyProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "children");

  return (
    <div class={cls("so-dialog__body", props.class)} {...others}>
      {props.children}
    </div>
  );
}

export function DialogFooter(props: DialogFooterProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(props, "class", "children");

  return (
    <div class={cls("so-dialog__footer", props.class)} {...others}>
      {props.children}
    </div>
  );
}

/**
 * A sentence naming what the dialog is for, wired to aria-describedby.
 *
 * Screen readers announce the title on open; without a description the user
 * hears the name of the dialog and nothing about what it does.
 */
export function DialogDescription(
  props: DialogDescriptionProps & Omit<JSX.HTMLAttributes<HTMLParagraphElement>, "id">,
) {
  const others = omit(props, "class", "children");
  const ids = useContext(DialogContext);

  onSettled(() => {
    ids?.setDescribed(true);
    return () => ids?.setDescribed(false);
  });

  return (
    <p id={ids?.descriptionId} class={cls("so-dialog__description", props.class)} {...others}>
      {props.children}
    </p>
  );
}
