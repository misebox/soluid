import { createEffect, createSignal, createUniqueId, omit, onSettled } from "solid-js";
import type { Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Dynamic } from "@solidjs/web";
import { createOverlay } from "./core/createOverlay";
import type { CommonProps } from "./core/types";
import { cls, mergeStyle } from "./core/utils";

/** Has to match the media queries in AppShell.css. */
const PHONE_QUERY = "(max-width: 768px)";

export interface AppShellProps extends CommonProps {
  /** Content of the top bar, after the button that opens and closes the sidebar. */
  header?: JSX.Element;
  sidebar: JSX.Element;
  children: JSX.Element;
  /** Whether the sidebar is shown beside the page. Without it the shell keeps its own state, starting open. */
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Whether the sidebar is open over the page on a phone. Without it the shell keeps its own state, starting closed. */
  phoneOpen?: boolean | undefined;
  onPhoneOpenChange?: ((open: boolean) => void) | undefined;
  /** Any CSS length (default: `240px`). On a phone it stops at 80vw. */
  sidebarWidth?: string | undefined;
  /** `div` when the page already has a `main` around the shell (default: `main`) */
  mainAs?: "main" | "div" | undefined;
  /** Accessible label for the sidebar navigation (default: "Main") */
  sidebarLabel?: string | undefined;
  /** Text of the link that moves focus past the sidebar (default: "Skip to content") */
  skipLabel?: string | undefined;
  /** Accessible label for the button in the top bar (default: "Sidebar") */
  toggleLabel?: string | undefined;
  /** Accessible label for the close button shown on a phone (default: "Close sidebar") */
  closeLabel?: string | undefined;
}

/** The caller's state when it passes one, else one kept here; see createValue. */
function createOpen(
  value: Accessor<boolean | undefined>,
  initial: boolean,
  onChange: (open: boolean) => void,
): [Accessor<boolean>, (open: boolean) => void] {
  const [own, setOwn] = createSignal(initial);
  createEffect(value, (passed) => {
    if (passed !== undefined) setOwn(initial);
  });
  return [
    () => value() ?? own(),
    (open) => {
      if (value() === undefined) setOwn(open);
      onChange(open);
    },
  ];
}

export function AppShell(props: AppShellProps & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(
    props,
    "class",
    "style",
    "density",
    "header",
    "sidebar",
    "children",
    "open",
    "onOpenChange",
    "phoneOpen",
    "onPhoneOpenChange",
    "sidebarWidth",
    "mainAs",
    "sidebarLabel",
    "skipLabel",
    "toggleLabel",
    "closeLabel",
  );

  const id = createUniqueId();
  const sidebarId = `so-app-shell-sidebar-${id}`;
  const mainId = `so-app-shell-main-${id}`;
  let panel: HTMLDivElement | undefined;

  const [open, setOpen] = createOpen(
    () => props.open,
    true,
    (next) => props.onOpenChange?.(next),
  );
  const [phoneOpen, setPhoneOpen] = createOpen(
    () => props.phoneOpen,
    false,
    (next) => props.onPhoneOpenChange?.(next),
  );

  // The stylesheet decides what is visible, so the first paint is right before
  // this is known. It only tells which of the two states the button acts on.
  const [phone, setPhone] = createSignal(false);
  onSettled(() => {
    const query = window.matchMedia(PHONE_QUERY);
    const update = () => {
      setPhone(query.matches);
      if (!query.matches && phoneOpen()) setPhoneOpen(false);
    };
    setPhone(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  });

  const overlay = createOverlay({
    isOpen: () => phone() && phoneOpen(),
    onClose: () => setPhoneOpen(false),
  });
  // The sidebar stays in the page while closed, so the focus trap gets it only
  // once it is visible; a hidden element cannot take focus.
  createEffect(overlay.mounted, (mounted) => {
    overlay.setContainerRef(mounted ? panel : undefined);
  });

  // Read from the overlay, not `phoneOpen`: the overlay follows it an effect
  // later, and reading both would render the attributes twice per change.
  const expanded = () => (phone() ? overlay.mounted() && !overlay.closing() : open());

  function skipToMain(e: MouseEvent): void {
    // Focus is moved here, as a hash router would take `#id` for a route.
    e.preventDefault();
    document.getElementById(mainId)?.focus();
  }

  return (
    <div
      class={cls(
        "so-app-shell",
        !open() && "so-app-shell--collapsed",
        overlay.mounted() && "so-app-shell--phone-open",
        overlay.closing() && "so-app-shell--phone-closing",
        props.class,
      )}
      style={mergeStyle(props.sidebarWidth ? { "--so-app-shell-sidebar-width": props.sidebarWidth } : {}, props.style)}
      data-density={props.density}
      {...others}
    >
      <a class="so-app-shell__skip" href={`#${mainId}`} onClick={skipToMain}>
        {props.skipLabel ?? "Skip to content"}
      </a>
      <header class="so-app-shell__header">
        <button
          type="button"
          class="so-app-shell__button"
          aria-label={props.toggleLabel ?? "Sidebar"}
          aria-expanded={expanded() ? "true" : "false"}
          aria-controls={sidebarId}
          onClick={() => (phone() ? setPhoneOpen(!phoneOpen()) : setOpen(!open()))}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M2 4h12M2 8h12M2 12h12" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </button>
        {props.header}
      </header>
      <div class="so-app-shell__body">
        <div
          class="so-app-shell__sidebar"
          onMouseDown={overlay.handleBackdropMouseDown}
          onClick={overlay.handleBackdropClick}
          onAnimationEnd={overlay.handleAnimationEnd}
        >
          <div
            ref={panel}
            id={sidebarId}
            class="so-app-shell__panel"
            role={overlay.mounted() ? "dialog" : undefined}
            aria-modal={overlay.mounted() ? "true" : undefined}
            aria-label={overlay.mounted() ? (props.sidebarLabel ?? "Main") : undefined}
          >
            <button
              type="button"
              class="so-app-shell__button so-app-shell__close"
              aria-label={props.closeLabel ?? "Close sidebar"}
              onClick={() => setPhoneOpen(false)}
            >
              <span aria-hidden="true">&times;</span>
            </button>
            <nav
              aria-label={props.sidebarLabel ?? "Main"}
              onClick={(e) => {
                // Following a link leaves the sidebar covering the page it led to.
                if (phone() && phoneOpen() && e.target instanceof Element && e.target.closest("a[href]")) {
                  setPhoneOpen(false);
                }
              }}
            >
              {props.sidebar}
            </nav>
          </div>
        </div>
        <Dynamic component={props.mainAs ?? "main"} id={mainId} class="so-app-shell__main" tabindex={-1}>
          {props.children}
        </Dynamic>
      </div>
    </div>
  );
}
