# Card Studio · YuGiOh-Card

[简体中文](README.md) · English · [日本語](README.ja.md)

**[Open the editor](https://iloveaimer.github.io/YuGiOh-Card/)** · [Download for Windows](https://github.com/iloveaimer/YuGiOh-Card/releases/latest) · [Changelog (Chinese)](CHANGELOG.md) · [Rendering API](guides/rendering.en.md)

Design a single Yu-Gi-Oh! card or build a set with shared numbering, linked card names and printable sheets. No account required. For Windows x64, choose Portable to run the app directly or Setup to install it.

![The Mist Harbor set in Card Studio, with three cards on the left, a live preview in the middle and editing controls on the right](guides/studio.png)

## Make your first card

1. In **Single card**, edit the classic Blue-Eyes White Dragon or search by name or passcode. You can also choose Rush Duel, Card Back, Field Center Card or Series 2.
2. Click the name or effect in the preview to edit it. Switching between Monster, Spell, Trap and Pendulum keeps your work. Try switching from Quick-Play Spell to Counter Trap and back. The editor remembers Quick-Play.
3. Drop in an image, adjust the crop and apply it. **Compare artwork** lets you preview an alternative without replacing the current image.
4. Use **Export Image** below the preview for a PNG. Choose **Export** for a JSON file you can edit later.

In **Studio settings**, pick an accent color and a light, dark or system theme. You can also turn off the “ガッチャ！” message after an image export.

## Build a set

With the standard template, **Add to set** copies your card into **Card set**. Changes to the copy leave the original intact. The starter set includes Blue-Eyes White Dragon, Pot of Greed and Mirror Force. Select **New set** to start your own series.

- **Update references together.** Save your current set first. Open **Sample sets → Mist Harbor**, select the first card and choose **Rename card**. Enter a new name and tick **Update references** to preview the changes to the other two cards.
- **Number and style a series.** In **Set overview**, drag cards or press `Alt + ↑ / ↓` to reorder them. Select cards to assign consecutive numbers, choose a shared font or change rarity. Review the preview before applying.
- **Check the set.** **Check set** flags duplicate names and numbers and looks up full names in 「」. Warnings about text density, image resolution, levels and Link Arrows let you review the design without blocking export.

## Save, share and print

| Goal | Action | Result |
| --- | --- | --- |
| Resume after a reload | **Resume editing** or **My library → Autosaves** | Local drafts from up to six recent sessions |
| Keep revisions | **My library → Save new work / Save revision** | Up to six revisions per work, with search, categories, favorites and copies |
| Edit on another device | **Export / Import** for one card, **Save set / Open set** for a set | Editable JSON |
| Share images | **Card set → Batch export → ZIP of PNGs** | Individual PNGs in set order |
| Print sheets | **Card set → Batch export → A4 print / PDF** | Up to nine 59 × 86 mm cards per page, with optional crop marks |

**Keep a JSON backup.** Your library and drafts live in the current browser or desktop app. Clearing site data removes them. JSON stores the applied artwork or its URL. Keep original images and custom fonts separately. Card searches and remote artwork need an internet connection.

Print on A4 at actual size (100%) with headers and footers off. Try one sheet first and measure the distance between crop marks.

### Shortcuts

| Keys | Single card | Card set |
| --- | --- | --- |
| `Ctrl + S` | Current PNG | Set JSON |
| `Ctrl + Shift + S` | Current PNG | Current PNG |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Undo / redo | Undo / redo set changes |

Use `⌘` on macOS. Each template and the set have separate histories of up to 40 steps. Text fields use their own undo and redo while you type.

## Local development

Use Node.js 22+ and pnpm 10.32.1. From the repository root, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

- `pnpm test` runs the unit tests. `pnpm build` writes the web app to `docs/`. With Chrome installed, run `node scripts/check-editor.mjs` and `node scripts/check-workspace.mjs` after building.
- `pnpm dev:electron` starts the desktop app. On Windows, `pnpm build:exe` writes both packages to `release/`.
- For programmatic rendering, see the [browser example, Node.js server and five template references](guides/rendering.en.md).

## Data and credits

Card data and translations come from [YGOCDB](https://ygocdb.com/) and [YGOPRODeck](https://ygoprodeck.com/). [YGO Token](http://www.ygotoken.com/) provides online artwork.

- [LeaferJS](https://www.leaferjs.com/) for the powerful graphics rendering capabilities
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) for providing high-resolution card templates
- [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) provided the foundation for this project
- Editor interactions also draw on [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker) / [YGO Carder](https://github.com/lauqerm/ygocarder)

## Font Copyright Notice

The bundled font files (under `src/assets/yugioh-card/`) come from multiple type foundries. **All font copyrights and trademarks belong to their respective owners**, including but not limited to:

- DynaComware / DynaLab
- Arphic
- Emigre Graphics
- Adobe Systems
- SandollTypeBank / Fontworks / TypeBank
- Dr. Hann-Tzong Wang (HtWang Fonts)

These fonts are included for technical demonstration and educational purposes only, and **are not licensed for third-party commercial use** by this project. If you intend to use this project or its fonts commercially, please obtain proper licenses from the respective foundries. If you are a font copyright holder and believe this project infringes your rights, please contact us and we will remove the relevant font files immediately.
