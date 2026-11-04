/**
 * Solid 2.0 applies writes on the next microtask. A user's clicks and key
 * presses are always separated by one, but a test that fires them back to back
 * is not, so each synthetic event or timer tick drains the queue the way that
 * gap would. Loaded through `setupFiles`; not a suite, the include pattern
 * takes `*.test.ts(x)`.
 */
import { flush } from "solid-js";
import { vi } from "vitest";

let draining = false;

/** Component code calls focus() from effects; those calls must not start a drain inside one. */
function drain(): void {
  if (draining) return;
  draining = true;
  try {
    flush();
  } finally {
    draining = false;
  }
}

// A timer callback that writes state is followed by a microtask in a browser.
const timers = vi as unknown as Record<string, ((...args: number[]) => unknown) | undefined>;
for (const method of ["advanceTimersByTime", "runOnlyPendingTimers", "runAllTimers"]) {
  const original = timers[method];
  if (!original) continue;
  timers[method] = (...args: number[]) => {
    const result = original.apply(vi, args);
    drain();
    return result;
  };
}

if (typeof EventTarget !== "undefined" && typeof HTMLElement !== "undefined") {
  const dispatchEvent = EventTarget.prototype.dispatchEvent;
  EventTarget.prototype.dispatchEvent = function (event: Event): boolean {
    try {
      return dispatchEvent.call(this, event);
    } finally {
      drain();
    }
  };

  for (const method of ["click", "focus", "blur"] as const) {
    const original = HTMLElement.prototype[method];
    HTMLElement.prototype[method] = function (this: HTMLElement): void {
      try {
        original.call(this);
      } finally {
        drain();
      }
    };
  }
}
