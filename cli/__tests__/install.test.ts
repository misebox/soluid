import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import * as tar from "tar";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { add } from "../commands/add.js";
import { install } from "../commands/install.js";
import { update } from "../commands/update.js";
import { CONFIG_FILENAME, detectSolidMajor, fetchLatestComponentsVersion, loadConfig } from "../config.js";
import { registry } from "../registry.js";

vi.mock("../prompt.js", () => ({ prompt: async (_q: string, d: string) => d, confirm: async () => true }));

// The install runs the project's package manager; a test must not reach the
// network. Hoisted because vi.mock's factory runs before the module body.
const { packageManagerRuns } = vi.hoisted(() => ({ packageManagerRuns: [] as string[] }));
vi.mock("node:child_process", () => {
  const execSync = (command: string) => {
    packageManagerRuns.push(command);
  };
  return { execSync, default: { execSync } };
});

class ExitError extends Error {
  constructor(public code: unknown) {
    super(`exit ${code}`);
  }
}

const CORE_FILES = [...registry.core.files];

let proj: string;
let logs: string[];
let errors: string[];

beforeEach(() => {
  packageManagerRuns.length = 0;
  proj = fs.mkdtempSync(path.join(os.tmpdir(), "soluid-install-"));
  logs = [];
  errors = [];
  vi.spyOn(console, "log").mockImplementation((...args) => logs.push(args.join(" ")));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation((...args) => errors.push(args.join(" ")));
  vi.spyOn(process, "exit").mockImplementation((code) => {
    throw new ExitError(code);
  });
});

afterEach(() => {
  registry.core.files = [...CORE_FILES];
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  fs.rmSync(proj, { recursive: true, force: true });
});

/** Minimal file bodies for the given registry entries. */
function fixtureFor(names: string[], overrides: Record<string, string> = {}): Record<string, string> {
  const files: Record<string, string> = {};
  for (const name of names) {
    for (const file of registry[name].files) files[file] = file.endsWith(".css") ? `.x{}\n` : `export const x = 1;\n`;
  }
  return { ...files, ...overrides };
}

async function makeArchive(files: Record<string, string>): Promise<Buffer> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "soluid-archive-"));
  for (const [file, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), content);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of tar.create({ cwd: dir, gzip: true }, ["."])) chunks.push(chunk as Buffer);
  fs.rmSync(dir, { recursive: true, force: true });
  return Buffer.concat(chunks);
}

function stubArchiveFetch(archive: Buffer, latest = "9.9.9") {
  vi.stubGlobal("fetch", async (url: string) =>
    url.includes("api.github.com")
      ? new Response(JSON.stringify([{ tag_name: `components-v${latest}` }]))
      : new Response(new Uint8Array(archive)),
  );
}

function writeConfig(components: string[], extra: Record<string, unknown> = {}) {
  fs.writeFileSync(
    path.join(proj, CONFIG_FILENAME),
    JSON.stringify({
      componentsVersion: "0.2.7",
      componentDir: "src/ui",
      cssPath: "src/soluid.css",
      components,
      ...extra,
    }),
  );
  fs.writeFileSync(path.join(proj, "package.json"), JSON.stringify({ dependencies: { "@floating-ui/dom": "1" } }));
}

async function exitCodeOf(run: () => Promise<void>): Promise<unknown> {
  try {
    await run();
    return "not called";
  } catch (e) {
    if (e instanceof ExitError) return e.code;
    throw e;
  }
}

