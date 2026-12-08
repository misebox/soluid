/**
 * Solid 1.x adapter. The components are written for Solid 2; on a Solid 1
 * project the CLI points their `solid-js` and `@solidjs/web` imports at this
 * file. Each export passes the 1.x API through or gives it the 2.0 shape.
 *
 * This file is type-checked against Solid 1, not against this repository's
 * Solid 2, so the root tsconfig excludes it.
 */
import {
  createContext as createContext1,
  createEffect as createEffect1,
  createSignal as createSignal1,
  For as For1,
  Index,
  onCleanup,
  onMount,
  splitProps,
  untrack,
} from "solid-js";
import type { Accessor, Context as Context1, JSX, Signal } from "solid-js";
import { createStore as createStore1, produce } from "solid-js/store";
import type { Store } from "solid-js/store";

export {
  children,
  createMemo,
  createRoot,
  createUniqueId,
  getOwner,
  onCleanup,
  runWithOwner,
  Show,
  untrack,
  useContext,
} from "solid-js";
export type { Accessor, JSX } from "solid-js";
export { Dynamic, isServer, Portal, render } from "solid-js/web";

/** Solid 1 applies writes at once, so there is never a queue to drain. */
export function flush(): void {}

// The constraint mirrors Solid 2's own: a props interface has no index signature.
export function omit<T extends Record<any, any>, K extends readonly (keyof T)[]>(props: T, ...keys: K) {
  return splitProps(props, keys)[1];
}

/**
 * Solid 2's split effect: `compute` tracks, `effect` runs untracked and only
 * when the computed value changes, and its returned cleanup runs before the
 * next run and on disposal. `defer` skips the first run.
 */
export function createEffect<T>(
  compute: (prev: T | undefined) => T,
  effect: (value: T, prev: T | undefined) => void | (() => void),
  options?: { defer?: boolean | undefined },
): void {
  let ran = false;
  let prev: T | undefined;
  let cleanup: void | (() => void);
  createEffect1(() => {
    const value = compute(prev);
    const first = !ran;
    if (!first && value === prev) return;
    const last = prev;
    ran = true;
    prev = value;
    if (first && options?.defer) return;
    untrack(() => {
      cleanup?.();
      cleanup = effect(value, last);
    });
  });
  onCleanup(() => cleanup?.());
}

/** Runs once after mount; a returned function runs on disposal. */
export function onSettled(fn: () => void | (() => void)): void {
  onMount(() => {
    const cleanup = fn();
    if (cleanup) onCleanup(cleanup);
  });
}

/** `ownedWrite` is Solid 2 only; Solid 1 allows writes from any owner. */
interface SignalOptions {
  ownedWrite?: boolean | undefined;
}

export function createSignal<T>(): Signal<T | undefined>;
export function createSignal<T>(value: T, options?: SignalOptions): Signal<T>;
export function createSignal<T>(value?: T): Signal<T | undefined> {
  return createSignal1(value);
}

/** Solid 2's `For` with `keyed={false}` is Solid 1's `Index`. */
type Each<T> = readonly T[] | undefined | null | false;

export function For<T, U extends JSX.Element>(props: {
  each: Each<T>;
  fallback?: JSX.Element;
  keyed: false;
  children: (item: Accessor<T>, index: number) => U;
}): JSX.Element;
export function For<T, U extends JSX.Element>(props: {
  each: Each<T>;
  fallback?: JSX.Element;
  keyed?: true;
  children: (item: T, index: Accessor<number>) => U;
}): JSX.Element;
export function For<T, U extends JSX.Element>(
  props:
    | { each: Each<T>; fallback?: JSX.Element; keyed: false; children: (item: Accessor<T>, index: number) => U }
    | { each: Each<T>; fallback?: JSX.Element; keyed?: true; children: (item: T, index: Accessor<number>) => U },
): JSX.Element {
  return props.keyed === false ? Index(props) : For1(props);
}

/** Solid 2 renders a context as its own provider: `<Context value={...}>`. */
export type Context<T> = Context1<T> & ((props: { value: T; children: JSX.Element }) => JSX.Element);

export function createContext<T>(defaultValue?: T): Context<T> {
  const context = createContext1<T>(defaultValue as T);
  const Provider = (props: { value: T; children: JSX.Element }): JSX.Element => context.Provider(props);
  return Object.assign(Provider, context);
}

/** Solid 2's store setter takes a function that mutates a draft. */
export function createStore<T extends object>(value: T): [Store<T>, (update: (draft: T) => void) => void] {
  const [store, setStore] = createStore1(value);
  return [store, (update) => setStore(produce(update))];
}
