import { createSignal, omit, onSettled, runWithOwner, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Button } from "./Button";
import type { ButtonVariant, CommonProps, Size } from "./core/types";
import { cls } from "./core/utils";
import { Dialog, DialogDescription, DialogFooter, DialogHeader } from "./Dialog";

/** Longer than the closing animation of Dialog, so the next question opens as a new dialog. */
const CLOSE_DURATION = 250;

export interface ConfirmInput {
  title: string;
  message?: string | undefined;
  /** Text of the button that answers `true` (default: the `confirmLabel` of `ConfirmDialog`) */
  confirmLabel?: string | undefined;
  /** Text of the button that answers `false` (default: the `cancelLabel` of `ConfirmDialog`) */
  cancelLabel?: string | undefined;
  /** Look of the confirming button, such as `danger` for a deletion (default: `primary`) */
  variant?: ButtonVariant | undefined;
}

export interface ConfirmDialogProps extends CommonProps {
  size?: Size | undefined;
  /** Text of the confirming button when the question brings none (default: "OK") */
  confirmLabel?: string | undefined;
  /** Text of the cancelling button when the question brings none (default: "Cancel") */
  cancelLabel?: string | undefined;
}

interface Question {
  input: ConfirmInput;
  answer: (confirmed: boolean) => void;
  answered: boolean;
}

// One question is asked at a time; the others wait their turn.
let current: Question | undefined;
const waiting: Question[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let hosts = 0;

const [shown, setShown] = createSignal<{ input: ConfirmInput; open: boolean } | undefined>(undefined);

/** `confirm` can be called from any owner, and a write inside an owned scope throws. */
function show(input: ConfirmInput, open: boolean): void {
  runWithOwner(null, () => setShown({ input, open }));
}

function askNext(): void {
  current = waiting.shift();
  if (current) show(current.input, true);
}

function answer(confirmed: boolean): void {
  if (!current || current.answered) return;
  current.answered = true;
  // The text stays while the dialog fades out.
  show(current.input, false);
  timer = setTimeout(askNext, CLOSE_DURATION);
  current.answer(confirmed);
}

/** Nobody is left to ask, so every open question is answered with `false`. */
function cancelAll(): void {
  clearTimeout(timer);
  const open = [...(current && !current.answered ? [current] : []), ...waiting];
  if (current) show(current.input, false);
  current = undefined;
  waiting.length = 0;
  for (const question of open) question.answer(false);
}

function confirm(input: ConfirmInput): Promise<boolean> {
  if (hosts === 0) return Promise.reject(new Error("useConfirm needs a <ConfirmDialog /> on the page"));
  return new Promise((resolve) => {
    waiting.push({ input, answer: resolve, answered: false });
    if (!current) askNext();
  });
}

/**
 * Returns a function that asks and resolves to whether the user confirmed.
 * Escape and a press on the backdrop answer `false`. Needs one
 * `<ConfirmDialog />` on the page.
 */
export function useConfirm(): (input: ConfirmInput) => Promise<boolean> {
  return confirm;
}

export function ConfirmDialog(
  props: ConfirmDialogProps &
    Omit<
      JSX.HTMLAttributes<HTMLDivElement>,
      "children" | "role" | "aria-modal" | "aria-labelledby" | "aria-describedby"
    >,
) {
  const others = omit(props, "class", "size", "confirmLabel", "cancelLabel");

  onSettled(() => {
    hosts += 1;
    return () => {
      hosts -= 1;
      if (hosts === 0) cancelAll();
    };
  });

  return (
    <Dialog
      {...others}
      open={shown()?.open ?? false}
      onClose={() => answer(false)}
      size={props.size ?? "sm"}
      class={cls("so-confirm-dialog", props.class)}
    >
      <DialogHeader>{shown()?.input.title}</DialogHeader>
      <Show when={shown()?.input.message}>
        {(message) => <DialogDescription class="so-confirm-dialog__message">{message()}</DialogDescription>}
      </Show>
      <DialogFooter>
        {/* First, so it takes the focus: Enter on an unread question does not confirm it. */}
        <Button variant="neutral" onClick={() => answer(false)}>
          {shown()?.input.cancelLabel ?? props.cancelLabel ?? "Cancel"}
        </Button>
        <Button variant={shown()?.input.variant ?? "primary"} onClick={() => answer(true)}>
          {shown()?.input.confirmLabel ?? props.confirmLabel ?? "OK"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
