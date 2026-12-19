## Setup

```sh
bun install                  # install dependencies
sh bin/setup-hooks.sh        # install git hooks (pre-commit, pre-push)
```

`bun run test:e2e` needs Google Chrome. It checks what jsdom cannot: overflow,
contrast and console warnings on every catalog page, the position and focus of
popups, and hydration of the server-rendered demos.

## Development

```sh
bun run dev                  # start catalog dev server (localhost:5173)
bun run typecheck            # type check
bun run lint                 # lint (oxlint)
bun run fmt                  # format (oxfmt)
bun run audit                # audit components (see below)
bun run test                 # component, CLI and script tests (jsdom)
bun run test:ssr             # render components as a server does
bun run verify               # all of the checks above, plus the CLI build
bun run precatalog           # regenerate the catalog data in src/dev/
bun run build:catalog        # build catalog site to docs/
bun run build:cli            # build CLI to dist/
```

## Solid 1.9

The components are written for Solid 2 and reach Solid 1 through
`core/solid1.ts`. `bun run test:solid1` copies `src/` to a temporary project
with Solid 1.9, points the imports at that adapter, then type-checks the
components and runs the tests there. `bun run verify` includes it.

The versions come from `scripts/solid1/package.json` and its lockfile.

## Component audit

`bun run audit` statically checks every component against the rules in
`scripts/audit-components.ts`. It parses the component `.tsx` / `.css`, the CLI
registry, `src/index.ts` and the catalog metadata, then reports findings grouped
by rule. Errors fail the command; warnings do not unless `--strict` is passed.

```sh
bun run audit                       # full report
bun run audit -- --rule solid       # only rules whose id contains "solid"
bun run audit -- --json             # machine-readable findings
bun run audit -- --strict           # warnings fail too
```

Rule groups:

| Prefix | Checks |
| --- | --- |
| `registry/` | Registry files exist, nothing is orphaned, imports match declared dependencies |
| `api/` | Every exported component and props type reaches `src/index.ts` |
| `solid/` | Reactivity pitfalls: props destructuring, discarded `omit` rest, early returns, SSR-unstable ids, uncleaned effect listeners |
| `a11y/` | Explicit `<button type>`, redundant roles, hardcoded labels, keyboard-unreachable click targets |
| `css/` | No CSS imports in `.tsx`, `--so-*` tokens defined and used, `so-` class namespacing, `src/soluid-all.css` lists every component stylesheet |
| `catalog/` | Every installable component is listed, demoed and described in both locales |

Add a rule by appending to the relevant array in `scripts/audit-components.ts`;
each rule is a `{ id, level, summary, check }` object over a shared parsed context.

## Catalog build

`docs/` is the published site, and the pre-push hook fails when it is out of
date. Run `bun run build:catalog` on `main` after a merge, not on a feature
branch.

## Release

The CLI and the components have separate versions. `bun run check-drift` shows
which of them has unreleased changes.

1. Add the release notes to `CHANGELOG.md`: `## CLI` for the CLI, `## Components`
   for a `### components-vX.Y.Z — YYYY-MM-DD` section.
2. If `cli/` or `package.json` changed, run `scripts/release-cli.sh <patch|minor|major>`.
   It publishes to npm, so run `npm login` first.
3. Run `scripts/release-components.sh <patch|minor|major>`. It creates the GitHub
   release that `soluid install` downloads.

The CLI goes first because it holds the list of component files. Both scripts push
the branch and the tag.
