// @vitest-environment jsdom
import { createSignal, flush } from "solid-js";
import type { JSX } from "@solidjs/web";
import { render } from "@solidjs/web";
import { afterEach, expect, it, vi } from "vitest";
import { DataTable } from "../components/ui/soluid/DataTable";
import type { DataTableColumn, DataTableSort } from "../components/ui/soluid/DataTable";
import { nth } from "./support";

let dispose: (() => void) | undefined;
let host: HTMLElement | undefined;

afterEach(() => {
  dispose?.();
  host?.remove();
  dispose = undefined;
  host = undefined;
});

function mount(node: () => JSX.Element) {
  host = document.createElement("div");
  document.body.append(host);
  dispose = render(node, host);
  return host;
}

interface Person {
  id: string;
  name: string;
  age: number;
}

const people: Person[] = [
  { id: "a", name: "Carol", age: 9 },
  { id: "b", name: "Alice", age: 30 },
  { id: "c", name: "Bob", age: 100 },
];

const columns: DataTableColumn<Person>[] = [
  { key: "name", header: "Name", sortable: true },
  { key: "age", header: "Age", sortable: true },
];

const names = (root: HTMLElement) =>
  [...root.querySelectorAll("tbody tr")].map((tr) => tr.querySelector("td:not(.so-data-table__select)")?.textContent);

const header = (root: HTMLElement, index: number) => nth(root.querySelectorAll<HTMLElement>("th[scope=col]"), index);

const checkboxes = (root: HTMLElement) => [...root.querySelectorAll<HTMLInputElement>("input[type=checkbox]")];

it("DataTable sorts on its own: ascending, descending, then unsorted", () => {
  const root = mount(() => <DataTable columns={columns} rows={people} rowKey={(row) => row.id} />);
  const name = header(root, 0);
  const button = name.querySelector("button");

  expect(name.getAttribute("aria-sort")).toBeNull();
  button?.click();
  expect(names(root)).toEqual(["Alice", "Bob", "Carol"]);
  expect(name.getAttribute("aria-sort")).toBe("ascending");
  button?.click();
  expect(names(root)).toEqual(["Carol", "Bob", "Alice"]);
  expect(name.getAttribute("aria-sort")).toBe("descending");
  button?.click();
  expect(names(root)).toEqual(["Carol", "Alice", "Bob"]);
  expect(name.getAttribute("aria-sort")).toBeNull();
});

it("DataTable compares numbers as numbers", () => {
  const root = mount(() => <DataTable columns={columns} rows={people} rowKey={(row) => row.id} />);
  header(root, 1).querySelector("button")?.click();

  expect(names(root)).toEqual(["Carol", "Alice", "Bob"]);
});

it("DataTable sorts by a column's compare", () => {
  const byLength: DataTableColumn<Person>[] = [
    { key: "name", header: "Name", sortable: true, compare: (a, b) => a.name.length - b.name.length },
  ];
  const root = mount(() => <DataTable columns={byLength} rows={people} rowKey={(row) => row.id} />);
  header(root, 0).querySelector("button")?.click();

  // Carol and Alice tie on length and keep their order.
  expect(names(root)).toEqual(["Bob", "Carol", "Alice"]);
});

it("DataTable follows a controlled sort and reports clicks", () => {
  const onSortChange = vi.fn();
  const [sort, setSort] = createSignal<DataTableSort | null>({ key: "age", direction: "desc" });
  const root = mount(() => (
    <DataTable columns={columns} rows={people} rowKey={(row) => row.id} sort={sort()} onSortChange={onSortChange} />
  ));

  expect(names(root)).toEqual(["Bob", "Alice", "Carol"]);
  header(root, 1).querySelector("button")?.click();
  expect(onSortChange).toHaveBeenLastCalledWith(null);
  // The parent did not apply it, so the order stays.
  expect(names(root)).toEqual(["Bob", "Alice", "Carol"]);

  setSort(null);
  flush();
  expect(names(root)).toEqual(["Carol", "Alice", "Bob"]);
});

