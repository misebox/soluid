// @vitest-environment jsdom
import { createSignal, flush, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ConfirmDialog, useConfirm } from "../components/ui/soluid/ConfirmDialog";
import { nth } from "./support";

const cleanups: (() => void)[] = [];

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.replaceChildren();
  vi.useRealTimers();
});

async function settle(): Promise<void> {
  flush();
  await Promise.resolve();
  await Promise.resolve();
  flush();
}

/** Long enough for the dialog to close and the next one to open. */
async function nextQuestion(): Promise<void> {
  await settle();
  vi.advanceTimersByTime(300);
  await settle();
}

async function mount(ui: () => JSX.Element): Promise<void> {
  const host = document.createElement("div");
  document.body.append(host);
  const dispose = render(ui, host);
  cleanups.push(() => {
    dispose();
    host.remove();
  });
  await settle();
}

const confirm = useConfirm();
const dialog = () => document.querySelector<HTMLElement>("[role=dialog]");
const buttons = () => document.querySelectorAll<HTMLButtonElement>("[role=dialog] button");
const title = () => document.querySelector(".so-dialog__header")?.textContent;

it("resolves to true when confirmed and closes", async () => {
  await mount(() => <ConfirmDialog />);
  const answer = confirm({
    title: "Delete?",
    message: "It is gone for good.",
    confirmLabel: "Delete",
    variant: "danger",
  });
  await settle();

  expect(title()).toBe("Delete?");
  expect(nth(buttons(), 1).textContent).toBe("Delete");
  expect(nth(buttons(), 1).className).toContain("so-button--danger");
  const described = dialog()?.getAttribute("aria-describedby") ?? "";
  expect(document.getElementById(described)?.textContent).toBe("It is gone for good.");

  nth(buttons(), 1).click();
  await expect(answer).resolves.toBe(true);
  await nextQuestion();
  expect(dialog()).toBeNull();
});

it("resolves to false from the cancel button, which takes the focus", async () => {
  await mount(() => <ConfirmDialog cancelLabel="Back" />);
  const answer = confirm({ title: "Leave?" });
  await settle();

  expect(document.activeElement).toBe(nth(buttons(), 0));
  expect(nth(buttons(), 0).textContent).toBe("Back");
  nth(buttons(), 0).click();
  await expect(answer).resolves.toBe(false);
});

it("resolves to false on Escape", async () => {
  await mount(() => <ConfirmDialog />);
  const answer = confirm({ title: "Leave?" });
  await settle();

  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  await expect(answer).resolves.toBe(false);
});

it("resolves to false on a press on the backdrop", async () => {
  await mount(() => <ConfirmDialog />);
  const answer = confirm({ title: "Leave?" });
  await settle();

  const backdrop = document.querySelector(".so-dialog-backdrop");
  backdrop?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  backdrop?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await expect(answer).resolves.toBe(false);
});

it("asks one question at a time, in order", async () => {
  await mount(() => <ConfirmDialog />);
  const first = confirm({ title: "First" });
  const second = confirm({ title: "Second" });
  await settle();
  expect(title()).toBe("First");

  const confirmFirst = nth(buttons(), 1);
  confirmFirst.click();
  // A second click while the dialog fades out must not answer the next one.
  confirmFirst.click();
  await expect(first).resolves.toBe(true);
  await nextQuestion();

  expect(title()).toBe("Second");
  expect(document.activeElement).toBe(nth(buttons(), 0));
  nth(buttons(), 0).click();
  await expect(second).resolves.toBe(false);
});

it("answers every open question with false when it leaves the page", async () => {
  const [present, setPresent] = createSignal(true);
  await mount(() => (
    <Show when={present()}>
      <ConfirmDialog />
    </Show>
  ));
  const answers = Promise.all([confirm({ title: "First" }), confirm({ title: "Second" })]);
  await settle();

  setPresent(false);
  await settle();
  await expect(answers).resolves.toEqual([false, false]);
});

it("rejects when there is no ConfirmDialog to ask with", async () => {
  await expect(confirm({ title: "Anyone?" })).rejects.toThrow("<ConfirmDialog />");
});
