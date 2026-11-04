import { For, splitProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps } from "./core/types";
import { cls } from "./core/utils";

export type DescriptionListColumns = 1 | 2;

export interface DescriptionListProps extends CommonProps {
  items: Array<{ term: string; description: JSX.Element }>;
  columns?: DescriptionListColumns | undefined;
}

export function DescriptionList(props: DescriptionListProps & JSX.HTMLAttributes<HTMLDListElement>) {
  const [local, others] = splitProps(props, ["class", "density", "items", "columns"]);

  return (
    <dl
      class={cls("so-description-list", (local.columns ?? 1) === 2 && "so-description-list--2col", local.class)}
      data-density={local.density}
      {...others}
    >
      <For each={local.items}>
        {(item) => (
          <>
            <dt class="so-description-list__term">{item.term}</dt>
            <dd class="so-description-list__detail">{item.description}</dd>
          </>
        )}
      </For>
    </dl>
  );
}
