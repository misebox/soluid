import { createContext, createMemo, createSignal, createUniqueId, omit, onCleanup, Show, useContext } from "solid-js";
import type { Accessor } from "solid-js";
import type { JSX } from "@solidjs/web";
import { isServer } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

interface TabRecord {
  value: () => string;
  disabled: () => boolean | undefined;
}

interface TabsContextValue {
  value: Accessor<string>;
  onChange: (value: string) => void;
  baseId: string;
  register: (tab: TabRecord) => void;
  /** Value of the one tab the Tab key lands on */
  tabStop: Accessor<string | undefined>;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error("Tab components must be used within <Tabs>");
  }
  return ctx;
}

export interface TabsProps extends CommonProps {
  value: string;
  onChange: (value: string) => void;
  children: JSX.Element;
}

export interface TabListProps {
  class?: string | undefined;
  children: JSX.Element;
}

export interface TabProps {
  value: string;
  disabled?: boolean | undefined;
  class?: string | undefined;
  children: JSX.Element;
}

export interface TabPanelProps {
  value: string;
  class?: string | undefined;
  children: JSX.Element;
}

/** Native button attributes minus the tab semantics this component owns. */
type TabAttributes = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "role" | "id" | "aria-selected" | "aria-controls" | "onClick" | "tabindex"
>;

// onChange is omitted because TabsProps redefines it with the tab value.
export function Tabs(props: TabsProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange">) {
  const others = omit(props, "class", "density", "value", "onChange", "children");

  const baseId = `so-tabs-${createUniqueId()}`;

  // Tabs register from their component bodies, which are owned scopes.
  const [tabs, setTabs] = createSignal<TabRecord[]>([], { ownedWrite: true });

  // The selected tab, unless it cannot take focus; then the first enabled one,
  // so the list stays reachable by keyboard. A memo because every tab reads it.
  const clientTabStop = createMemo(() => {
    const enabled = tabs().filter((tab) => !tab.disabled());
    const selected = enabled.find((tab) => tab.value() === props.value);
    return selected ? selected.value() : enabled[0]?.value();
  });
  // On the server a memo is evaluated once, before any Tab has registered, so
  // every tab would render tabindex="-1"; there the selected value is assumed
  // to exist, since tabs register one at a time.
  const tabStop = () => (isServer ? props.value : clientTabStop());

  const context: TabsContextValue = {
    value: () => props.value,
    onChange: (v: string) => props.onChange(v),
    baseId,
    register(tab) {
      setTabs((list) => [...list, tab]);
      onCleanup(() => setTabs((list) => list.filter((it) => it !== tab)));
    },
    tabStop,
  };

  return (
    <TabsContext value={context}>
      <div class={cls("so-tabs", props.class)} data-density={props.density} {...others}>
        {props.children}
      </div>
    </TabsContext>
  );
}

export function TabList(
  props: TabListProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "role" | "aria-orientation" | "onKeyDown">,
) {
  const others = omit(props, "class", "children");

  function handleKeyDown(e: KeyboardEvent) {
    const target = e.currentTarget as HTMLElement;
    const tabs = Array.from(target.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    if (tabs.length === 0) return;

    const current = document.activeElement as HTMLElement;
    const idx = tabs.indexOf(current as HTMLButtonElement);
    if (idx === -1) return;

    let next: number | undefined;
    if (e.key === "ArrowRight") {
      next = (idx + 1) % tabs.length;
    } else if (e.key === "ArrowLeft") {
      next = (idx - 1 + tabs.length) % tabs.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = tabs.length - 1;
    }

    if (next != null) {
      e.preventDefault();
      tabs[next]?.focus();
      tabs[next]?.click();
    }
  }

  return (
    <div
      class={cls("so-tab-list", props.class)}
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={handleKeyDown}
      {...others}
    >
      {props.children}
    </div>
  );
}

export function Tab(props: TabProps & TabAttributes) {
  const others = omit(props, "value", "disabled", "class", "children");

  const ctx = useTabsContext();
  ctx.register({ value: () => props.value, disabled: () => props.disabled });

  return (
    <button
      type="button"
      class={cls("so-tab", ctx.value() === props.value && "so-tab--active", props.class)}
      role="tab"
      id={`${ctx.baseId}-tab-${props.value}`}
      aria-selected={ctx.value() === props.value ? "true" : "false"}
      aria-controls={`${ctx.baseId}-panel-${props.value}`}
      disabled={props.disabled}
      onClick={() => {
        if (!props.disabled) {
          ctx.onChange(props.value);
        }
      }}
      tabindex={ctx.tabStop() === props.value ? 0 : -1}
      {...others}
    >
      {props.children}
    </button>
  );
}

export function TabPanel(
  props: TabPanelProps & Omit<JSX.HTMLAttributes<HTMLDivElement>, "role" | "id" | "aria-labelledby">,
) {
  const others = omit(props, "value", "class", "children");
  const ctx = useTabsContext();

  return (
    <Show when={ctx.value() === props.value}>
      <div
        class={cls("so-tab-panel", props.class)}
        role="tabpanel"
        id={`${ctx.baseId}-panel-${props.value}`}
        aria-labelledby={`${ctx.baseId}-tab-${props.value}`}
        {...others}
      >
        {props.children}
      </div>
    </Show>
  );
}
