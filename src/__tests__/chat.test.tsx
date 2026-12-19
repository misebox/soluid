// @vitest-environment jsdom
import { createSignal, flush, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { afterEach, expect, it, vi } from "vitest";
import { ChatInput, ChatMessage, ChatMessages } from "../components/ui/soluid/Chat";

const cleanups: (() => void)[] = [];

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

function mount(ui: () => JSX.Element): () => void {
  const host = document.createElement("div");
  document.body.append(host);
  const dispose = render(ui, host);
  cleanups.push(dispose);
  flush();
  return dispose;
}

function q<T extends HTMLElement = HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no element for ${selector}`);
  return el;
}

const field = () => q<HTMLTextAreaElement>(".so-chat-input__field");
const button = () => q<HTMLButtonElement>(".so-chat-input__button");
const jumpButton = () => document.querySelector<HTMLButtonElement>(".so-chat-messages__jump");

function type(text: string) {
  field().value = text;
  field().dispatchEvent(new InputEvent("input", { bubbles: true }));
  flush();
}

function press(init: KeyboardEventInit) {
  const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
  field().dispatchEvent(event);
  flush();
  return event;
}

// --- ChatInput ---

it("Enter sends the text and empties the field", () => {
  const onSend = vi.fn();
  const onInput = vi.fn();
  mount(() => <ChatInput onSend={onSend} onInput={onInput} />);
  type("hello");

  const event = press({ key: "Enter" });

  expect(onSend).toHaveBeenCalledExactlyOnceWith("hello");
  expect(event.defaultPrevented).toBe(true);
  expect(field().value).toBe("");
  expect(onInput).toHaveBeenLastCalledWith("");
});

it("Shift+Enter is left to break the line", () => {
  const onSend = vi.fn();
  mount(() => <ChatInput onSend={onSend} />);
  type("hello");

  expect(press({ key: "Enter", shiftKey: true }).defaultPrevented).toBe(false);
  expect(onSend).not.toHaveBeenCalled();
});

it("sendKey mod+enter sends on Ctrl+Enter or ⌘+Enter and leaves Enter to break the line", () => {
  const onSend = vi.fn();
  mount(() => <ChatInput onSend={onSend} sendKey="mod+enter" />);
  type("one");
  expect(press({ key: "Enter" }).defaultPrevented).toBe(false);
  press({ key: "Enter", ctrlKey: true, isComposing: true });
  expect(onSend).not.toHaveBeenCalled();

  press({ key: "Enter", ctrlKey: true });
  type("two");
  press({ key: "Enter", metaKey: true });

  expect(onSend.mock.calls).toEqual([["one"], ["two"]]);
});

it("sendKey none sends with the button only", () => {
  const onSend = vi.fn();
  mount(() => <ChatInput onSend={onSend} sendKey="none" />);
  type("hello");
  expect(press({ key: "Enter" }).defaultPrevented).toBe(false);
  press({ key: "Enter", ctrlKey: true });
  expect(onSend).not.toHaveBeenCalled();

  button().click();

  expect(onSend).toHaveBeenCalledExactlyOnceWith("hello");
});

it("the Enter that confirms an IME composition does not send", () => {
  const onSend = vi.fn();
  mount(() => <ChatInput onSend={onSend} />);
  type("にほん");

  press({ key: "Enter", isComposing: true });
  press({ key: "Enter", keyCode: 229 });

  expect(onSend).not.toHaveBeenCalled();
  expect(field().value).toBe("にほん");
});

it("does not send a blank text, or while disabled", () => {
  const onSend = vi.fn();
  const [disabled, setDisabled] = createSignal(false);
  mount(() => <ChatInput onSend={onSend} disabled={disabled()} />);
  type("  \n ");
  press({ key: "Enter" });
  button().click();
  expect(button().getAttribute("aria-disabled")).toBe("true");

  type("hello");
  setDisabled(true);
  flush();
  press({ key: "Enter" });
  button().click();

  expect(onSend).not.toHaveBeenCalled();
});

it("while busy the button stops the reply and Enter sends nothing", () => {
  const onSend = vi.fn();
  const onStop = vi.fn();
  mount(() => <ChatInput onSend={onSend} onStop={onStop} busy stopLabel="止める" />);
  type("next");
  press({ key: "Enter" });

  expect(button().getAttribute("aria-label")).toBe("止める");
  button().click();
  flush();

  expect(onStop).toHaveBeenCalledOnce();
  expect(onSend).not.toHaveBeenCalled();
  expect(field().value).toBe("next");
  expect(document.activeElement).toBe(field());
});

it("shows the caller's value and sends it", () => {
  const onSend = vi.fn();
  const [text, setText] = createSignal("draft");
  mount(() => <ChatInput value={text()} onInput={setText} onSend={onSend} />);
  expect(field().value).toBe("draft");

  button().click();
  flush();

  expect(onSend).toHaveBeenCalledExactlyOnceWith("draft");
  expect(text()).toBe("");
  expect(field().value).toBe("");
});

// --- ChatMessage ---

it("marks a message being written as busy until it is done", () => {
  const [pending, setPending] = createSignal(true);
  mount(() => (
    <ChatMessage name="Bot" pending={pending()}>
      partial
    </ChatMessage>
  ));
  expect(q(".so-chat-message").getAttribute("aria-busy")).toBe("true");
  expect(q(".so-chat-message__pending").getAttribute("aria-label")).toBe("Writing");

  setPending(false);
  flush();

  expect(q(".so-chat-message").hasAttribute("aria-busy")).toBe(false);
  expect(document.querySelector(".so-chat-message__pending")).toBeNull();
});

// --- ChatMessages ---

/** jsdom lays nothing out, so the viewport gets sizes of its own. */
function mountList() {
  let resized = () => {};
  const disconnect = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const size = { scrollHeight: 500 };
  const scrollTo = vi.fn(function (this: HTMLElement, { top }: { top: number }) {
    this.scrollTop = Math.min(top, size.scrollHeight - 100);
  });
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(() => size.scrollHeight);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
  HTMLElement.prototype.scrollTo = scrollTo as unknown as typeof HTMLElement.prototype.scrollTo;
  cleanups.push(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(HTMLElement.prototype, "scrollTo");
  });
  const [messages, setMessages] = createSignal<{ side: "sent" | "received"; text: string }[]>([
    { side: "received", text: "one" },
  ]);
  const dispose = mount(() => (
    <ChatMessages>
      <For each={messages()}>{(message) => <ChatMessage side={message.side}>{message.text}</ChatMessage>}</For>
    </ChatMessages>
  ));
  const viewport = q(".so-chat-messages__viewport");
  return {
    viewport,
    disconnect,
    dispose,
    setMessages,
    grow(height: number) {
      size.scrollHeight = height;
      resized();
      flush();
    },
    scroll(top: number) {
      viewport.scrollTop = top;
      viewport.dispatchEvent(new Event("scroll"));
      flush();
    },
  };
}

it("starts at the newest message and follows growing text", () => {
  const list = mountList();
  expect(list.viewport.scrollTop).toBe(400);
  list.scroll(400);

  list.grow(700);

  expect(list.viewport.scrollTop).toBe(600);
  expect(jumpButton()).toBeNull();
});

it("holds still once scrolled up, and the button returns to the newest message", () => {
  const list = mountList();
  list.scroll(400);
  list.scroll(150);

  list.grow(700);
  expect(list.viewport.scrollTop).toBe(150);

  const jump = jumpButton();
  if (!jump) throw new Error("no jump button");
  jump.focus();
  jump.click();
  flush();

  expect(list.viewport.scrollTop).toBe(600);
  expect(jumpButton()).toBeNull();
  expect(document.activeElement).toBe(list.viewport);

  list.grow(900);
  expect(list.viewport.scrollTop).toBe(800);
});

it("keeps following when text arrives before the event of its own scroll", () => {
  const list = mountList();
  list.grow(700);
  // The event for 400 is delivered late, 200px short of the new end.
  list.scroll(400);

  list.grow(900);

  expect(list.viewport.scrollTop).toBe(800);
  expect(jumpButton()).toBeNull();
});

it("shows a message the reader sends after scrolling up, with the reply begun in the same update", async () => {
  const list = mountList();
  list.scroll(400);
  list.scroll(150);

  list.setMessages((old) => [...old, { side: "sent", text: "mine" }, { side: "received", text: "" }]);
  flush();
  await Promise.resolve();
  flush();

  expect(list.viewport.scrollTop).toBe(400);
  expect(jumpButton()).toBeNull();
});

it("holds still when a reply arrives or older messages are added above", async () => {
  const list = mountList();
  list.scroll(400);
  list.scroll(150);

  list.setMessages((old) => [{ side: "sent", text: "older" }, ...old, { side: "received", text: "reply" }]);
  flush();
  await Promise.resolve();
  flush();

  expect(list.viewport.scrollTop).toBe(150);
  expect(jumpButton()).not.toBeNull();
});

it("stops observing once removed", () => {
  const list = mountList();

  list.dispose();

  expect(list.disconnect).toHaveBeenCalledOnce();
});