describe("install drift checks", () => {
  test("a component importing a file this CLI does not know is refused", async () => {
    // The shape a downstream project hit: a release added createScrollLock.ts,
    // createOverlay.ts imports it, and an older registry lists neither.
    registry.core.files = CORE_FILES.filter((f) => f !== "soluid/core/createScrollLock.ts");
    stubArchiveFetch(
      await makeArchive(
        fixtureFor(["core", "Button"], {
          "soluid/core/createScrollLock.ts": "export const lock = 1;\n",
          "soluid/core/createOverlay.ts": 'import { lock } from "./createScrollLock";\nexport const overlay = lock;\n',
        }),
      ),
    );
    writeConfig(["Button"]);

    expect(await exitCodeOf(() => install(proj, { interactive: false }))).toBe(1);
    expect(errors.join("\n")).toContain("createOverlay.ts");
    expect(fs.existsSync(path.join(proj, "src/ui/Button.tsx"))).toBe(false);
  });

  test("a release carrying components this CLI has never heard of still installs", async () => {
    // Nothing the user asked for imports the newcomer, so the install stands.
    stubArchiveFetch(
      await makeArchive(fixtureFor(["core", "Button"], { "soluid/BrandNewThing.tsx": "export const x = 1;\n" })),
    );
    writeConfig(["Button"]);

    await install(proj, { interactive: false });

    expect(fs.existsSync(path.join(proj, "src/ui/Button.tsx"))).toBe(true);
    expect(fs.existsSync(path.join(proj, "src/ui/BrandNewThing.tsx"))).toBe(false);
  });

  test("macOS AppleDouble entries are not mistaken for components", async () => {
    // bsdtar writes a ._name sibling per file unless COPYFILE_DISABLE is set,
    // and every release published so far carries them.
    stubArchiveFetch(
      await makeArchive({
        ...fixtureFor(["core", "Button"]),
        "soluid/._Button.tsx": "junk\n",
        "soluid/core/._types.ts": "junk\n",
      }),
    );
    writeConfig(["Button"]);

    await install(proj, { interactive: false });

    expect(fs.existsSync(path.join(proj, "src/ui/Button.tsx"))).toBe(true);
  });

  test("a release lacking a file this CLI expects is refused", async () => {
    const files = fixtureFor(["core", "Button"]);
    delete files["soluid/core/createScrollLock.ts"];
    stubArchiveFetch(await makeArchive(files));
    writeConfig(["Button"]);

    expect(await exitCodeOf(() => install(proj, { interactive: false }))).toBe(1);
    expect(fs.existsSync(path.join(proj, "src/ui/Button.tsx"))).toBe(false);
  });

  test("a matching release installs", async () => {
    stubArchiveFetch(await makeArchive(fixtureFor(["core", "Button"])));
    writeConfig(["Button"]);

    await install(proj, { interactive: false });

    expect(fs.existsSync(path.join(proj, "src/ui/Button.tsx"))).toBe(true);
    expect(fs.existsSync(path.join(proj, "src/ui/core/createScrollLock.ts"))).toBe(true);
  });
});

test("an interactive install lists each component once", async () => {
  stubArchiveFetch(await makeArchive(fixtureFor(["core", "Button"])));
  writeConfig(["Button"]);

  await install(proj, { interactive: true });

  expect(logs.filter((line) => line === "  + Button")).toHaveLength(1);
});

test("add does not write a name twice", () => {
  writeConfig([]);

  add(proj, ["Button", "Button"]);

  expect(loadConfig(proj)?.components).toEqual(["Button"]);
});

test("the latest components version skips pre-releases and drafts", async () => {
  vi.stubGlobal(
    "fetch",
    async () =>
      new Response(
        JSON.stringify([
          { tag_name: "components-v0.3.0-beta.1", prerelease: true, draft: false },
          { tag_name: "components-v0.2.12", prerelease: false, draft: false },
        ]),
      ),
  );

  await expect(fetchLatestComponentsVersion()).resolves.toBe("0.2.12");
});

test("update keeps the old version in the config when the install is refused", async () => {
  const files = fixtureFor(["core", "Button"]);
  delete files["soluid/core/createScrollLock.ts"];
  stubArchiveFetch(await makeArchive(files));
  writeConfig(["Button"]);

  expect(await exitCodeOf(() => update(proj, { interactive: false }))).toBe(1);

  expect(loadConfig(proj)?.componentsVersion).toBe("0.2.7");
});

