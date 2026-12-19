import { createEffect, createSignal, omit, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createValue } from "./core/createValue";
import type { CommonProps } from "./core/types";
import { cls, prefersReducedMotion } from "./core/utils";

/** How far from the end, in px, still counts as reading the newest message. */
const END_MARGIN = 16;

// --- ChatMessages ---

export interface ChatMessagesProps extends CommonProps {
  /** Accessible label for the message list (default: "Messages") */
  label?: string | undefined;
  /** Accessible label for the button that returns to the newest message (default: "Jump to latest") */
  jumpLabel?: string | undefined;
  children: JSX.Element;
}

/**
 * A scrolling list that stays at the newest message while the reader is there,
 * and holds still once they scroll up, until they send one. Its height comes
 * from the caller.
 */
export function ChatMessages(props: ChatMessagesProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "children">) {
  const others = omit(props, "class", "density", "label", "jumpLabel", "children");

  const [following, setFollowing] = createSignal(true);
  let viewport: HTMLDivElement | undefined;
  let list: HTMLDivElement | undefined;
  let lastTop = 0;

  function toEnd(behavior: ScrollBehavior): void {
    // Optional, because jsdom has no scrollTo and a caller's tests run there.
    viewport?.scrollTo?.({ top: viewport.scrollHeight, behavior });
  }

  function handleScroll(): void {
    if (!viewport) return;
    const { scrollTop, scrollHeight, clientHeight } = viewport;
    const atEnd = scrollHeight - scrollTop - clientHeight <= END_MARGIN;
    // Text can arrive between our own scroll and its event, which then reports
    // a distance nobody scrolled. Only moving up is the reader leaving.
    if (atEnd) setFollowing(true);
    else if (scrollTop < lastTop) setFollowing(false);
    lastTop = scrollTop;
  }

  function jump(): void {
    // The button goes away with this press and would take the focus with it.
    viewport?.focus({ preventScroll: true });
    setFollowing(true);
    toEnd(prefersReducedMotion() ? "auto" : "smooth");
  }

  onSettled(() => {
    toEnd("auto");
    if (!viewport || !list || typeof ResizeObserver === "undefined") return;
    // Sizes rather than nodes, so streamed text, loaded images and a resized
    // window are all followed.
    const observer = new ResizeObserver(() => {
      if (following()) toEnd("auto");
    });
    observer.observe(viewport);
    observer.observe(list);

    // A message the reader just sent is shown even when they had scrolled up.
    const messages = list;
    const additions = new MutationObserver((records) => {
      const added = new Set(records.flatMap((record) => [...record.addedNodes]));
      // A message that only changed places is reported as removed and added.
      for (const record of records) for (const node of record.removedNodes) added.delete(node);
      // Only those added at the end; older messages loaded above hold still.
      for (let el = messages.lastElementChild; el && added.has(el); el = el.previousElementSibling) {
        if (!el.classList.contains("so-chat-message--sent")) continue;
        setFollowing(true);
        toEnd("auto");
        return;
      }
    });
    additions.observe(messages, { childList: true });

    return () => {
      observer.disconnect();
      additions.disconnect();
    };
  });

  return (
    <div class={cls("so-chat-messages", props.class)} data-density={props.density} {...others}>
      <div
        ref={(el) => (viewport = el)}
        class="so-chat-messages__viewport"
        role="log"
        aria-label={props.label ?? "Messages"}
        tabindex={0}
        onScroll={handleScroll}
      >
        <div ref={(el) => (list = el)} class="so-chat-messages__list">
          {props.children}
        </div>
      </div>
      <Show when={!following()}>
        <button
          type="button"
          class="so-chat-messages__jump"
          aria-label={props.jumpLabel ?? "Jump to latest"}
          onClick={jump}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M6 13l6 6 6-6" />
          </svg>
        </button>
      </Show>
    </div>
  );
}

// --- ChatMessage ---

export type ChatSide = "sent" | "received";

export interface ChatMessageProps extends CommonProps {
  /** Who wrote it: `sent` is the reader's own message (default: "received") */
  side?: ChatSide | undefined;
  name?: string | undefined;
  avatar?: JSX.Element;
  time?: JSX.Element;
  /** The text is still being written; screen readers wait until it is done. */
  pending?: boolean | undefined;
  /** Accessible label for the writing indicator (default: "Writing") */
  pendingLabel?: string | undefined;
  children?: JSX.Element;
}

