import { createMemo, createSignal, For, omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Checkbox } from "./Checkbox";
import { Skeleton } from "./Skeleton";
import type { Column, SortDirection } from "./Table";
import type { CommonProps } from "./core/types";
import { cls, mergeStyle } from "./core/utils";

export interface DataTableColumn<T> extends Column<T> {
  /** Orders two rows for this column (default: compares the cell values, numbers numerically). */
  compare?: ((a: T, b: T) => number) | undefined;
}

export interface DataTableSort {
  key: string;
  direction: SortDirection;
}

export interface DataTableProps<T> extends CommonProps {
  columns: DataTableColumn<T>[];
  rows: T[];
  /** Identifies a row in `selected`. */
  rowKey: (row: T) => string;
  /** Sort state; `null` means unsorted. Leave it out to let the table keep its own. */
  sort?: DataTableSort | null | undefined;
  onSortChange?: ((sort: DataTableSort | null) => void) | undefined;
  /** Adds a checkbox column for row selection. */
  selectable?: boolean | undefined;
  /** Keys of the selected rows. Leave it out to let the table keep its own. */
  selected?: Set<string> | undefined;
  onSelectionChange?: ((keys: Set<string>) => void) | undefined;
  /** Replaces the rows with placeholders and marks the table busy. */
  loading?: boolean | undefined;
  /** Shown when there are no rows (default: "No data"). */
  empty?: JSX.Element | undefined;
  /** Limits the height; the body scrolls under a fixed header. Any CSS length. */
  maxHeight?: string | undefined;
  /** Accessible label for the select-all checkbox (default: "Select all rows") */
  selectAllLabel?: string | undefined;
  /** Accessible label for a row checkbox (default: `Select row {key}`) */
  selectRowLabel?: ((row: T) => string) | undefined;
}

const LOADING_ROWS = [0, 1, 2];

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true });
}

// The sort order a header click steps through.
function nextSort(current: DataTableSort | null, key: string): DataTableSort | null {
  if (current?.key !== key) return { key, direction: "asc" };
  if (current.direction === "asc") return { key, direction: "desc" };
  return null;
}

export function DataTable<T>(props: DataTableProps<T> & JSX.HTMLAttributes<HTMLDivElement>) {
  const others = omit(
    props,
    "class",
    "density",
    "style",
    "columns",
    "rows",
    "rowKey",
    "sort",
    "onSortChange",
    "selectable",
    "selected",
    "onSelectionChange",
    "loading",
    "empty",
    "maxHeight",
    "selectAllLabel",
    "selectRowLabel",
    "aria-label",
    "aria-labelledby",
  );

  // Own state for a table rendered without `sort` or `selected`.
  const [internalSort, setInternalSort] = createSignal<DataTableSort | null>(null);
  const [internalSelected, setInternalSelected] = createSignal<Set<string>>(new Set());

  const sort = () => (props.sort === undefined ? internalSort() : props.sort);
  const selected = () => props.selected ?? internalSelected();

  const sortedRows = createMemo(() => {
    const current = sort();
    const column = current && props.columns.find((col) => col.key === current.key);
    if (!current || !column) return props.rows;
    const key = column.key as keyof T;
    const compare = column.compare ?? ((a: T, b: T) => compareValues(a[key], b[key]));
    const sign = current.direction === "asc" ? 1 : -1;
    return [...props.rows].sort((a, b) => sign * compare(a, b));
  });

  const selectedCount = createMemo(() => props.rows.filter((row) => selected().has(props.rowKey(row))).length);
  const allSelected = () => props.rows.length > 0 && selectedCount() === props.rows.length;

  function changeSort(key: string): void {
    const next = nextSort(sort(), key);
    // Own state only while the caller keeps none, so a caller that later lets
    // go does not bring back a stale sort or selection.
    if (props.sort === undefined) setInternalSort(next);
    props.onSortChange?.(next);
  }

  function changeSelection(next: Set<string>): void {
    if (props.selected === undefined) setInternalSelected(next);
    props.onSelectionChange?.(next);
  }

  function toggleAll(): void {
    changeSelection(allSelected() ? new Set() : new Set(props.rows.map((row) => props.rowKey(row))));
  }

  function toggleRow(key: string): void {
    const next = new Set(selected());
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    changeSelection(next);
  }

  const columnCount = () => props.columns.length + (props.selectable ? 1 : 0);

  const cellClass = (col: Column<T>) =>
    cls(
      "so-table__cell",
      col.align && `so-table__cell--${col.align}`,
      col.nowrap && "so-table__cell--nowrap",
      col.sticky && `so-table__cell--sticky-${col.sticky}`,
    );

  const ariaSort = (key: string) => {
    const current = sort();
    if (current?.key !== key) return undefined;
    return current.direction === "asc" ? "ascending" : "descending";
  };

  return (
    <div
      class={cls("so-table-wrapper", "so-data-table", props.class)}
      data-density={props.density}
      {...others}
      style={mergeStyle({ "max-height": props.maxHeight }, props.style)}
    >
      <table
        class="so-table"
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-busy={props.loading ? "true" : undefined}
      >
        <thead>
          <tr class="so-table__row so-table__row--header">
            <Show when={props.selectable}>
              <th class="so-table__cell so-data-table__select" scope="col">
                <Checkbox
                  size="sm"
                  checked={allSelected()}
                  indeterminate={selectedCount() > 0 && !allSelected()}
                  disabled={props.loading || props.rows.length === 0}
                  onChange={toggleAll}
                  aria-label={props.selectAllLabel ?? "Select all rows"}
                />
              </th>
            </Show>
            <For each={props.columns}>
              {(col) => (
                <th
                  class={cls(cellClass(col), "so-table__header")}
                  scope="col"
                  style={{ width: col.width }}
                  aria-sort={ariaSort(col.key)}
                >
                  <Show when={col.sortable} fallback={col.header}>
                    <button type="button" class="so-table__sort-button" onClick={() => changeSort(col.key)}>
                      {col.header}
                      <span
                        class={cls(
                          "so-table__sort-icon",
                          sort()?.key === col.key && `so-table__sort-icon--${sort()?.direction}`,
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
          <Show
            when={!props.loading}
            fallback={
              <For each={LOADING_ROWS}>
                {() => (
                  <tr class="so-table__row so-data-table__placeholder">
                    <Show when={props.selectable}>
                      <td class="so-table__cell so-data-table__select" />
                    </Show>
                    <For each={props.columns}>
                      {(col) => (
                        <td class={cellClass(col)}>
                          <Skeleton />
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            }
          >
            <For
              each={sortedRows()}
              fallback={
                <tr class="so-table__row so-data-table__placeholder">
                  <td class="so-table__cell so-data-table__empty" colspan={columnCount()}>
                    <Show when={props.empty} fallback="No data">
                      {(empty) => empty()}
                    </Show>
                  </td>
                </tr>
              }
            >
              {(row) => {
                // A memo: the row class, its checkbox and its label all read it.
                const key = createMemo(() => props.rowKey(row));
                const isSelected = () => selected().has(key());
                return (
                  <tr class={cls("so-table__row", isSelected() && "so-table__row--selected")}>
                    <Show when={props.selectable}>
                      <td class="so-table__cell so-data-table__select">
                        <Checkbox
                          size="sm"
                          checked={isSelected()}
                          onChange={() => toggleRow(key())}
                          aria-label={props.selectRowLabel?.(row) ?? `Select row ${key()}`}
                        />
                      </td>
                    </Show>
                    <For each={props.columns}>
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
          </Show>
        </tbody>
      </table>
    </div>
  );
}