test("update records the new version once the install went through", async () => {
  stubArchiveFetch(await makeArchive(fixtureFor(["core", "Button"])), "1.2.3");
  writeConfig(["Button"]);

  await update(proj, { interactive: false });

  expect(loadConfig(proj)?.componentsVersion).toBe("1.2.3");
});

describe("Solid 1 and Solid 2", () => {
  const BUTTON = 'import { omit } from "solid-js";\nimport type { JSX } from "@solidjs/web";\nexport const x = 1;\n';
  const ADAPTER = 'import { splitProps } from "solid-js";\nexport const adapter = 1;\n';
  const solid2Release = () =>
    makeArchive(fixtureFor(["core", "Button"], { "soluid/Button.tsx": BUTTON, "soluid/core/solid1.ts": ADAPTER }));

  const button = () => fs.readFileSync(path.join(proj, "src/ui/Button.tsx"), "utf-8");
  const adapterPath = () => path.join(proj, "src/ui/core/solid1.ts");

  function useSolid(spec: string) {
    fs.writeFileSync(path.join(proj, "package.json"), JSON.stringify({ dependencies: { "solid-js": spec } }));
  }

  test("a Solid 1 project gets the components through the adapter", async () => {
    stubArchiveFetch(await solid2Release());
    writeConfig(["Button"]);
    useSolid("^1.9.0");

    await install(proj, { interactive: false });

    expect(button()).toContain('import { omit } from "./core/solid1";');
    expect(button()).toContain('import type { JSX } from "./core/solid1";');
    expect(fs.readFileSync(adapterPath(), "utf-8")).toBe(ADAPTER);
    expect(fs.readFileSync(path.join(proj, "src/ui/index.ts"), "utf-8")).not.toContain("solid1");
  });

  test("a Solid 2 project gets the components as written", async () => {
    stubArchiveFetch(await solid2Release());
    writeConfig(["Button"]);
    useSolid("^2.0.5");

    await install(proj, { interactive: false });

    expect(button()).toBe(BUTTON);
    expect(fs.existsSync(adapterPath())).toBe(false);
  });

  test("a project moved to Solid 2 gets plain imports and loses the adapter", async () => {
    stubArchiveFetch(await solid2Release());
    writeConfig(["Button"]);
    useSolid("^1.9.0");
    await install(proj, { interactive: false });
    useSolid("^2.0.5");

    // No --force: files the CLI wrote for Solid 1 are not local edits.
    await install(proj, { interactive: false });

    expect(button()).toBe(BUTTON);
    expect(fs.existsSync(adapterPath())).toBe(false);
  });

  test("an edited component keeps the adapter in place after the move to Solid 2", async () => {
    stubArchiveFetch(await solid2Release());
    writeConfig(["Button"]);
    useSolid("^1.9.0");
    await install(proj, { interactive: false });
    fs.writeFileSync(path.join(proj, "src/ui/Button.tsx"), `${button()}// edited\n`);
    useSolid("^2.0.5");

    await install(proj, { interactive: false });

    expect(button()).toContain("// edited");
    expect(fs.existsSync(adapterPath())).toBe(true);
    expect(logs.join("\n")).toContain("still imported by");
  });

  test("a Solid 2 project refuses a release written for Solid 1", async () => {
    stubArchiveFetch(await makeArchive(fixtureFor(["core", "Button"])));
    writeConfig(["Button"]);
    useSolid("^2.0.5");

    expect(await exitCodeOf(() => install(proj, { interactive: false }))).toBe(1);
    expect(errors.join("\n")).toContain("written for Solid 1");
    expect(fs.existsSync(path.join(proj, "src/ui/Button.tsx"))).toBe(false);
  });

  test("without a detectable Solid the components install for Solid 2", async () => {
    stubArchiveFetch(await solid2Release());
    writeConfig(["Button"]);
    useSolid("catalog:");

    await install(proj, { interactive: false });

    expect(button()).toBe(BUTTON);
    expect(logs.join("\n")).toContain("installing for Solid 2");
  });

  test("the installed solid-js wins over the declared range", () => {
    useSolid("^1.9.0");
    fs.mkdirSync(path.join(proj, "node_modules/solid-js"), { recursive: true });
    fs.writeFileSync(path.join(proj, "node_modules/solid-js/package.json"), JSON.stringify({ version: "2.0.0" }));

    expect(detectSolidMajor(proj)).toBe(2);
  });
});

