import { createEffect, createMemo, createSignal, For, omit, onSettled, untrack } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createValue } from "./core/createValue";
import type { CommonProps, WeekStart } from "./core/types";
import { cls } from "./core/utils";

/**
 * Dates are plain `YYYY-MM-DD` strings and every calculation goes through UTC,
 * so a calendar never shifts a day because of the viewer's timezone.
 */
export interface CalendarProps extends CommonProps {
  /** Selected day as `YYYY-MM-DD` */
  value?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  /** Visible month as `YYYY-MM`; omit to let the calendar manage it */
  month?: string | undefined;
  onMonthChange?: ((month: string) => void) | undefined;
  /** Earliest and latest selectable day, inclusive */
  min?: string | undefined;
  max?: string | undefined;
  /** First column of the week (default: 0, Sunday) */
  weekStartsOn?: WeekStart | undefined;
  /** BCP 47 tag for month and weekday names (default: the browser's) */
  locale?: string | undefined;
  /** Accessible label for the grid */
  label?: string | undefined;
  previousLabel?: string | undefined;
  nextLabel?: string | undefined;
  /** First day of a highlighted range as `YYYY-MM-DD` */
  rangeStart?: string | undefined;
  /** Last day of the range; while omitted, the hovered or focused day previews it */
  rangeEnd?: string | undefined;
}

