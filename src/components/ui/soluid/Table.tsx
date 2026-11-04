import { createMemo, For, Show, splitProps } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { CommonProps, TextAlign } from "./core/types";
import { cls } from "./core/utils";

export type SortDirection = "asc" | "desc";

export interface Column<T> {
  key: string;
  header: string;
  width?: string | undefined;
  sortable?: boolean | undefined;
  align?: TextAlign | undefined;
  /** Keeps the column's text on one line, so a narrow table scrolls sideways instead of wrapping. */
  nowrap?: boolean | undefined;
  /** Pins the column to the end edge while the rest of the table scrolls, such as a column of row actions. */
  sticky?: "end" | undefined;
  render?: ((value: unknown, row: T) => JSX.Element) | undefined;
}

export interface TableProps<T> extends CommonProps {
  columns: Column<T>[];
  /**
   * Rows are keyed by object identity: a row whose object is replaced is built
   * again, and takes focus with it. Keep the objects stable (a store with
   * `reconcile`) to preserve the row.
   */
  data: T[];
  sortKey?: string | undefined;
  sortDirection?: SortDirection | undefined;
  onSort?: ((key: string, direction: SortDirection) => void) | undefined;
  selectable?: boolean | undefined;
  selectedKeys?: Set<string> | undefined;
  onSelect?: ((keys: Set<string>) => void) | undefined;
  /** Identifies a row in `selectedKeys`. It does not key the rendering. */
  rowKey?: ((row: T) => string) | undefined;
  /** Accessible label for the select-all checkbox (default: "Select all rows") */
  selectAllLabel?: string | undefined;
  /** Accessible label for a row checkbox (default: `Select row {key}`) */
  selectRowLabel?: ((row: T, index: number) => string) | undefined;
}

// onSelect is omitted because TableProps redefines it with the selected keys.
export function Table<T>(props: TableProps<T> & Omit<JSX.HTMLAttributes<HTMLDivElement>, "onSelect">) {
  const [local, others] = splitProps(props, [
    "class",
    "density",
    "columns",
    "data",
    "sortKey",
    "sortDirection",
    "onSort",
    "selectable",
    "selectedKeys",
    "onSelect",
    "rowKey",
    "selectAllLabel",
    "selectRowLabel",
    "aria-label",
    "aria-labelledby",
  ]);

  const cellClass = (col: Column<T>) =>
    cls(
      "so-table__cell",
      col.align && `so-table__cell--${col.align}`,
      col.nowrap && "so-table__cell--nowrap",
      col.sticky && `so-table__cell--sticky-${col.sticky}`,
    );

  function getRowKey(row: T, index: number): string {
    if (local.rowKey) return local.rowKey(row);
    return String(index);
  }

  function getRowLabel(row: T, index: number): string {
    return local.selectRowLabel?.(row, index) ?? `Select row ${getRowKey(row, index)}`;
  }

  function handleSort(key: string): void {
    if (!local.onSort) return;
    const nextDirection = local.sortKey === key && local.sortDirection === "asc" ? "desc" : "asc";
    local.onSort(key, nextDirection);
  }

  const allSelected = createMemo(() => {
    if (!local.selectable || !local.selectedKeys || local.data.length === 0) {
      return false;
    }
    return local.data.every((row, i) => local.selectedKeys?.has(getRowKey(row, i)));
  });

  function handleSelectAll(): void {
    if (!local.onSelect) return;
    if (allSelected()) {
      local.onSelect(new Set());
    } else {
      const keys = new Set(local.data.map((row, i) => getRowKey(row, i)));
      local.onSelect(keys);
    }
  }

  function handleSelectRow(key: string): void {
    if (!local.onSelect) return;
    const next = new Set(local.selectedKeys);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    local.onSelect(next);
  }

  return (
    <div class={cls("so-table-wrapper", local.class)} data-density={local.density} {...others}>
      <table class="so-table" aria-label={local["aria-label"]} aria-labelledby={local["aria-labelledby"]}>
        <thead>
          <tr class="so-table__row so-table__row--header">
            <Show when={local.selectable}>
              <th class="so-table__cell so-table__cell--checkbox">
                <input
                  type="checkbox"
                  checked={allSelected()}
                  onChange={handleSelectAll}
                  aria-label={local.selectAllLabel ?? "Select all rows"}
                />
              </th>
            </Show>
            <For each={local.columns}>
              {(col) => (
                <th
                  class={cls(cellClass(col), "so-table__header")}
                  scope="col"
                  style={{ width: col.width }}
                  aria-sort={
                    local.sortKey === col.key ? (local.sortDirection === "asc" ? "ascending" : "descending") : undefined
                  }
                >
                  <Show when={col.sortable} fallback={col.header}>
                    <button type="button" class="so-table__sort-button" onClick={() => handleSort(col.key)}>
                      {col.header}
                      <span
                        class={cls(
                          "so-table__sort-icon",
                          local.sortKey === col.key && `so-table__sort-icon--${local.sortDirection}`,
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </Show>
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={local.data}>
            {(row, i) => {
              // A memo: the row class, its checkbox and its label all read it.
              const key = createMemo(() => getRowKey(row, i()));
              return (
                <tr class={cls("so-table__row", local.selectedKeys?.has(key()) && "so-table__row--selected")}>
                  <Show when={local.selectable}>
                    <td class="so-table__cell so-table__cell--checkbox">
                      <input
                        type="checkbox"
                        checked={local.selectedKeys?.has(key()) ?? false}
                        onChange={() => handleSelectRow(key())}
                        aria-label={getRowLabel(row, i())}
                      />
                    </td>
                  </Show>
                  <For each={local.columns}>
                    {(col) => (
                      <td class={cellClass(col)}>
                        {col.render
                          ? col.render(row[col.key as keyof T], row)
                          : (row[col.key as keyof T] as JSX.Element)}
                      </td>
                    )}
                  </For>
                </tr>
              );
            }}
          </For>
        </tbody>
      </table>
    </div>
  );
}
