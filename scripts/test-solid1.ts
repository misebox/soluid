/**
 * Runs the component type check and tests on Solid 1.9.
 *
 * Copies `src/` to a temporary project with Solid 1 installed and points the
 * `solid-js` and `@solidjs/web` imports at the adapter, as the CLI does.
 *
 * Run: bun scripts/test-solid1.ts [vitest arguments]
 */
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { pointSolidImportsAtAdapter, SOLID1_ADAPTER } from "../cli/rewrite-imports";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMPONENT_DIR = path.join(ROOT, "src/components/ui/soluid");
const project = fs.mkdtempSync(path.join(os.tmpdir(), "soluid-solid1-"));

function run(command: string, args: string[]): void {
  const { status } = spawnSync(command, args, { cwd: project, stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
}

fs.cpSync(path.join(ROOT, "scripts/solid1"), project, { recursive: true });
fs.cpSync(path.join(ROOT, "src"), path.join(project, "src"), { recursive: true });

// The CLI only rewrites files inside componentDir. The tests are outside it, and
// `../../../__tests__` resolves only when componentDir is the working directory.
process.chdir(COMPONENT_DIR);
for (const name of fs.readdirSync(path.join(ROOT, "src"), { recursive: true, encoding: "utf8" })) {
  const source = path.join(ROOT, "src", name);
  const fromComponentDir = path.relative(COMPONENT_DIR, source);
  if (!/\.tsx?$/.test(name) || fromComponentDir === SOLID1_ADAPTER) continue;
  let content = fs.readFileSync(source, "utf8");
  // renderToString is for the tests only, so the adapter does not export it.
  if (name.startsWith("__ssr__")) content = content.replaceAll('"@solidjs/web"', '"solid-js/web"');
  fs.writeFileSync(path.join(project, "src", name), pointSolidImportsAtAdapter(content, fromComponentDir));
}

run("bun", ["install", "--frozen-lockfile"]);
run("bunx", ["tsc"]);
run("bunx", ["vitest", "run", ...process.argv.slice(2)]);
