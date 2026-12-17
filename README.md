# soluid

[![npm version](https://img.shields.io/npm/v/soluid)](https://www.npmjs.com/package/soluid)
[![license](https://img.shields.io/npm/l/soluid)](./LICENSE)

CLI that installs SolidJS UI components directly into your project. Own the code, no runtime dependency.

[Website & Demo](https://misebox.github.io/soluid/) · [Changelog](./CHANGELOG.md)

<p align="center">
  <img src="./public/images/components-wall-dark-4k.png" width="49%" alt="soluid components, dark theme">
  <img src="./public/images/components-wall-light-4k.png" width="49%" alt="soluid components, light theme">
</p>

## Features

- **Rich component set** — layout, form, data display, feedback, navigation
- **CLI-driven install** — `bunx soluid install`, no manual copy-paste
- **Own the code** — components live in your repo, fully customizable
- **No `soluid` package at runtime** — your bundle holds only the components you import; the ones that open a popup also use `@floating-ui/dom`
- **Dark mode & density** — CSS variable-based theming out of the box
- **TypeScript** — fully typed props for every component

## Usage

No global install required. Run directly:

```sh
bunx soluid init                # create soluid.config.json interactively
bunx soluid install             # download and install components + CSS
bunx soluid update              # move to the latest components version and install it
bunx soluid add <component...>  # add components to config
bunx soluid remove <comp...>    # remove components from config
bunx soluid list                # list available components
```

## Config

`soluid.config.json`

```json
{
  "componentsVersion": "0.3.0",
  "componentDir": "src/components/ui",
  "cssPath": "src/soluid.css",
  "components": ["Button", "TextField", "Dialog"]
}
```

`cssPath` receives all component CSS concatenated into a single file.

## Solid versions

The components work with Solid 1.9 and Solid 2. `install` reads the project's `solid-js` version and installs for it:

- **Solid 2**: the components as written, importing from `solid-js` and `@solidjs/web`.
- **Solid 1**: the same components, with their `solid-js` and `@solidjs/web` imports pointed at `core/solid1.ts`, an adapter that gives Solid 1 the Solid 2 API they use.

### Moving a project from Solid 1 to Solid 2

1. Move the project itself to Solid 2: `solid-js`, `@solidjs/web` and `@solidjs/vite-plugin`, and your own code ([Solid's migration guide](https://github.com/solidjs/solid/blob/next/documentation/solid-2.0/MIGRATION.md)).
2. Run `soluid install`. It rewrites the components' imports to `solid-js` and `@solidjs/web` and removes `core/solid1.ts`.

A component you edited locally is left as it is. Change its imports from `./core/solid1` to `solid-js` and `@solidjs/web`, then delete `core/solid1.ts`; `install` lists the files that still import it.

## Setup

Import CSS in your app entry point:

```tsx
// src/index.tsx
import "./soluid.css";
```

Theme and density switching:

```tsx
document.documentElement.setAttribute("data-theme", "dark");
document.documentElement.setAttribute("data-density", "dense");
```

## Components

See the full list with live demos at [misebox.github.io/soluid](https://misebox.github.io/soluid/).

## Development

See [DEVELOPMENT.md](./DEVELOPMENT.md).