export function ChatMessage(props: ChatMessageProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "children">) {
  const others = omit(
    props,
    "class",
    "density",
    "side",
    "name",
    "avatar",
    "time",
    "pending",
    "pendingLabel",
    "children",
  );

  return (
    <div
      class={cls("so-chat-message", `so-chat-message--${props.side ?? "received"}`, props.class)}
      data-density={props.density}
      // Inside the live log, this holds the announcement until the text is complete.
      aria-busy={props.pending ? "true" : undefined}
      {...others}
    >
      <Show when={props.avatar}>{(avatar) => <div class="so-chat-message__avatar">{avatar()}</div>}</Show>
      <div class="so-chat-message__main">
        <Show when={props.name}>{(name) => <div class="so-chat-message__name">{name()}</div>}</Show>
        <div class="so-chat-message__body">
          {props.children}
          <Show when={props.pending}>
            <span class="so-chat-message__pending" role="img" aria-label={props.pendingLabel ?? "Writing"}>
              <span />
              <span />
              <span />
            </span>
          </Show>
        </div>
        <Show when={props.time}>{(time) => <div class="so-chat-message__time">{time()}</div>}</Show>
      </div>
    </div>
  );
}

// --- ChatInput ---

export type ChatSendKey = "enter" | "mod+enter" | "none";

/** Native textarea attributes minus the ones this component owns; sendKey decides what onKeyDown does. */
type ChatInputAttributes = Omit<
  JSX.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "onInput" | "onKeyDown" | "class" | "disabled" | "rows" | "ref" | "style" | "aria-label"
>;

export interface ChatInputProps extends CommonProps, ChatInputAttributes {
  value?: string | undefined;
  onInput?: ((value: string) => void) | undefined;
  /** Called with the text on the send key or the send button. The field is then emptied, which calls onInput(""). */
  onSend?: ((value: string) => void) | undefined;
  /**
   * Key that sends (default: "enter"). `mod+enter` is Ctrl+Enter or ⌘+Enter, and `none` leaves
   * sending to the button; Enter breaks the line in both. Shift+Enter always breaks the line.
   */
  sendKey?: ChatSendKey | undefined;
  /** A reply is being written: nothing can be sent, and the send button becomes a stop button */
  busy?: boolean | undefined;
  onStop?: (() => void) | undefined;
  disabled?: boolean | undefined;
  /** Rows the field grows to before it scrolls (default: 8) */
  maxRows?: number | undefined;
  /** Accessible label for the field (default: "Message") */
  label?: string | undefined;
  /** Accessible label for the send button (default: "Send") */
  sendLabel?: string | undefined;
  /** Accessible label for the stop button (default: "Stop") */
  stopLabel?: string | undefined;
}

export function ChatInput(props: ChatInputProps) {
  const others = omit(
    props,
    "class",
    "density",
    "value",
    "onInput",
    "onSend",
    "sendKey",
    "busy",
    "onStop",
    "disabled",
    "maxRows",
    "label",
    "sendLabel",
    "stopLabel",
  );

  const [value, setValue] = createValue(props);
  const isBlank = () => (value() ?? "").trim() === "";
  let field: HTMLTextAreaElement | undefined;

  function handleInput(next: string): void {
    setValue(next);
    props.onInput?.(next);
  }

  function send(): void {
    if (props.busy || props.disabled || isBlank()) return;
    props.onSend?.(value() ?? "");
    handleInput("");
  }

  function handleKeyDown(e: KeyboardEvent): void {
    // keyCode 229 is how Safari delivers the Enter that confirms an IME composition.
    if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    const sendKey = props.sendKey ?? "enter";
    if (sendKey === "none") return;
    if (sendKey === "mod+enter" && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    send();
  }

  function handleButton(): void {
    if (props.busy) props.onStop?.();
    else send();
    field?.focus();
  }

  createEffect(value, () => {
    if (!field) return;
    field.style.height = "auto";
    // Zero while the field is not displayed; left to its one row then.
    if (field.scrollHeight > 0) field.style.height = `${field.scrollHeight}px`;
  });

  return (
    <div class={cls("so-chat-input", props.class)} data-density={props.density}>
      <textarea
        {...others}
        ref={(el) => (field = el)}
        class="so-chat-input__field"
        rows={1}
        style={{
          "max-height": `calc(${props.maxRows ?? 8} * var(--so-line-height) * 1em + 2 * var(--so-space-2))`,
        }}
        aria-label={props.label ?? "Message"}
        value={value() ?? ""}
        disabled={props.disabled}
        onInput={(e) => handleInput(e.currentTarget.value)}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        class="so-chat-input__button"
        aria-label={props.busy ? (props.stopLabel ?? "Stop") : (props.sendLabel ?? "Send")}
        disabled={props.disabled && !props.busy}
        // Not `disabled` for an empty field: the button would drop the focus it
        // holds when a reply ends.
        aria-disabled={!props.busy && isBlank() ? "true" : undefined}
        onClick={handleButton}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <Show when={props.busy} fallback={<path d="M12 19V5M6 11l6-6 6 6" />}>
            <rect x="7" y="7" width="10" height="10" rx="1" fill="currentColor" />
          </Show>
        </svg>
      </button>
    </div>
  );
}
