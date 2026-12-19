import { createEffect, createMemo, createSignal, createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { takeEscape } from "./core/createFocusTrap";
import { createPopup } from "./core/createPopup";
import { createValue } from "./core/createValue";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";
import { Tag } from "./Tag";
import { VisuallyHidden } from "./VisuallyHidden";

export interface MultiSelectOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean | undefined;
}

/** Native input attributes minus the ones this component owns. */
type InputAttributes = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  | "value"
  | "name"
  | "onChange"
  | "onInput"
  | "onClick"
  | "onKeyDown"
  | "type"
  | "class"
  | "size"
  | "role"
  | "autocomplete"
  | "disabled"
  | "required"
>;

export interface MultiSelectControlProps<T extends string = string> extends InteractiveProps, InputAttributes {
  value?: T[] | undefined;
  /** Every selected value is submitted under this name through a hidden field */
  name?: string | undefined;
  onChange?: ((values: T[]) => void) | undefined;
  options: MultiSelectOption<T>[];
  placeholder?: string | undefined;
  required?: boolean | undefined;
  id?: string | undefined;
  /** Shown when the query matches nothing (default: "No results") */
  emptyLabel?: string | undefined;
  /** Overrides the default case-insensitive substring match */
  filter?: ((option: MultiSelectOption<T>, query: string) => boolean) | undefined;
  /** Accessible name of a chip's remove button (default: "Remove <label>") */
  removeLabel?: ((label: string) => string) | undefined;
}

export interface MultiSelectProps<T extends string = string> extends MultiSelectControlProps<T> {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

function defaultFilter<T extends string>(option: MultiSelectOption<T>, query: string): boolean {
  return option.label.toLowerCase().includes(query.toLowerCase());
}

export function MultiSelectControl<T extends string = string>(props: MultiSelectControlProps<T>) {
  const others = omit(
    props,
    "value",
    "name",
    "onChange",
    "options",
    "placeholder",
    "size",
    "class",
    "density",
    "id",
    "emptyLabel",
    "filter",
    "removeLabel",
    "disabled",
    "required",
  );

  const ctx = useFormField();
  const baseId = createUniqueId();
  const listId = `so-multi-select-list-${baseId}`;
  const optionId = (index: number) => `so-multi-select-option-${baseId}-${index}`;

  const [open, setOpen] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);

  let boxRef: HTMLDivElement | undefined;
  let inputRef: HTMLInputElement | undefined;
  const [, setListRef] = createPopup<HTMLUListElement>({
    id: listId,
    open,
    anchor: () => boxRef,
    listHeight: 240,
    onPressOutside: closeList,
  });

  const [value, setValue] = createValue(props);
  const values = () => value() ?? [];
  const isSelected = (option: MultiSelectOption<T>) => values().includes(option.value);
  const labelOf = (v: T) => props.options.find((option) => option.value === v)?.label ?? v;

  const matches = createMemo(() => {
    const q = query();
    if (!open() || q === "") return props.options;
    const match = props.filter ?? defaultFilter;
    return props.options.filter((option) => match(option, q));
  });

  const enabled = () => matches().filter((option) => !option.disabled);
  const hasList = () => open() && matches().length > 0;
  const firstEnabled = () =>
    Math.max(
      0,
      matches().findIndex((option) => !option.disabled),
    );

  function openList(): void {
    if (props.disabled) return;
    setQuery("");
    setActive(firstEnabled());
    setOpen(true);
  }

  // Options can be replaced while the list is open (async loading); the
  // highlight must still land on a row that exists.
  createEffect(
    () => [matches().length, active()] as const,
    ([length, index]) => {
      if (length > 0 && index >= length) setActive(firstEnabled());
    },
  );

  // Disabled while the list is open: drop it, or it keeps taking picks.
  createEffect(
    () => props.disabled,
    (disabled) => {
      if (disabled) closeList();
    },
  );

  function closeList(): void {
    setOpen(false);
    setQuery("");
  }

  function emit(next: T[]): void {
    setValue(next);
    props.onChange?.(next);
  }

  function toggle(option: MultiSelectOption<T> | undefined): void {
    if (!option || option.disabled || props.disabled) return;
    emit(isSelected(option) ? values().filter((v) => v !== option.value) : [...values(), option.value]);
    // The query has done its job once something is picked; the full list
    // comes back with the highlight still on the picked option.
    if (query() !== "") {
      setQuery("");
      setActive(props.options.indexOf(option));
    }
    inputRef?.focus();
  }

  function remove(v: T): void {
    if (props.disabled) return;
    emit(values().filter((other) => other !== v));
    inputRef?.focus();
  }

  function move(offsetBy: number): void {
    const list = matches();
    if (list.length === 0) return;
    let next = active();
    // Step over disabled options rather than landing on them.
    for (let i = 0; i < list.length; i++) {
      next = (next + offsetBy + list.length) % list.length;
      if (!list[next]?.disabled) break;
    }
    setActive(next);
  }

