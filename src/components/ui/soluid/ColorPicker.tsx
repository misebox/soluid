import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom";
import { createEffect, createSignal, createUniqueId, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { claimEscape, getFocusableElements, isInsideNewerLayer, takeEscape } from "./core/createFocusTrap";
import { createValue } from "./core/createValue";
import type { InteractiveProps } from "./core/types";
import { cls } from "./core/utils";
import { FormField } from "./FormField";
import { useFormField } from "./FormFieldContext";
import { VisuallyHidden } from "./VisuallyHidden";

const DEFAULT_SWATCHES = [
  "#0f172a",
  "#64748b",
  "#ef4444",
  "#f59e0b",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#ffffff",
];

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Native button attributes minus the ones this component owns. */
type TriggerAttributes = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "onClick" | "type" | "class" | "size" | "value" | "disabled"
>;

/** Colours are `#rrggbb`, the form `<input type="color">` accepts. */
export interface ColorPickerControlProps extends InteractiveProps, TriggerAttributes {
  value?: string | undefined;
  /** Submitted through a visually hidden text input, since the trigger is a button; `required` applies to it */
  name?: string | undefined;
  onChange?: ((value: string) => void) | undefined;
  /** Preset colours offered in the panel */
  swatches?: string[] | undefined;
  required?: boolean | undefined;
  id?: string | undefined;
  /** Accessible label for the panel */
  panelLabel?: string | undefined;
  /** Accessible label for a preset, given its hex value */
  swatchLabel?: ((color: string) => string) | undefined;
  /** Label for the native colour input inside the panel */
  customLabel?: string | undefined;
  /** Label for the hex text field inside the panel */
  hexLabel?: string | undefined;
}

export interface ColorPickerProps extends ColorPickerControlProps {
  label?: string | undefined;
  error?: string | undefined;
  hint?: string | undefined;
}

export function ColorPickerControl(props: ColorPickerControlProps) {
  const others = omit(
    props,
    "value",
    "onChange",
    "swatches",
    "size",
    "class",
    "density",
    "id",
    "disabled",
    "required",
    "name",
    "panelLabel",
    "swatchLabel",
    "customLabel",
    "hexLabel",
  );

  const ctx = useFormField();
  const panelId = `so-color-picker-${createUniqueId()}`;

  const [open, setOpen] = createSignal(false);
  // Kept apart from `value` so a half-typed hex does not fire onChange.
  const [draft, setDraft] = createSignal<string | null>(null);

  let triggerRef: HTMLButtonElement | undefined;
  const [panelRef, setPanelRef] = createSignal<HTMLDivElement | undefined>(undefined, { ownedWrite: true });

  const [value, setValue] = createValue(props);
  const color = () => value() ?? "#000000";
  const swatches = () => props.swatches ?? DEFAULT_SWATCHES;

  function close(): void {
    setOpen(false);
    setDraft(null);
    triggerRef?.focus();
  }

  function commit(next: string): void {
    setValue(next);
    props.onChange?.(next);
  }

  function handleHexInput(text: string): void {
    setDraft(text);
    if (HEX.test(text)) commit(text.toLowerCase());
  }

  function updatePosition(panel: HTMLDivElement): void {
    if (!triggerRef) return;
    computePosition(triggerRef, panel, {
      placement: "bottom-start",
      middleware: [offset(4), flip(), shift({ padding: 8 })],
    }).then(({ x, y }) => {
      panel.style.left = `${x}px`;
      panel.style.top = `${y}px`;
      // Until this runs the panel sits at the document origin, so the CSS keeps
      // it hidden and nothing can focus or measure it there.
      const firstPlacement = panel.dataset.soPlaced === undefined;
      panel.dataset.soPlaced = "";
      if (firstPlacement) focusPanel(panel);
    });
  }

  // The panel lives at the end of the document, outside the Tab order, so
  // focus is moved in by hand: the first control, else the panel itself.
  function focusPanel(panel: HTMLElement): void {
    (getFocusableElements(panel)[0] ?? panel).focus();
  }

  createEffect(
    () => [open(), panelRef()] as const,
    ([isOpen, panel]) => {
      if (!isOpen || !triggerRef || !panel) return;
      return autoUpdate(triggerRef, panel, () => updatePosition(panel));
    },
  );

  function handleKeyDown(e: KeyboardEvent): void {
    if (e.key === "Escape") {
      if (takeEscape(panelId, e)) close();
      return;
    }
    if (e.key !== "Tab") return;

    const panel = panelRef();
    const active = document.activeElement;
    if (!panel || !(active instanceof HTMLElement)) return;

    if (active === triggerRef && !e.shiftKey) {
      e.preventDefault();
      focusPanel(panel);
      return;
    }
    if (!panel.contains(active)) return;

    const items = getFocusableElements(panel);
    const atEdge = e.shiftKey ? active === items[0] : active === items[items.length - 1];
    if (!atEdge && items.length > 0) return;
    // Leaving the panel: close it and carry on from the trigger.
    if (e.shiftKey) e.preventDefault();
    close();
  }

  function handleClickOutside(e: MouseEvent): void {
    const target = e.target as Node;
    if (triggerRef?.contains(target)) return;
    if (panelRef()?.contains(target)) return;
    if (isInsideNewerLayer(panelId, e)) return;
    setOpen(false);
    setDraft(null);
  }

  createEffect(
    () => [open(), panelRef()] as const,
    ([isOpen, panel]) => {
      if (!isOpen) return;
      document.addEventListener("pointerdown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
      const releaseEscape = claimEscape(panelId, panel, triggerRef);
      return () => {
        releaseEscape();
        document.removeEventListener("pointerdown", handleClickOutside);
        document.removeEventListener("keydown", handleKeyDown);
      };
    },
  );

  // Disabled while open: drop the panel, or it keeps taking picks.
  createEffect(
    () => props.disabled,
    (disabled) => {
      if (!disabled) return;
      setOpen(false);
      setDraft(null);
    },
  );

  return (
    <div
      class={cls("so-color-picker", `so-color-picker--${props.size ?? "md"}`, props.class)}
      data-density={props.density}
    >
      {/* The trigger is a button, so the form needs its own field to submit; a
          text input rather than hidden so `required` takes part in validation. */}
      <Show when={props.name}>
        {(name) => (
          <VisuallyHidden>
            <input
              type="text"
              tabindex={-1}
              aria-hidden="true"
              name={name()}
              value={value() ?? ""}
              required={props.required}
              disabled={props.disabled}
              onInput={(e) => (e.currentTarget.value = value() ?? "")}
            />
          </VisuallyHidden>
        )}
      </Show>
      <button
        {...others}
        ref={triggerRef}
        type="button"
        id={ctx?.id ?? props.id}
        class="so-color-picker__trigger"
        // A combobox like the TimePicker trigger: a plain button may carry neither
        // aria-required nor an active descendant.
        role="combobox"
        disabled={props.disabled}
        aria-required={props.required ? "true" : undefined}
        aria-haspopup="dialog"
        aria-expanded={open() ? "true" : "false"}
        aria-controls={open() ? panelId : undefined}
        aria-invalid={ctx?.hasError ? "true" : undefined}
        aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.hintId}
        onClick={() => setOpen(!open())}
      >
        <span class="so-color-picker__preview" style={{ "background-color": color() }} aria-hidden="true" />
        <span class="so-color-picker__hex">{color()}</span>
      </button>

      <Show when={open()}>
        <Portal>
          <div
            ref={setPanelRef}
            id={panelId}
            class="so-color-picker__panel"
            role="dialog"
            tabindex={-1}
            aria-label={props.panelLabel ?? "Choose a colour"}
          >
            <div class="so-color-picker__swatches">
              <For each={swatches()}>
                {(swatch) => (
                  <button
                    type="button"
                    class={cls(
                      "so-color-picker__swatch",
                      swatch?.toLowerCase() === color().toLowerCase() && "so-color-picker__swatch--selected",
                    )}
                    style={{ "background-color": swatch }}
                    aria-label={props.swatchLabel?.(swatch) ?? swatch}
                    aria-pressed={swatch?.toLowerCase() === color().toLowerCase() ? "true" : "false"}
                    onClick={() => {
                      commit(swatch?.toLowerCase());
                      close();
                    }}
                  />
                )}
              </For>
            </div>

            <label class="so-color-picker__field">
              <span class="so-color-picker__field-label">{props.customLabel ?? "Custom"}</span>
              <input
                class="so-color-picker__native"
                type="color"
                value={color()}
                onInput={(e) => commit(e.currentTarget.value)}
              />
            </label>

            <label class="so-color-picker__field">
              <span class="so-color-picker__field-label">{props.hexLabel ?? "Hex"}</span>
              <input
                class="so-color-picker__hex-input"
                type="text"
                inputmode="text"
                spellcheck={false}
                maxlength={7}
                value={draft() ?? color()}
                onInput={(e) => handleHexInput(e.currentTarget.value)}
                onBlur={() => setDraft(null)}
              />
            </label>
          </div>
        </Portal>
      </Show>
    </div>
  );
}

export function ColorPicker(props: ColorPickerProps) {
  const control = omit(props, "label", "error", "hint", "required", "class", "density");

  return (
    <Show
      when={props.label}
      fallback={
        <ColorPickerControl {...control} required={props.required} class={props.class} density={props.density} />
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
          <ColorPickerControl {...control} required={props.required} />
        </FormField>
      )}
    </Show>
  );
}
