import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createValue } from "./core/createValue";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { TextFieldInput } from "./TextField";

/** Native input attributes minus the ones this component owns; onKeyDown runs the search on Enter. */
type SearchAttributes = Omit<
  JSX.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onInput" | "onKeyDown" | "type" | "size" | "class" | "disabled"
>;

export interface SearchFieldProps extends InteractiveProps, SearchAttributes {
  value?: string | undefined;
  onInput?: ((value: string) => void) | undefined;
  /** Called when Enter is pressed */
  onSearch?: ((value: string) => void) | undefined;
  /** Called when the clear button is pressed; also fires onInput("") */
  onClear?: (() => void) | undefined;
  /** Accessible label for the clear button (default: "Clear search") */
  clearLabel?: string | undefined;
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

function SearchControl(props: SearchFieldProps) {
  const others = omit(props, "value", "onInput", "onSearch", "onClear", "clearLabel", "class");

  const [value, setValue] = createValue(props);
  let inputRef: HTMLInputElement | undefined;

  function handleInput(next: string): void {
    setValue(next);
    props.onInput?.(next);
  }

  function handleKeyDown(e: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
    // keyCode 229 is how Safari delivers the Enter that confirms an IME composition.
    if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
    props.onSearch?.(e.currentTarget.value);
  }

  function handleClear(): void {
    props.onClear?.();
    handleInput("");
    inputRef?.focus();
  }

  return (
    <div class={cls("so-search-field", props.class)}>
      <svg
        class="so-search-field__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 5 5" />
      </svg>
      <TextFieldInput
        {...others}
        ref={(el) => (inputRef = el)}
        class="so-search-field__input"
        type="text"
        value={value()}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
      />
      <Show when={value()}>
        <button
          type="button"
          class="so-search-field__clear"
          disabled={others.disabled}
          aria-label={props.clearLabel ?? "Clear search"}
          onClick={handleClear}
        >
          &#x2715;
        </button>
      </Show>
    </div>
  );
}

export function SearchField(props: SearchFieldProps) {
  const control = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={<SearchControl {...control} required={props.required} class={props.class} density={props.density} />}
    >
      {(label) => (
        <FormField
          label={label()}
          id={control.id || undefined}
          error={props.error}
          hint={props.hint}
          required={props.required || undefined}
          class={props.class}
          density={props.density}
        >
          <SearchControl {...control} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
