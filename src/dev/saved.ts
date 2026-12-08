/** Catalog settings kept across visits. Keys are prefixed so they stay apart from a component demo's own. */
const PREFIX = "soluid-catalog:";

/** The saved value, or undefined when none is saved or it is no longer one of `options`. */
export function saved<T extends string>(key: string, options: readonly T[]): T | undefined {
  const value = localStorage.getItem(PREFIX + key);
  return options.find((option) => option === value);
}

export function save(key: string, value: string): void {
  localStorage.setItem(PREFIX + key, value);
}