const DAY_MS = 86_400_000;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toISO(utc: number): string {
  const date = new Date(utc);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** Year, month and day of an ISO string; NaN for any part the string is missing. */
function partsOf(value: string): [number, number, number] {
  const [year = Number.NaN, month = Number.NaN, day = Number.NaN] = value.split("-").map(Number);
  return [year, month, day];
}

function startOfMonth(month: string): number {
  const [year, m] = partsOf(month);
  return Date.UTC(year, m - 1, 1);
}

function addMonths(month: string, delta: number): string {
  const [year, m] = partsOf(month);
  const shifted = new Date(Date.UTC(year, m - 1 + delta, 1));
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}`;
}

export function Calendar(props: CalendarProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">) {
  const others = omit(
    props,
    "class",
    "density",
    "value",
    "onChange",
    "month",
    "onMonthChange",
    "min",
    "max",
    "weekStartsOn",
    "locale",
    "label",
    "previousLabel",
    "nextLabel",
    "rangeStart",
    "rangeEnd",
  );

  const [value, setValue] = createValue(props);

  // Uncontrolled fallback: open on the selected month, else the current one.
  // `||` rather than `??` because an empty string is how a form says "no date
  // yet", and an empty month would reach Intl as an invalid date.
  // The viewer's calendar date, not the UTC one: at 08:30 in Tokyo it is
  // still yesterday in UTC.
  const now = new Date();
  const today = toISO(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const [ownMonth, setOwnMonth] = createSignal(untrack(() => value()?.slice(0, 7) || today.slice(0, 7)));
  // A month Intl cannot parse would reach `format` as an invalid date and throw,
  // taking the whole render tree with it.
  const month = () => {
    const candidate = props.month || ownMonth();
    return /^\d{4}-\d{2}/.test(candidate) ? candidate.slice(0, 7) : today.slice(0, 7);
  };

  const weekStart = () => props.weekStartsOn ?? 0;
  // Without a `locale` prop the page's own language wins, so a calendar in a
  // `<html lang="en">` page does not follow the browser into Japanese, and
  // follows the page when an app switches `lang` at runtime.
  // Intl throws on a tag it cannot parse, and "en_US" is what several backends
  // emit; an unusable tag falls back to the browser's own.
  const [pageLang, setPageLang] = createSignal(typeof document === "undefined" ? "" : document.documentElement.lang);
  onSettled(() => {
    const watcher = new MutationObserver(() => setPageLang(document.documentElement.lang));
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => watcher.disconnect();
  });
  const locale = createMemo(() => {
    const tag = props.locale ?? pageLang();
    if (!tag) return undefined;
    try {
      new Intl.DateTimeFormat(tag);
      return tag;
    } catch {
      return undefined;
    }
  });

  // Days are looked up through this rather than the document, so two calendars
  // showing the same month do not steal each other's focus.
  let grid: HTMLDivElement | undefined;

  const monthLabel = createMemo(() =>
    new Intl.DateTimeFormat(locale(), { year: "numeric", month: "long", timeZone: "UTC" }).format(
      new Date(startOfMonth(month())),
    ),
  );

  const weekdays = createMemo(() => {
    const format = new Intl.DateTimeFormat(locale(), { weekday: "short", timeZone: "UTC" });
    // 2024-01-07 is a Sunday, so offsets from it enumerate a whole week.
    return Array.from({ length: 7 }, (_, i) => format.format(new Date(Date.UTC(2024, 0, 7 + ((i + weekStart()) % 7)))));
  });

  /**
   * Six weeks of days, so the grid height never jumps between months. Grouped
   * per week because `role="gridcell"` requires a `role="row"` parent.
   */
  const weeks = createMemo(() => {
    const first = startOfMonth(month());
    const offset = (new Date(first).getUTCDay() - weekStart() + 7) % 7;
    return Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => first + (week * 7 + day - offset) * DAY_MS),
    );
  });

  const isOutside = (utc: number) => toISO(utc).slice(0, 7) !== month();
  const isDisabled = (iso: string) => (props.min != null && iso < props.min) || (props.max != null && iso > props.max);

  function goToMonth(next: string): void {
    if (props.month == null) setOwnMonth(next);
    props.onMonthChange?.(next);
  }

  // A value that arrives after mount, or is picked from an adjacent month's
  // trailing days, would otherwise stay out of view.
  createEffect(
    value,
    (selected) => {
      const target = selected?.slice(0, 7);
      if (target && target !== untrack(month)) goToMonth(target);
    },
    { defer: true },
  );

  function select(iso: string): void {
    if (isDisabled(iso)) return;
    setValue(iso);
    props.onChange?.(iso);
  }

  // The last focused day keeps the tab stop, so Shift+Tab returns to it.
  const [focused, setFocused] = createSignal<string>();
  const [hovered, setHovered] = createSignal<string>();

  /** The highlighted range in order, or undefined outside range mode. */
  const range = createMemo((): [string, string] | undefined => {
    const start = props.rangeStart;
    if (!start) return undefined;
    const end = props.rangeEnd || hovered() || focused() || start;
    return start <= end ? [start, end] : [end, start];
  });
  const isRangeEnd = (iso: string) => iso === props.rangeStart || iso === props.rangeEnd;
  const isInRange = (iso: string) => {
    const current = range();
    return current !== undefined && current[0] <= iso && iso <= current[1] && !isRangeEnd(iso);
  };
  // A previewed day is not chosen yet, so only a complete range counts as selected.
  const isSelected = (iso: string) => iso === value() || isRangeEnd(iso) || (!!props.rangeEnd && isInRange(iso));

  function focusDay(target: string): void {
    // A disabled day cannot take focus: moving there would drop focus to the
    // page and, across a month boundary, strand the grid on a month with no stop.
    if (isDisabled(target)) return;
    setFocused(target);
    const targetMonth = target.slice(0, 7);
    if (targetMonth !== month()) goToMonth(targetMonth);
    // The cell may only exist after the month re-renders.
    queueMicrotask(() => grid?.querySelector<HTMLButtonElement>(`[data-so-day="${target}"]`)?.focus());
  }

  function moveFocus(from: string, deltaDays: number): void {
    const [y, m, d] = partsOf(from);
    focusDay(toISO(Date.UTC(y, m - 1, d) + deltaDays * DAY_MS));
  }

  /** The same day of the month `deltaMonths` away, clamped to that month's length. */
  function moveMonth(from: string, deltaMonths: number): void {
    const [y, m, d] = partsOf(from);
    const lastDay = new Date(Date.UTC(y, m - 1 + deltaMonths + 1, 0)).getUTCDate();
    focusDay(toISO(Date.UTC(y, m - 1 + deltaMonths, Math.min(d, lastDay))));
  }

  function handleKeyDown(iso: string, e: KeyboardEvent): void {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const step = steps[e.key];
    if (step !== undefined) {
      e.preventDefault();
      moveFocus(iso, step);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const [y, m, d] = partsOf(iso);
      const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() - weekStart() + 7) % 7;
      moveFocus(iso, e.key === "Home" ? -weekday : 6 - weekday);
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      // Shift steps a year, as in the APG date picker.
      moveMonth(iso, (e.key === "PageUp" ? -1 : 1) * (e.shiftKey ? 12 : 1));
    }
  }

  /**
   * Exactly one day is a tab stop: the selection, else today, else the first
   * day the keyboard can land on. min and max can rule out the start of the
   * month, and a disabled button would leave the grid unreachable by keyboard.
   */
  const tabStop = createMemo(() => {
    const reachable = (iso: string) => iso.slice(0, 7) === month() && !isDisabled(iso);
    const current = focused();
    if (current && reachable(current)) return current;
    const selected = value();
    if (selected && reachable(selected)) return selected;
    if (reachable(today)) return today;
    return weeks().flat().map(toISO).find(reachable) ?? `${month()}-01`;
  });

  return (
    <div class={cls("so-calendar", props.class)} data-density={props.density} {...others}>
      <div class="so-calendar__header">
        <button
          type="button"
          class="so-calendar__nav"
          aria-label={props.previousLabel ?? "Previous month"}
          onClick={() => goToMonth(addMonths(month(), -1))}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="15 6 9 12 15 18" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <span class="so-calendar__title" aria-live="polite">
          {monthLabel()}
        </span>
        <button
          type="button"
          class="so-calendar__nav"
          aria-label={props.nextLabel ?? "Next month"}
          onClick={() => goToMonth(addMonths(month(), 1))}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="9 6 15 12 9 18" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <div class="so-calendar__grid" role="grid" aria-label={props.label}>
        <div class="so-calendar__weekdays" role="row">
          <For each={weekdays()}>
            {(name) => (
              <span class="so-calendar__weekday" role="columnheader">
                {name}
              </span>
            )}
          </For>
        </div>
        <div class="so-calendar__days" role="rowgroup" ref={grid} onMouseLeave={() => setHovered(undefined)}>
          <For each={weeks()}>
            {(week) => (
              <div class="so-calendar__week" role="row">
                <For each={week}>
                  {(utc) => {
                    const iso = toISO(utc);
                    return (
                      <button
                        type="button"
                        data-so-day={iso}
                        onFocus={() => setFocused(iso)}
                        onMouseEnter={() => setHovered(iso)}
                        class={cls(
                          "so-calendar__day",
                          isOutside(utc) && "so-calendar__day--outside",
                          iso === today && "so-calendar__day--today",
                          (iso === value() || isRangeEnd(iso)) && "so-calendar__day--selected",
                          isInRange(iso) && "so-calendar__day--in-range",
                        )}
                        role="gridcell"
                        aria-selected={isSelected(iso) ? "true" : "false"}
                        aria-current={iso === today ? "date" : undefined}
                        disabled={isDisabled(iso)}
                        tabindex={iso === tabStop() ? 0 : -1}
                        onClick={() => select(iso)}
                        onKeyDown={(e) => handleKeyDown(iso, e)}
                      >
                        {new Date(utc).getUTCDate()}
                      </button>
                    );
                  }}
                </For>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
