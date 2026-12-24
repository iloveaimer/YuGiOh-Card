<h1 align="center">YuGiOh-Card</h1>

<p align="center">
  <small><a href="./README.md">简体中文</a> · <strong>English</strong> · <a href="./README.ja.md">日本語</a></small>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/yugioh-card"><img src="https://img.shields.io/npm/v/yugioh-card" alt="npm"></a>
  <a href="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml"><img src="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml/badge.svg" alt="deploy"></a>
</p>

<p align="center">A Yu-Gi-Oh! card making tool built on LeaferJS with Canvas rendering</p>

<p align="center">
  <img src="guides/studio.en.png" alt="Card set with Blue-Eyes White Dragon selected, Pot of Greed and Mirror Force in the list, and editing controls on the right">
</p>

## Open the editor

Web version: [https://iloveaimer.github.io/YuGiOh-Card/](https://iloveaimer.github.io/YuGiOh-Card/). Windows builds are on the [releases page](https://github.com/iloveaimer/YuGiOh-Card/releases/latest); version changes are listed in the [changelog](CHANGELOG.md).

## Features

| Capability | Details |
| :---: | :---: |
| Templates | Yu-Gi-Oh! / Rush Duel / card back / field center / Series 2, five in total |
| Lookup | By card name/passcode, or draw a random card; translated names switch between YGOPro / official SC / Master Duel / NWBBS / CNOCG |
| Artwork | Drop or paste an image, with pan, zoom, crop and side-by-side compare; alternate artwork switching and Extended Art editing |
| Card sets | Drag to reorder, batch numbering and rarity; linked renaming syncs name references across the set, with set-wide checks before export |
| Export | A single PNG or the whole set as ZIP at 0.5×–5×; A4 print layout |
| Text and styling | Japanese ruby, symbol insertion, Pendulum scale settings; name gradients, attribute, level, ATK/DEF, Link arrows and rarity |
| Fonts and saves | 20+ built-in fonts, custom TTF/OTF/WOFF fonts; drafts save automatically, the personal library keeps the last six versions |
| Interface | Adjustable accent colour, light/dark/system theme; the 「ガッチャ！」 message can be disabled on export |

## Getting started

Windows x64 comes in two builds: **Portable** runs without installation, **Setup** installs the app.

### Single card

Click a card name or effect text in the preview to jump to its input. Switching between Monster/Spell/Trap/Pendulum keeps entered content.

With the Yu-Gi-Oh! template, **Add to set** copies the card into the current set; the two copies edit independently. Switching templates keeps entered content.

### Extended Art

**Extended Art** lives in the Artwork panel. Full art spreads the whole illustration across the card; Selective paints or outlines the parts that extend past the art frame. The card name gains an outline, and the text box shows the illustration at the chosen opacity.

Three tools: Move, Outline and Brush. The brush has Reveal and Erase directions; Outline encloses the area to extend. Move fine-tunes the offset or recenters it, and undo and redo sit at the right of the toolbar.

### Card set

The default set loads Blue-Eyes White Dragon, Pot of Greed and Mirror Force; all three are editable.

| Tool | What it does |
| :---: | :---: |
| **Set overview** | Drag to reorder; select several cards to batch-set numbers, fonts and rarity |
| **Linked rename** | Updates name references inside 「」 in other cards, with a preview before applying |
| **Set check** | Finds duplicate names and numbers, reviews name references, and flags crowded text or low-resolution artwork |
| **Batch export** | Exports PNGs in set order or packs a ZIP; also renders from external JSON |
| **A4 print / PDF** | Opened from **Batch export**; up to nine cards per page at 59 × 86 mm each, optional crop marks |

Print at **actual size (100%)** with headers and footers turned off.

### Drafts and backups

Drafts save automatically; choose **Resume editing** after a reload. **My library** supports lookup by title or category, favourites, duplication and revision history, keeping the last six manual saves per work.

> **Export JSON before switching devices.** Drafts and the library live only in the current browser or desktop app: **Export** for a single card, **Save set** for the whole set; keep original artwork and custom fonts separately.

## Shortcuts

| Keys | Single card | Card set |
| :---: | :---: | :---: |
| `Ctrl + S` | Export current PNG | Save set JSON |
| `Ctrl + Shift + S` | Export current PNG | Export current PNG |
| `Ctrl + Z` | Undo | Undo set change |
| `Ctrl + Shift + Z` | Redo | Redo set change |

Use `⌘` instead of `Ctrl` on macOS. Each template and the set keep separate histories of up to 40 steps; inside a text field, undo and redo apply to that field only.

## Credits

The project name 「卡匣」 (kǎxiá) is a homophone of 「ガッチャ」, Jaden Yuki's catchphrase in Yu-Gi-Oh! GX.

| Data | Source |
| :---: | :---: |
| Card info and translated names (Chinese, Japanese, Korean) | [ygocdb.com](https://ygocdb.com/) |
| English card name, description and race | [ygoprodeck.com](https://ygoprodeck.com/) |
| Online artwork (1200 × 1200 illustration) | [ygotoken.com](http://www.ygotoken.com/) |
| Online artwork (624 × 624 cropped) | [ygoprodeck.com](https://ygoprodeck.com/) |

Cards that ygotoken does not cover fall back to the cropped artwork from ygoprodeck.

### Acknowledgments

- This project is based on [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card)
- [LeaferJS](https://www.leaferjs.com/) provides the graphics rendering engine
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) provided the high-resolution card templates
- The editor's interactions take cues from [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker) and [YGO Carder](https://github.com/lauqerm/ygocarder)

## Development

To change the code, package the desktop app or use the renderer in another project, see the [development guide](guides/development.en.md): requirements, commands, build output, project layout and a local PNG example.

## Font Copyright Notice

The bundled font files (under `src/assets/yugioh-card/`) come from several type foundries. **All font copyrights and trademarks belong to their respective owners**, including but not limited to:

- DynaComware / DynaLab
- Arphic
- Emigre Graphics
- Adobe Systems
- SandollTypeBank / Fontworks / TypeBank
- Dr. Hann-Tzong Wang (HtWang Fonts)

These fonts are included for technical demonstration and educational purposes only and **are not licensed for third-party commercial use through this project**. For commercial use, obtain a proper licence from the respective foundry. Rights holders who believe this project infringes their rights may contact us, and the relevant font files will be removed promptly.

## License

Copyright (C) 2023-present iloveaimer

The editor (everything in this repository outside `packages/` and the fonts) is licensed under [GNU AGPL v3](LICENSE). Offering a modified version over a network also requires publishing the source.

The `yugioh-card` renderer under `packages/` is licensed separately under MIT, with the text in [packages/LICENSE](packages/LICENSE), so other projects can import it directly.

This project is built on [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card). Files taken from upstream have been modified; the changes are in the Git history. Those files remain MIT, with the original text in [LICENSE-MIT](LICENSE-MIT).

Font files are covered by neither licence; copyright belongs to the respective foundries, and commercial use requires a separate licence.

By submitting code to this repository, you agree to license the contribution under the terms above.

---

[Pages deployments](https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml) · [AGPL-3.0 license](LICENSE) · [Development guide](guides/development.en.md) · [Back to getting started ↑](#getting-started)
