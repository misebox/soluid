// @vitest-environment jsdom
import { createSignal, flush } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AppShell } from "../components/ui/soluid/AppShell";

const cleanups: (() => void)[] = [];
let phone = false;
let listeners = new Set<() => void>();

beforeEach(() => {
  phone = false;
  listeners = new Set();
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return phone;
    },
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }));
});

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

async function mount(ui: () => JSX.Element): Promise<void> {
  const host = document.createElement("div");
  document.body.append(host);
  cleanups.push(render(ui, host));
  await settle();
}

async function settle(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  flush();
}

function q<T extends HTMLElement = HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`no element for ${selector}`);
  return el;
}

const shell = () => q(".so-app-shell").classList;
const toggle = () => q<HTMLButtonElement>('button[aria-label="Sidebar"]');
const isCollapsed = () => shell().contains("so-app-shell--collapsed");
const isPhoneOpen = () => shell().contains("so-app-shell--phone-open");

async function click(el: HTMLElement): Promise<void> {
  el.focus();
  el.click();
  await settle();
}

async function finishClosing(): Promise<void> {
  q(".so-app-shell__sidebar").dispatchEvent(new Event("animationend", { bubbles: true }));
  await settle();
}

const links = () => <a href="#orders">Orders</a>;

it("keeps its own state, starting open, and reports each change", async () => {
  const onOpenChange = vi.fn();
  await mount(() => (
    <AppShell sidebar={links()} onOpenChange={onOpenChange}>
      page
    </AppShell>
  ));
  expect(isCollapsed()).toBe(false);
  expect(toggle().getAttribute("aria-expanded")).toBe("true");

  await click(toggle());
  expect(isCollapsed()).toBe(true);
  expect(toggle().getAttribute("aria-expanded")).toBe("false");
  expect(onOpenChange).toHaveBeenLastCalledWith(false);

  await click(toggle());
  expect(isCollapsed()).toBe(false);
});

it("shows the caller's state when open is passed", async () => {
  const [open, setOpen] = createSignal(true);
  await mount(() => (
    <AppShell open={open()} sidebar={links()}>
      page
    </AppShell>
  ));

  await click(toggle());
  expect(isCollapsed()).toBe(false);

  setOpen(false);
  await settle();
  expect(isCollapsed()).toBe(true);
});

it("creates the header and the sidebar once", async () => {
  const header = vi.fn(() => <span>Acme</span>);
  const sidebar = vi.fn(links);
  phone = true;
  await mount(() => (
    <AppShell header={header()} sidebar={sidebar()}>
      page
    </AppShell>
  ));
  await click(toggle());

  expect(header).toHaveBeenCalledTimes(1);
  expect(sidebar).toHaveBeenCalledTimes(1);
});

it("skips to the content without following the hash", async () => {
  await mount(() => <AppShell sidebar={links()}>page</AppShell>);
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });

  q(".so-app-shell__skip").dispatchEvent(event);

  expect(event.defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(q("main"));
});

it("uses a div for the content when the page has its own main", async () => {
  await mount(() => (
    <AppShell mainAs="div" sidebar={links()}>
      page
    </AppShell>
  ));

  expect(document.querySelector("main")).toBeNull();
  expect(q("div.so-app-shell__main").textContent).toBe("page");
});

it("starts closed on a phone and opens as a dialog that takes focus", async () => {
  phone = true;
  await mount(() => <AppShell sidebar={links()}>page</AppShell>);
  expect(isPhoneOpen()).toBe(false);
  expect(toggle().getAttribute("aria-expanded")).toBe("false");

  await click(toggle());

  expect(isPhoneOpen()).toBe(true);
  // The state for a wide screen is left alone.
  expect(isCollapsed()).toBe(false);
  expect(q('[role="dialog"]').getAttribute("aria-modal")).toBe("true");
  expect(q('[role="dialog"]').contains(document.activeElement)).toBe(true);
});

it.each<[string, () => void]>([
  [
    "Escape",
    () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })),
  ],
  ["the close button", () => q(".so-app-shell__close").click()],
  ["a link in the sidebar", () => q('a[href="#orders"]').click()],
  [
    "a press outside",
    () => {
      q(".so-app-shell__sidebar").dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      q(".so-app-shell__sidebar").click();
    },
  ],
])("closes on a phone with %s and gives focus back", async (_, close) => {
  phone = true;
  await mount(() => <AppShell sidebar={links()}>page</AppShell>);
  await click(toggle());

  close();
  await settle();
  await finishClosing();

  expect(isPhoneOpen()).toBe(false);
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(document.activeElement).toBe(toggle());
});

it("closes the sidebar over the page once the screen is wide", async () => {
  phone = true;
  const onPhoneOpenChange = vi.fn();
  await mount(() => (
    <AppShell sidebar={links()} onPhoneOpenChange={onPhoneOpenChange}>
      page
    </AppShell>
  ));
  await click(toggle());

  phone = false;
  for (const listener of listeners) listener();
  await settle();
  await finishClosing();

  expect(onPhoneOpenChange).toHaveBeenLastCalledWith(false);
  expect(isPhoneOpen()).toBe(false);
  expect(document.documentElement.style.overflow).toBe("");
});
