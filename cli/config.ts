import * as fs from "node:fs";
import * as path from "node:path";

export const PROJECT_NAME = "soluid";
export const CONFIG_FILENAME = `${PROJECT_NAME}.config.json`;
export const DEFAULT_CSS_FILENAME = `${PROJECT_NAME}.css`;
export const GITHUB_REPO = "misebox/soluid";
export const RELEASE_URL = `https://github.com/${GITHUB_REPO}/releases/download`;

/** Allowed override keys for the `colors` field. */
export type ColorOverrideKey = "primary" | "neutral" | "danger" | "success" | "warning" | "info";

export interface SoluidConfig {
  /** Components version to install */
  componentsVersion?: string;
  /** Directory to install components into, relative to project root */
  componentDir: string;
  /** CSS file path relative to project root (e.g. "src/soluid.css") */
  cssPath: string;
  /** Components to install */
  components: string[];
  /**
   * Optional color overrides. Each key sets the corresponding `--so-color-{key}-base`.
   * Derived shades (hover/active/subtle/border) are recomputed automatically via color-mix.
   * Light/dark themes are handled automatically; no separate dark values are needed.
   */
  colors?: Partial<Record<ColorOverrideKey, string>>;
}

export const COLOR_OVERRIDE_KEYS: readonly ColorOverrideKey[] = [
  "primary",
  "neutral",
  "danger",
  "success",
  "warning",
  "info",
];

export function findConfigPath(cwd: string): string {
  return path.join(cwd, CONFIG_FILENAME);
}

export function loadConfig(cwd: string): SoluidConfig | null {
  const configPath = findConfigPath(cwd);
  if (!fs.existsSync(configPath)) return null;
  const raw = fs.readFileSync(configPath, "utf-8");
  return JSON.parse(raw) as SoluidConfig;
}

export function saveConfig(cwd: string, config: SoluidConfig): void {
  const configPath = findConfigPath(cwd);
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n", "utf-8");
}

/** The first components release written for Solid 2. Every earlier release targets Solid 1. */
const FIRST_SOLID_2_RELEASE = "0.3.0";

function compareVersions(a: string, b: string): number {
  const partsOf = (version: string) => version.split(/[.-]/).slice(0, 3).map(Number);
  const [left, right] = [partsOf(a), partsOf(b)];
  for (let i = 0; i < 3; i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/** The Solid major version a components release is written for. */
export function solidMajorOf(componentsVersion: string): number {
  return compareVersions(componentsVersion, FIRST_SOLID_2_RELEASE) < 0 ? 1 : 2;
}

function majorOf(spec: unknown): number | null {
  if (typeof spec !== "string") return null;
  const match = /\d+/.exec(spec);
  return match ? Number(match[0]) : null;
}

function readJson(file: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(file, "utf-8")) as Record<string, unknown>;
}

/**
 * The Solid major version the project uses. The installed package wins over
 * the declared range; null when neither says, e.g. a `catalog:` specifier
 * before the first install.
 */
export function detectSolidMajor(cwd: string): number | null {
  for (let dir = path.resolve(cwd); ; dir = path.dirname(dir)) {
    const installed = path.join(dir, "node_modules", "solid-js", "package.json");
    if (fs.existsSync(installed)) return majorOf(readJson(installed).version);
    if (path.dirname(dir) === dir) break;
  }
  const pkgPath = path.join(cwd, "package.json");
  if (!fs.existsSync(pkgPath)) return null;
  const pkg = readJson(pkgPath);
  for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
    const deps = pkg[field] as Record<string, unknown> | undefined;
    const major = majorOf(deps?.["solid-js"]);
    if (major !== null) return major;
  }
  return null;
}

/** The newest stable components release, limited to one Solid major when given. */
export async function fetchLatestComponentsVersion(solidMajor: number | null = null): Promise<string> {
  const url = `https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch releases: ${res.status}`);
  }
  const releases = (await res.json()) as Array<{ tag_name: string; prerelease?: boolean; draft?: boolean }>;
  // Two lines are released side by side, so the newest release is not always the highest version.
  const versions = releases
    .filter((r) => !r.prerelease && !r.draft && r.tag_name.startsWith("components-v"))
    .map((r) => r.tag_name.replace("components-v", ""))
    .filter((version) => solidMajor === null || solidMajorOf(version) === solidMajor)
    .sort(compareVersions);
  const latest = versions.at(-1);
  if (latest === undefined) {
    throw new Error(
      solidMajor === null ? "No components release found" : `No components release for Solid ${solidMajor}`,
    );
  }
  return latest;
}

export function requireConfig(cwd: string): SoluidConfig {
  const config = loadConfig(cwd);
  if (config === null) {
    console.error(`${CONFIG_FILENAME} not found. Run: npx ${PROJECT_NAME} init`);
    process.exit(1);
  }
  const missing: string[] = [];
  if (typeof config.componentDir !== "string" || config.componentDir.length === 0) missing.push("componentDir");
  if (typeof config.cssPath !== "string" || config.cssPath.length === 0) missing.push("cssPath");
  if (!Array.isArray(config.components)) missing.push("components");
  if (missing.length > 0) {
    console.error(`${CONFIG_FILENAME} is missing required field(s): ${missing.join(", ")}`);
    console.error(`Re-run: npx ${PROJECT_NAME} init  (or add the field(s) manually)`);
    process.exit(1);
  }
  return config;
}

export async function fetchVersionOrExit(solidMajor: number | null): Promise<string> {
  try {
    return await fetchLatestComponentsVersion(solidMajor);
  } catch (e) {
    console.error(`Failed to fetch version: ${e instanceof Error ? e.message : e}`);
    process.exit(1);
  }
}
