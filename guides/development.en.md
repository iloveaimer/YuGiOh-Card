[Back to Card Studio](../README.en.md)

# Development and build

For people changing the code, packaging the desktop app, or using the renderer in another project. To just make cards, go back to the [README](../README.en.md).

## Requirements

You need **Node.js 22 or newer** and **pnpm 10.32.1**. The pnpm version is pinned in the `packageManager` field of `package.json`, so Corepack picks it automatically.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` starts the Vite dev server at <http://localhost:5173/> by default. It proxies `/ygotoken-img` and `/ygotoken-api` to ygotoken.com; card lookup and online artwork go through those two routes.

## Commands

| Command | Purpose |
| :---: | :---: |
| `pnpm dev` | Dev server for the web app |
| `pnpm dev:electron` | Dev server for the desktop app, debugged in an Electron window |
| `pnpm dev:node` | Node.js rendering server, see [Render a PNG locally](#render-a-png-locally) |
| `pnpm play` | Open the standalone test page under `play/` |
| `pnpm test` | Unit tests via `node --test`, cases live in `__tests__` folders |
| `pnpm lint` | ESLint check |
| `pnpm lint-fix` | ESLint with automatic fixes |
| `pnpm build` | Build the web app into `docs/` |
| `pnpm build:electron` | Build the desktop frontend into `dist/`, main process and preload into `dist-electron/` |
| `pnpm build:lib` | Build the renderer into `dist/` |
| `pnpm build:exe` | Package for Windows into `release/` |
| `pnpm preview` | Preview the last build |

## Build output

| Path | Contents | Destination |
| :---: | :---: | :---: |
| `docs/` | Web app | GitHub Pages, see `.github/workflows/deploy-pages.yml` |
| `dist/` | Renderer, or the desktop frontend assets | npm package |
| `dist-electron/` | Electron main process and preload | Bundled into the desktop app |
| `release/` | Installer and portable build | GitHub Releases |

`docs/`, `dist/`, `dist-electron/` and `release/` are all in `.gitignore`; build output is not committed.

## Project layout

| Path | Contents |
| :---: | :---: |
| `src/components/` | Editor UI, Vue single-file components |
| `src/utils/` | Export, cropping, card lookup, sets and storage logic, with cases in `__tests__` |
| `src/assets/yugioh-card/` | Frames, icons and bundled fonts |
| `src/server/` | Request handling for the Node.js rendering server |
| `packages/` | The `yugioh-card` renderer, MIT licensed |
| `electron/` | Desktop main process and preload |
| `play/` | Standalone test page |
| `scripts/` | Check and icon generation scripts |
| `guides/` | Usage, rendering and development docs |

The editor and tests resolve `yugioh-card` to `packages/` through a Vite alias, so you can change the renderer without reinstalling dependencies.

Main entry points of the export path: [card editor](../src/components/YugiohCard.vue), [sample card texts](../src/assets/demo/classic-cards.js), [image export](../src/utils/export-card.js), [Node.js server](../src/server.js).

## Render a PNG locally

Run `pnpm dev:node` in the repository root, then open the [demo](http://localhost:3000/) or fetch the [PNG](http://localhost:3000/card.png). The demo server caches the image in memory and supports `HEAD` and conditional requests with `ETag`.

To write a single PNG, save the example below as `render.mjs` in the repository root and run `node render.mjs`:

```js
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import skia from 'skia-canvas';
import { YugiohCard } from 'yugioh-card';
import { CLASSIC_TEXTS } from './src/assets/demo/classic-cards.js';

const card = new YugiohCard({
  skia,
  resourcePath: resolve('src/assets/yugioh-card'),
  data: {
    ...CLASSIC_TEXTS.monster.en,
    language: 'en',
    image: resolve('src/assets/image/blue-eyes-old.jpg'),
    attribute: 'light',
    level: 8,
    atk: 3000,
    def: 2500,
    password: '89631139',
  },
});

try {
  await new Promise((done) => card.leafer.waitViewCompleted(done));
  const png = await card.leafer.canvas.view.toBuffer('png');
  await writeFile('blue-eyes.png', png);
} finally {
  card.leafer.destroy();
}
```

To render this way in another project, install `skia-canvas@2` alongside the renderer and point `resourcePath` and `image` at your own assets.

## Renderer examples and template fields

For the browser example, frame and font asset paths, and every `data` field with its options and defaults across the five templates, see the [rendering and template reference](rendering.en.md).

## Package the desktop app

`pnpm build:exe` works on Windows only. It writes the installer (`YuGiOh-Card-Setup-v*.exe`) and the portable build (`YuGiOh-Card-Portable-v*.exe`) to `release/`. The command sets a mirror for electron-builder binaries, the icon comes from `electron/icon.ico`, and the rest of the packaging config lives in the `build` field of `package.json`.

For a release, bump `version` in `package.json`, add a section to `CHANGELOG.md`, then upload both builds to Releases.

## License

The editor is AGPL-3.0: if you modify it and offer it to others over a network, you must publish your source. See [LICENSE](https://github.com/iloveaimer/YuGiOh-Card/blob/main/LICENSE). The renderer under `packages/` stays MIT, see [packages/LICENSE](https://github.com/iloveaimer/YuGiOh-Card/blob/main/packages/LICENSE). Bundled fonts are owned by their foundries and covered by neither license.
