import { createEffect, createSignal } from "solid-js";
import type { Accessor } from "solid-js";

/**
 * The value a form control shows: the caller's when `value` is not
 * `undefined`, else the last one picked.
 *
 * The last pick is dropped once the caller passes a value, so a caller that
 * later clears the field with `undefined` gets an empty field, not that pick.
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
  return [() => props.value ?? own(), (value) => void setOwn(() => value)];
}