test("a non-interactive install keeps files that differ unless --force is passed", async () => {
  stubArchiveFetch(await makeArchive(fixtureFor(["core", "Button"])));
  writeConfig(["Button"]);
  await install(proj, { interactive: false });
  const file = path.join(proj, "src/ui/Button.tsx");
  fs.writeFileSync(file, "// edited locally\n");

  await install(proj, { interactive: false });
  expect(fs.readFileSync(file, "utf-8")).toBe("// edited locally\n");
  expect(logs.some((line) => line.includes("--force"))).toBe(true);

  await install(proj, { interactive: false, force: true });
  expect(fs.readFileSync(file, "utf-8")).not.toBe("// edited locally\n");
});

test("npm packages are taken from the release, not only from this CLI's registry", async () => {
  // A release older than the CLI can still import a package the registry has
  // since dropped; the user needs it installed all the same.
  stubArchiveFetch(
    await makeArchive(
      fixtureFor(["core", "Button"], {
        "soluid/core/createToast.ts":
          'import { debounce } from "@solid-primitives/scheduled";\nexport const t = debounce;\n',
      }),
    ),
  );
  writeConfig(["Button"]);

  await install(proj, { interactive: false });

  expect(logs.join("\n")).toContain("@solid-primitives/scheduled");
  expect(packageManagerRuns.join(" ")).toContain("@solid-primitives/scheduled");
});

describe("package manager detection", () => {
  /** A dependency the project does not have yet, so an install is actually attempted. */
  async function installNeedingADep(cwd: string) {
    stubArchiveFetch(
      await makeArchive(
        fixtureFor(["core", "Button"], {
          "soluid/core/createToast.ts":
            'import { debounce } from "@solid-primitives/scheduled";\nexport const t = debounce;\n',
        }),
      ),
    );
    await install(cwd, { interactive: false });
  }

  test("a workspace member uses the manager of the root holding the lockfile", async () => {
    // Members carry no lockfile, and npm cannot resolve the `catalog:` specifiers
    // a Bun workspace puts in their dependencies.
    const member = path.join(proj, "packages/web");
    fs.mkdirSync(member, { recursive: true });
    fs.writeFileSync(path.join(proj, "bun.lock"), "");
    const root = proj;
    proj = member;
    writeConfig(["Button"]);
    fs.writeFileSync(path.join(member, "package.json"), JSON.stringify({ dependencies: {} }));

    await installNeedingADep(member);
    proj = root;

    expect(packageManagerRuns.join(" ")).toContain("bun add @solid-primitives/scheduled");
    expect(logs.join("\n")).toContain("bun.lock");
  });

  test("with no lockfile anywhere the manager that launched the install is used", async () => {
    vi.stubEnv("npm_config_user_agent", "bun/1.3.14 npm/? node/v24.0.0 darwin arm64");
    writeConfig(["Button"]);
    fs.writeFileSync(path.join(proj, "package.json"), JSON.stringify({ dependencies: {} }));

    await installNeedingADep(proj);

    expect(packageManagerRuns.join(" ")).toContain("bun add @solid-primitives/scheduled");
  });

  test("npm remains the fallback when nothing identifies a manager", async () => {
    vi.stubEnv("npm_config_user_agent", "");
    writeConfig(["Button"]);
    fs.writeFileSync(path.join(proj, "package.json"), JSON.stringify({ dependencies: {} }));

    await installNeedingADep(proj);

    expect(packageManagerRuns.join(" ")).toContain("npm install @solid-primitives/scheduled");
  });
});
