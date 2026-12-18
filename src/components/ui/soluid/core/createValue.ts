import { createEffect, createSignal } from "solid-js";
import type { Accessor } from "solid-js";

/**
 * The value a form control shows: the caller's when `value` is not
 * `undefined`, else the last one picked.
 *
 * A pick is kept only while the caller passes no value, and dropped once it
 * passes one, so a caller that later clears the field with `undefined` gets an
 * empty field, not a stale pick.
 */
export function createValue<T extends string | number | string[]>(props: {
  value?: T | undefined;
}): [value: Accessor<T | undefined>, setOwn: (value: T) => void] {
  const [own, setOwn] = createSignal<T | undefined>(undefined);
  createEffect(
    () => props.value,
    (value) => {
      if (value !== undefined) setOwn(undefined);
    },
  );
  return [
    () => props.value ?? own(),
    (value) => {
      if (props.value === undefined) setOwn(() => value);
    },
  ];
}
