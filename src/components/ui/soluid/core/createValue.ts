import { createSignal } from "solid-js";
import type { Accessor } from "solid-js";

/**
 * The value a form control shows: the caller's when `value` is passed, else
 * the last one picked.
 *
 * What counts is whether the prop is there, not what it holds: a caller clears
 * a field with `value={undefined}`, which must not bring the last pick back.
 */
export function createValue<T extends string | number | string[]>(props: {
  value?: T | undefined;
}): [value: Accessor<T | undefined>, setOwn: (value: T) => void] {
  const [own, setOwn] = createSignal<T | undefined>(undefined);
  return [() => ("value" in props ? props.value : own()), (value) => void setOwn(() => value)];
}