  function handleKeyDown(e: KeyboardEvent): void {
    // The Enter that confirms an IME composition is not a pick.
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open()) openList();
      else move(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (open()) move(-1);
    } else if (e.key === "Enter") {
      if (!open()) return;
      e.preventDefault();
      toggle(matches()[active()]);
    } else if (e.key === "Escape") {
      if (!open() || !takeEscape(listId, e)) return;
      closeList();
    } else if (e.key === "Tab") {
      closeList();
    } else if (e.key === "Backspace") {
      const last = values().at(-1);
      if (query() !== "" || last === undefined) return;
      e.preventDefault();
      remove(last);
    }
  }

  return (
    <div
      class={cls(
        "so-multi-select",
        `so-multi-select--${props.size ?? "md"}`,
        props.disabled && "so-multi-select--disabled",
        props.class,
      )}
      data-density={props.density}
    >
      <Show when={props.name}>
        {(name) => <For each={values()}>{(v) => <input type="hidden" name={name()} value={v} />}</For>}
      </Show>
      {/* A press on the empty part of the box goes to the input, as on a native field. */}
      <div
        ref={boxRef}
        class="so-multi-select__box"
        onMouseDown={(e) => {
          if (e.target !== e.currentTarget || props.disabled) return;
          e.preventDefault();
          inputRef?.focus();
          if (!open()) openList();
        }}
      >
        <For each={values()}>
          {(v) => (
            <Tag
              class="so-multi-select__chip"
              size="sm"
              onRemove={props.disabled ? undefined : () => remove(v)}
              removeLabel={(props.removeLabel ?? ((label: string) => `Remove ${label}`))(labelOf(v))}
            >
              {labelOf(v)}
            </Tag>
          )}
        </For>
        <input
          {...others}
          ref={inputRef}
          id={ctx?.id ?? props.id}
          class="so-multi-select__input"
          type="text"
          role="combobox"
          autocomplete="off"
          value={query()}
          placeholder={values().length === 0 ? props.placeholder : undefined}
          disabled={props.disabled}
          // The text box is empty once something is picked, so native validation
          // would block the form; it only asks while nothing is selected.
          required={props.required && values().length === 0}
          aria-required={props.required ? "true" : undefined}
          aria-expanded={hasList() ? "true" : "false"}
          aria-controls={hasList() ? listId : undefined}
          aria-activedescendant={hasList() ? optionId(active()) : undefined}
          aria-autocomplete="list"
          aria-invalid={ctx?.hasError ? "true" : undefined}
          aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
          onInput={(e) => {
            setQuery(e.currentTarget.value);
            setOpen(true);
            setActive(firstEnabled());
          }}
          // A click, not focus: a dialog handing the field focus must not pop
          // the list, and a click has to reopen it once the field already has focus.
          onClick={() => !open() && openList()}
          onKeyDown={handleKeyDown}
        />
      </div>
      <Show when={open()}>
        <Portal>
          <ul
            ref={setListRef}
            id={listId}
            class="so-multi-select__list"
            data-density={props.density}
            // An empty listbox is invalid ARIA; the live region announces that state instead.
            role={matches().length > 0 ? "listbox" : "presentation"}
            aria-multiselectable={matches().length > 0 ? "true" : undefined}
          >
            <Show
              when={matches().length > 0}
              fallback={
                <li class="so-multi-select__empty" role="presentation">
                  {props.emptyLabel ?? "No results"}
                </li>
              }
            >
              <For each={matches()}>
                {(option, i) => (
                  <li
                    id={optionId(i())}
                    class={cls(
                      "so-multi-select__option",
                      i() === active() && "so-multi-select__option--active",
                      option.disabled && "so-multi-select__option--disabled",
                    )}
                    role="option"
                    aria-selected={isSelected(option) ? "true" : "false"}
                    aria-disabled={option.disabled ? "true" : undefined}
                    // mousedown is prevented so the input keeps focus; the pick
                    // itself waits for click, so a touch scroll does not commit.
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggle(option)}
                    onMouseEnter={() => !option.disabled && setActive(i())}
                  >
                    <svg
                      class="so-multi-select__check"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    {option.label}
                  </li>
                )}
              </For>
            </Show>
          </ul>
        </Portal>
      </Show>
      <Show when={open() && enabled().length === 0}>
        <VisuallyHidden aria-live="polite">{props.emptyLabel ?? "No results"}</VisuallyHidden>
      </Show>
    </div>
  );
}

export function MultiSelect<T extends string = string>(props: MultiSelectProps<T>) {
  const control = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={
        <MultiSelectControl {...control} required={props.required} class={props.class} density={props.density} />
      }
    >
      {(label) => (
        <FormField
          label={label()}
          id={control.id}
          error={props.error}
          hint={props.hint}
          required={props.required}
          class={props.class}
          density={props.density}
        >
          <MultiSelectControl {...control} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