it("DataTable selects rows on its own, with an indeterminate select-all", () => {
  const onSelectionChange = vi.fn();
  const root = mount(() => (
    <DataTable
      columns={columns}
      rows={people}
      rowKey={(row) => row.id}
      selectable
      onSelectionChange={onSelectionChange}
    />
  ));
  const [all, first] = checkboxes(root);

  first?.click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a"]));
  expect(all?.indeterminate).toBe(true);
  expect(all?.checked).toBe(false);
  expect(nth(root.querySelectorAll("tbody tr"), 0).classList).toContain("so-table__row--selected");

  all?.click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a", "b", "c"]));
  expect(all?.indeterminate).toBe(false);
  expect(all?.checked).toBe(true);

  all?.click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
  expect(checkboxes(root).some((box) => box.checked)).toBe(false);
});

it("DataTable keeps a controlled selection", () => {
  const onSelectionChange = vi.fn();
  const root = mount(() => (
    <DataTable
      columns={columns}
      rows={people}
      rowKey={(row) => row.id}
      selectable
      selected={new Set(["b"])}
      onSelectionChange={onSelectionChange}
    />
  ));
  const boxes = checkboxes(root);

  expect(boxes.map((box) => box.checked)).toEqual([false, false, true, false]);
  nth(boxes, 1).click();
  expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["b", "a"]));
  expect(checkboxes(root).map((box) => box.checked)).toEqual([false, false, true, false]);
});

it("DataTable does not bring back a pick the parent ignored once the parent lets go", () => {
  const [selected, setSelected] = createSignal<Set<string> | undefined>(new Set(["b"]));
  const root = mount(() => (
    <DataTable columns={columns} rows={people} rowKey={(row) => row.id} selectable selected={selected()} />
  ));
  nth(checkboxes(root), 1).click();

  setSelected(undefined);
  flush();

  expect(checkboxes(root).map((box) => box.checked)).toEqual([false, false, false, false]);
});

it("DataTable labels the selection checkboxes", () => {
  const root = mount(() => (
    <DataTable
      columns={columns}
      rows={people}
      rowKey={(row) => row.id}
      selectable
      selectAllLabel="All"
      selectRowLabel={(row) => `Pick ${row.name}`}
    />
  ));
  const labels = checkboxes(root).map((box) => box.getAttribute("aria-label"));

  expect(labels).toEqual(["All", "Pick Carol", "Pick Alice", "Pick Bob"]);
});

it("DataTable shows placeholder rows and marks the table busy while loading", () => {
  const [loading, setLoading] = createSignal(true);
  const root = mount(() => <DataTable columns={columns} rows={people} rowKey={(row) => row.id} loading={loading()} />);

  expect(root.querySelector("table")?.getAttribute("aria-busy")).toBe("true");
  expect(root.querySelectorAll("tbody .so-skeleton").length).toBeGreaterThan(0);
  expect(root.textContent).not.toContain("Alice");

  setLoading(false);
  flush();
  expect(root.querySelector("table")?.getAttribute("aria-busy")).toBeNull();
  expect(names(root)).toEqual(["Carol", "Alice", "Bob"]);
});

it("DataTable shows the empty content across every column", () => {
  const root = mount(() => <DataTable columns={columns} rows={[]} rowKey={(row) => row.id} selectable />);
  const cell = root.querySelector<HTMLTableCellElement>("tbody td");

  expect(cell?.textContent).toBe("No data");
  expect(cell?.colSpan).toBe(3);
});

it("DataTable renders custom empty content once", () => {
  let calls = 0;
  const Probe = () => {
    calls += 1;
    return <span>Nothing here</span>;
  };
  const root = mount(() => <DataTable columns={columns} rows={[]} rowKey={(row) => row.id} empty={<Probe />} />);

  expect(root.querySelector("tbody")?.textContent).toBe("Nothing here");
  expect(calls).toBe(1);
});

it("DataTable limits its height and keeps the caller's attributes", () => {
  const root = mount(() => (
    <DataTable
      id="root"
      data-x="1"
      aria-label="People"
      style={{ color: "red" }}
      columns={columns}
      rows={people}
      rowKey={(row) => row.id}
      maxHeight="200px"
    />
  ));
  const wrapper = root.firstElementChild as HTMLElement;

  expect(wrapper.id).toBe("root");
  expect(wrapper.getAttribute("data-x")).toBe("1");
  expect(wrapper.style.maxHeight).toBe("200px");
  expect(wrapper.style.color).toBe("red");
  expect(wrapper.getAttribute("aria-label")).toBeNull();
  expect(root.querySelector("table")?.getAttribute("aria-label")).toBe("People");
});
