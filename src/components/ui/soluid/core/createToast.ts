import { createStore, getOwner, onCleanup, runWithOwner } from "solid-js";
import type { FeedbackVariant } from "./types";

const EXIT_DURATION = 150;

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface Toast {
  id: string;
  message: string;
  variant?: FeedbackVariant | undefined;
  duration?: number | undefined;
  action?: ToastAction | undefined;
  dismissing?: boolean | undefined;
}

export interface ToastOptions {
  /** Default auto-dismiss duration in ms (default: 5000) */
  defaultDuration?: number | undefined;
}

export interface ToastInput {
  message: string;
  variant?: FeedbackVariant | undefined;
  /** Duration in ms. Set to 0 to disable auto-dismiss. The countdown is held while the toast is hovered or focused. */
  duration?: number | undefined;
  /** A button on the toast, such as "Undo". Picking it runs `onClick` and dismisses the toast. */
  action?: ToastAction | undefined;
}

export interface ToastReturn {
  toasts: Toast[];
  add: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  /** Hold the auto-dismiss countdown of a toast, e.g. while the pointer is over it. */
  pause: (id: string) => void;
  /** Undo one `pause`; the countdown restarts from its full duration once none is left. */
  resume: (id: string) => void;
}

let toastCounter = 0;

export function createToast(options: ToastOptions = {}): ToastReturn {
  const defaultDuration = options.defaultDuration ?? 5000;
  const [toasts, writeToasts] = createStore<Toast[]>([]);
  // `add` and `dismiss` can be called from any owner, such as an effect or a
  // component body, and a store write inside an owned scope throws.
  const setToasts = (update: (list: Toast[]) => void): void => {
    runWithOwner(null, () => writeToasts(update));
  };
  // Plain timers: a scheduled primitive registers its clear on whatever owner
  // `add` runs under, so a toast added from an effect would lose its
  // auto-dismiss when that effect re-ran or unmounted.
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const removals = new Set<ReturnType<typeof setTimeout>>();

  function remove(id: string): void {
    setToasts((list) => {
      const idx = list.findIndex((t) => t.id === id);
      if (idx !== -1) {
        list.splice(idx, 1);
      }
    });
  }

  function countdown(id: string, duration: number): void {
    timers.set(
      id,
      setTimeout(() => dismiss(id), duration),
    );
  }

  function stop(id: string): void {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
  }

  // Each pause is undone by one resume, so a toast that is both hovered and
  // focused keeps its countdown held until the pointer and the focus have left.
  const holds = new Map<string, number>();

  function pause(id: string): void {
    holds.set(id, (holds.get(id) ?? 0) + 1);
    stop(id);
  }

  function resume(id: string): void {
    const left = (holds.get(id) ?? 0) - 1;
    if (left > 0) {
      holds.set(id, left);
      return;
    }
    holds.delete(id);
    const toast = toasts.find((t) => t.id === id);
    if (!toast?.duration || toast.dismissing || timers.has(id)) return;
    countdown(id, toast.duration);
  }

  function dismiss(id: string): void {
    stop(id);
    holds.delete(id);

    // Mark as dismissing for exit animation
    setToasts((list) => {
      const toast = list.find((t) => t.id === id);
      if (toast) {
        toast.dismissing = true;
      }
    });

    // Remove after exit animation
    const removal = setTimeout(() => {
      removals.delete(removal);
      remove(id);
    }, EXIT_DURATION);
    removals.add(removal);
  }

  // Timers outlive the store otherwise, and fire into a disposed component.
  // A store created at module scope has no owner to hang this on; there the
  // caller decides when it ends.
  if (getOwner()) {
    onCleanup(() => {
      for (const timer of [...timers.values(), ...removals]) clearTimeout(timer);
      timers.clear();
      removals.clear();
    });
  }

  function add(input: ToastInput): string {
    toastCounter += 1;
    const id = `so-toast-${toastCounter}`;
    const duration = input.duration ?? defaultDuration;

    const toast: Toast = {
      id,
      message: input.message,
      variant: input.variant,
      duration,
      action: input.action,
    };

    setToasts((list) => {
      list.push(toast);
    });

    if (duration > 0) countdown(id, duration);

    return id;
  }

  return {
    toasts,
    add,
    dismiss,
    pause,
    resume,
  };
}
