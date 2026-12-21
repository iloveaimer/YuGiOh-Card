<h1 align="center">YuGiOh-Card</h1>

<p align="center">
  <a href="./README.md">简体中文</a> · <strong>English</strong> · <a href="./README.ja.md">日本語</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/yugioh-card"><img src="https://img.shields.io/npm/v/yugioh-card" alt="npm"></a>
  <a href="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml"><img src="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml/badge.svg" alt="deploy"></a>
</p>

<p align="center">A Yu-Gi-Oh! card rendering tool built on LeaferJS and Canvas.</p>

<p align="center">
  <a href="#open-editor">Open editor</a> · <a href="#features">Features</a> · <a href="#getting-started">Guide</a> · <a href="#shortcuts">Keys</a> · <a href="#credits">Credits</a> · <a href="#development">Dev</a> · <a href="#rendering">Examples</a> · <a href="#template-reference">API</a> · <a href="#license">License</a>
</p>

<p align="center">
  <img src="guides/studio.en.png" alt="Card set with Blue-Eyes White Dragon selected, Pot of Greed and Mirror Force in the list, and editing controls on the right">
</p>

## Open editor

[https://iloveaimer.github.io/YuGiOh-Card/](https://iloveaimer.github.io/YuGiOh-Card/)

Windows x64 builds are on the [releases page](https://github.com/iloveaimer/YuGiOh-Card/releases/latest). See the [changelog](CHANGELOG.md).

## Features

| Capability | Details |
| :---: | :---: |
| Five card templates | Yu-Gi-Oh!, Rush Duel, card back, field center, and Series 2 |
| Card lookup | Search by name or passcode, plus random card and five name sources (YGOPro, Simplified Chinese official, Master Duel, NWBBS, CNOCG) |
| Card sets | Drag to reorder, batch numbering and rarity, linked renaming, set-wide checks |
| Batch export | Export PNGs in card order or as a ZIP; A4 printing with 9 cards per page and optional cut marks |
| Text layout | Japanese ruby, symbol insertion, independent left and right Pendulum scales and effect size |
| Card styling | Name gradients, attribute, level, ATK/DEF, Link arrows, authenticity mark, rarity |
| Fonts | 20+ built-in fonts; import TTF, OTF, WOFF, and WOFF2 |
| Drafts and library | Auto-saved drafts; personal library with categories, favorites, and the last 6 versions |
| Desktop and library | Portable and installer builds for Windows; also usable as an npm library in the browser or Node.js |

## Getting started

On Windows x64, choose **Portable** to run the app directly or **Setup** to install it.

### Single card

The editor opens with the original Blue-Eyes White Dragon artwork. Click the name or effect text in the preview to edit it. Switching between Monster, Spell, Trap and Pendulum keeps the artwork, text and stats you entered.

Choose from Yu-Gi-Oh!, Rush Duel, Card Back, Field Center Card and Series 2. With the standard Yu-Gi-Oh! template, **Add to set** copies the card into your current set. You can edit the original and the copy independently.

### More editing tools

| Feature | What you can do |
| :---: | :---: |
| **Card search** | Search the OCG database by name or passcode, or choose **Random Card**. |
| **Translations** | Choose from YGOPro, official Simplified Chinese, Master Duel, NWBBS and CNOCG names. |
| **Artwork** | Drop or paste an image, pan, zoom, crop or compare two images side by side. |
| **Card text** | Add furigana, insert symbols such as ① and ●, and adjust each Pendulum Scale and the Pendulum text size. |
| **Card design** | Change name colors and gradients, attributes, levels, ATK/DEF, Link Arrows, foil stamps and rarity. |
| **Fonts** | Choose from over 20 built-in fonts or import TTF, OTF, WOFF and WOFF2 files. |
| **PNG size** | Choose a scale from 0.5× to 5×, subject to browser canvas limits. |
| **Studio settings** | Pick an accent color, choose a light, dark or system theme, and toggle the “ガッチャ！” message after export. |

### Card set

The default set in the screenshot contains Blue-Eyes White Dragon, Pot of Greed and Mirror Force. The last two illustrations load online.

| Tool | What it does |
| :---: | :---: |
| **Set overview** | Drag cards to reorder them. Select several to assign consecutive numbers, change fonts or adjust rarity. |
| **Rename card** | Preview and update exact references to a name in 「」 in other cards’ effects. |
| **Check set** | Find duplicate names and numbers, review references and flag crowded text or low-resolution artwork. |
| **Batch export** | Save individual PNGs or a ZIP in set order. You can also render a batch from JSON files. |
| **A4 print / PDF** | Open from **Batch export**. Each sheet fits up to nine 59 × 86 mm cards, with optional crop marks. |

Print at **actual size (100%)** with headers and footers off.

### Drafts and backups

Drafts save automatically. After a reload, choose **Resume editing** to recover your draft. In **My library**, search by title or category, mark favorites, duplicate a work or open one of its six most recent saved revisions.

> **Back up your work as JSON before switching devices.** Drafts and saved works stay in the current browser or desktop app. Choose **Export** for one card or **Save set** for the whole set. Keep original artwork and custom fonts separately.

## Shortcuts

| Keys | Single card | Card set |
| :---: | :---: | :---: |
| `Ctrl + S` | Export current PNG | Save set JSON |
| `Ctrl + Shift + S` | Export current PNG | Export current PNG |
| `Ctrl + Z` | Undo | Undo set change |
| `Ctrl + Shift + Z` | Redo | Redo set change |

Use `⌘` instead of `Ctrl` on macOS. Each template and the set keep separate histories of up to 40 steps. Text fields use their own undo and redo while you type.

## Credits

| Data | Source |
| :---: | :---: |
| Card info & translations (Chinese / Japanese / Korean) | [ygocdb.com](https://ygocdb.com/) |
| English name / description / race | [ygoprodeck.com](https://ygoprodeck.com/) |
| Card artwork (1200×1200 WebP, all languages) | [ygotoken.com](http://www.ygotoken.com/) |

### Acknowledgments

- [LeaferJS](https://www.leaferjs.com/) renders the cards on Canvas.
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) provided the high-resolution card templates.
- This project is based on [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card).
- [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker) and [YGO Carder](https://github.com/lauqerm/ygocarder) inspired parts of the editor.

## Development

Use **Node.js 22+** and **pnpm 10.32.1**. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

| Command | Purpose |
| :---: | :---: |
| `pnpm dev:electron` | Start the Electron desktop app |
| `pnpm test` | Run unit tests |
| `pnpm build` | Build the web app in `docs/` |
| `pnpm build:exe` | Create the installer and portable app in `release/` on Windows |
| `pnpm build:lib` | Build the rendering library in `dist/` |

## Rendering

[yugioh-card · npm](https://www.npmjs.com/package/yugioh-card)

Both examples use the original Blue-Eyes White Dragon artwork. See the [rendering guide](guides/rendering.en.md) for frame, font and image paths.

### Render Blue-Eyes White Dragon in the browser

For a separate web project, install the renderer with `pnpm add yugioh-card`. Copy the `src/assets/yugioh-card` directory and `src/assets/image/blue-eyes-old.jpg` to your public directory. Add `<div id="card"></div>` to the page before loading the module.

```js
import { YugiohCard } from 'yugioh-card';

const card = new YugiohCard({
  view: document.querySelector('#card'),
  resourcePath: '/yugioh-card',
  data: {
    language: 'en',
    name: 'Blue-Eyes White Dragon',
    image: '/blue-eyes-old.jpg',
    attribute: 'light',
    level: 8,
    monsterType: 'Dragon/Normal',
    description: 'This legendary dragon is a powerful engine of destruction. Virtually invincible, very few have faced this awesome creature and lived to tell the tale.',
    atk: 3000,
    def: 2500,
    password: '89631139',
  },
});

await card.fontReady;
await card.leafer.export('blue-eyes.png', { screenshot: true });
```

### Save a PNG with Node.js

Run `pnpm dev:node` in the repository root, then open the [demo](http://localhost:3000/) or fetch the [PNG](http://localhost:3000/card.png). The server caches the image in memory and supports `HEAD` and conditional requests with `ETag`.

To write a single PNG, save the example below as `render.mjs` in the repository root and run `node render.mjs`. It uses the card text and artwork in this repository. For a separate project, install `skia-canvas@2` alongside the renderer and adjust the asset paths.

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
  await new Promise(done => card.leafer.waitViewCompleted(done));
  const png = await card.leafer.canvas.view.toBuffer('png');
  await writeFile('blue-eyes.png', png);
} finally {
  card.leafer.destroy();
}
```

[Card editor](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/components/YugiohCard.vue) · [Sample cards](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/assets/demo/classic-cards.js) · [Image export](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/utils/export-card.js) · [LeaferJS export options](https://www.leaferjs.com/ui/guide/basic/export.html) · [Node.js server](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/server.js)

## Template reference

Select a template to see its `data` fields, allowed values and defaults.

[Yu-Gi-Oh!](#yu-gi-oh-yugiohcard) · [Rush Duel](#rush-duel-rushduelcard) · [Yu-Gi-Oh! Card Back](#yu-gi-oh-card-back-yugiohbackcard) · [Field Center Card](#field-center-card-fieldcentercard) · [Yu-Gi-Oh! Series 2](#yu-gi-oh-series-2-yugiohseries2card)

### Yu-Gi-Oh! `YugiohCard`

|    Property Name    |        Description        |  Type   |                                                                Options                                                                |                                      Notes                                      |      Default      |
| :-----------------: | :-----------------------: | :-----: | :-----------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------: | :---------------: |
|      language       |         Language          |  enum   |                                              'sc' / 'tc' / 'jp' / 'kr' / 'en' / 'astral'                                              | Simplified Chinese / Traditional Chinese / Japanese / Korean / English / Astral |       'sc'        |
|        font         |           Font            |  enum   |                             '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2'                             |       DF KaiShu A Std W5 / XLSJ / XLSF / HKLW7 / HKLW5 / KT / Custom1 / Custom2        |        ''         |
|        name         |         Card Name         | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
|        color        |      Card Name Color      | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
|        align        |    Card Name Alignment    |  enum   |                                                      'left' / 'center' / 'right'                                                      |                              Left / Center / Right                              |      'left'       |
| nameZoom | Card name scale | number | 0.75–1.25 | English only | 1 |
| typeZoom | Monster or Spell/Trap type scale | number | 0.75–1.25 | English only | 1 |
|      gradient       | Whether Name Has Gradient | boolean |                                                                   —                                                                   |                                        —                                        |       false       |
|   gradientColor1    |     Gradient Color 1      | string  |                                                                   —                                                                   |                                        —                                        |     '#999999'     |
|   gradientColor2    |     Gradient Color 2      | string  |                                                                   —                                                                   |                                        —                                        |     '#ffffff'     |
|        type         |           Type            |  enum   |                                               'monster' / 'spell' / 'trap' / 'pendulum'                                               |                        Monster / Spell / Trap / Pendulum                        |     'monster'     |
|      attribute      |         Attribute         |  enum   |                                'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / ''                                 |           Dark / Light / Earth / Water / Fire / Wind / Divine / None            |      'dark'       |
|        icon         |      Spell/Trap Icon      |  enum   |                                'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter'                                 |           Equip / Field / Quick-Play / Ritual / Continuous / Counter            |        ''         |
|        image        |       Center Image        | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
|      cardType       |         Card Type         |  enum   |                           'normal' / 'effect' / 'ritual' / 'fusion' / 'synchro' / 'xyz' / 'link' / 'token'                            |        Normal / Effect / Ritual / Fusion / Synchro / XYZ / Link / Token         |     'normal'      |
|    pendulumType     |       Pendulum Type       |  enum   | 'normal-pendulum' / 'effect-pendulum' / 'ritual-pendulum' / 'fusion-pendulum' / 'synchro-pendulum' / 'xyz-pendulum' |        Normal / Effect / Ritual / Fusion / Synchro / XYZ Pendulum        | 'normal-pendulum' |
|        level        |           Level           | number  |                                                                   —                                                                   |                                        —                                        |         0         |
|        rank         |           Rank            | number  |                                                                   —                                                                   |                                        —                                        |         0         |
| pendulumScale | Left Pendulum Scale | number | 0–13 | Sets both scales by default | 0 |
| pendulumScaleRight | Right Pendulum Scale | number / null | Integer from 0 to 13 | Follows `pendulumScale` when omitted or `null` | null |
| pendulumDescription |      Pendulum Effect      | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
| pendulumDescriptionZoom | Pendulum effect text scale | number / null | 0.5–1.5 | Follows `descriptionZoom` when omitted or `null` | null |
|     monsterType     |       Monster Type        | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
|       atkBar        |     Show ATK/DEF Bar      | boolean |                                                                   —                                                                   |                                        —                                        |       true        |
|         atk         |            ATK            | number  |                                                                   —                                                                   |                                  ?：-1, ∞：-2                                   |         0         |
|         def         |            DEF            | number  |                                                                   —                                                                   |                                  ?：-1, ∞：-2                                   |         0         |
|      arrowList      |        Link Arrows        |  array  |                                                           [1,2,3,4,5,6,7,8]                                                           |   [Top, Top-Right, Right, Bottom-Right, Bottom, Bottom-Left, Left, Top-Left]    |        []         |
|     description     |    Effect Description     | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
|  firstLineCompress  |    Compress First Line    | boolean |                                                                   —                                                                   |                                        —                                        |       false       |
|  descriptionAlign   |    Center Effect Text     | boolean |                                                                   —                                                                   |                                        —                                        |       false       |
|   descriptionZoom   |     Effect Text Zoom      | number  |                                                                   —                                                                   |                                        —                                        |         1         |
|  descriptionWeight  |    Effect Text Weight     | number  |                                                                   —                                                                   |                                        —                                        |         0         |
|       package       |         Card Pack         | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
|      password       |       Card Password       | string  |                                                                   —                                                                   |                                        —                                        |        ''         |
|      copyright      |         Copyright         |  enum   |                                                        '' / 'en' / 'jp' / 'sc'                                                        |                               None / EN / JP / SC                               |        ''         |
|        laser        |        Laser Mark         |  enum   |                                            '' / 'laser1' / 'laser2' / 'laser3' / 'laser4'                                             |                               Style 1 / 2 / 3 / 4                               |        ''         |
|        rare         |          Rarity           |  enum   |                                          'dt' / 'ur' / 'gr' / 'hr' / 'ser' / 'gser' / 'pser'                                          |                      DT / UR / GR / HR / SER / GSER / PSER                      |        ''         |
|      twentieth      |        Anniversary        | string  |                                                           '' / 'twentieth'                                                            |                                   None / 20th                                   |        ''         |
|       radius        |      Rounded Corners      | boolean |                                                                   —                                                                   |                                        —                                        |       true        |
|        scale        |        Card Scale         | number  |                                                                   —                                                                   |                                        —                                        |         1         |

The Astral font mainly supports Japanese kana. Card lookup uses the name reading when available and keeps the original effect text. Enter kana directly or specify a reading with `[効果(こうか)]`.

### Rush Duel `RushDuelCard`

|   Property Name   |     Description     |  Type   |                                     Options                                      |                           Notes                            |  Default  |
| :---------------: | :-----------------: | :-----: | :------------------------------------------------------------------------------: | :--------------------------------------------------------: | :-------: |
|     language      |      Language       |  enum   |                                   'sc' / 'jp'                                    |               Simplified Chinese / Japanese                |   'sc'    |
|       name        |      Card Name      | string  |                                        —                                         |                             —                              |    ''     |
|       color       |   Card Name Color   | string  |                                        —                                         |                             —                              |    ''     |
|       type        |        Type         |  enum   |                           'monster' / 'spell' / 'trap'                           |                   Monster / Spell / Trap                   | 'monster' |
|     attribute     |      Attribute      |  enum   |      'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / ''      | Dark / Light / Earth / Water / Fire / Wind / Divine / None |  'dark'   |
|       icon        |   Spell/Trap Icon   |  enum   |      'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter'      | Equip / Field / Quick-Play / Ritual / Continuous / Counter |    ''     |
|       image       |    Center Image     | string  |                                        —                                         |                             —                              |    ''     |
|     cardType      |      Card Type      |  enum   |                    'normal' / 'effect' / 'ritual' / 'fusion'                     |             Normal / Effect / Ritual / Fusion              | 'normal'  |
|       level       |        Level        | number  |                                        —                                         |                             —                              |     0     |
|    monsterType    |    Monster Type     | string  |                                        —                                         |                             —                              |    ''     |
|    maximumAtk     |     Maximum ATK     | number  |                                        —                                         |                             —                              |     0     |
|        atk        |         ATK         | number  |                                        —                                         |                           ?：-1                            |     0     |
|        def        |         DEF         | number  |                                        —                                         |                           ?：-1                            |     0     |
|    description    | Effect Description  | string  |                                        —                                         |                             —                              |    ''     |
| firstLineCompress | Compress First Line | boolean |                                        —                                         |                             —                              |   false   |
| descriptionAlign  | Center Effect Text  | boolean |                                        —                                         |                             —                              |   false   |
|  descriptionZoom  |  Effect Text Zoom   | number  |                                        —                                         |                             —                              |     1     |
| descriptionWeight | Effect Text Weight  | number  |                                        —                                         |                             —                              |     0     |
|      package      |      Card Pack      | string  |                                        —                                         |                             —                              |    ''     |
|     password      |    Card Password    | string  |                                        —                                         |                             —                              |    ''     |
|      legend       |      Legendary      | boolean |                                        —                                         |                             —                              |   false   |
|       laser       |     Laser Mark      |  enum   |                  '' / 'laser1' / 'laser2' / 'laser3' / 'laser4'                  |                    Style 1 / 2 / 3 / 4                     |    ''     |
|       rare        |       Rarity        |  enum   | 'sr' / 'rr' / 'pser' | SR / RR / PSER |    ''     |
|      radius       |   Rounded Corners   | boolean |                                        —                                         |                             —                              |   true    |
|       scale       |     Card Scale      | number  |                                        —                                         |                             —                              |     1     |

### Yu-Gi-Oh! Card Back `YugiohBackCard`

| Property Name |   Description   |  Type   |                         Options                         |                      Notes                      | Default  |
| :-----------: | :-------------: | :-----: | :-----------------------------------------------------: | :---------------------------------------------: | :------: |
|     type      | Card Back Type  |  enum   | 'normal' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | Normal / Tormentor / Sky Dragon / Winged Dragon | 'normal' |
|     logo      |      Logo       |  enum   |                  'ocg' / 'tcg' / 'rd'                   |                 OCG / TCG / RD                  |  'ocg'   |
|    konami     |   Show K mark   | boolean |                            —                            |                        —                        |   true   |
|   register    |   Show R mark   | boolean |                            —                            |                        —                        |   true   |
|    radius     | Rounded Corners | boolean |                            —                            |                        —                        |   true   |
|     scale     |   Card Scale    | number  |                            —                            |                        —                        |    1     |

### Field Center Card `FieldCenterCard`

| Property Name |   Description   |  Type   | Options | Notes | Default |
| :-----------: | :-------------: | :-----: | :-----: | :---: | :-----: |
|     image     |   Field Image   | string  |    —    |   —   |   ''    |
|   cardBack    |  Is Card Back   | boolean |    —    |   —   |  false  |
|    radius     | Rounded Corners | boolean |    —    |   —   |  true   |
|     scale     |   Card Scale    | number  |    —    |   —   |    1    |

### Yu-Gi-Oh! Series 2 `YugiohSeries2Card`

|   Property Name   |        Description        |  Type   |                                         Options                                          |                                   Notes                                    |  Default  |
| :---------------: | :-----------------------: | :-----: | :--------------------------------------------------------------------------------------: | :------------------------------------------------------------------------: | :-------: |
|     language      |         Language          |  enum   |                                           'jp'                                           |                                  Japanese                                  |   'jp'    |
|       font        |           Font            |  enum   |        '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2'        |     DF KaiShu A Std W5 / XLSJ / XLSF / HKLW7 / HKLW5 / KT / Custom1 / Custom2     |    ''     |
|       name        |         Card Name         | string  |                                            —                                             |                                     —                                      |    ''     |
|       color       |      Card Name Color      | string  |                                            —                                             |                                     —                                      |    ''     |
|       align       |    Card Name Alignment    |  enum   |                               'left' / 'center' / 'right'                                |                           Left / Center / Right                            |  'left'   |
|     gradient      | Whether Name Has Gradient | boolean |                                            —                                             |                                     —                                      |   false   |
|  gradientColor1   |     Gradient Color 1      | string  |                                            —                                             |                                     —                                      | '#999999' |
|  gradientColor2   |     Gradient Color 2      | string  |                                            —                                             |                                     —                                      | '#ffffff' |
|       type        |           Type            |  enum   |                               'monster' / 'spell' / 'trap'                               |                           Monster / Spell / Trap                           | 'monster' |
|     attribute     |         Attribute         |  enum   |          'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / ''          |         Dark / Light / Earth / Water / Fire / Wind / Divine / None         |  'dark'   |
|       icon        |      Spell/Trap Icon      |  enum   |          'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter'          |         Equip / Field / Quick-Play / Ritual / Continuous / Counter         |    ''     |
|       image       |       Center Image        | string  |                                            —                                             |                                     —                                      |    ''     |
|     cardType      |         Card Type         |  enum   | 'normal' / 'effect' / 'ritual' / 'fusion' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | Normal / Effect / Ritual / Fusion / Tormentor / Sky Dragon / Winged Dragon | 'normal'  |
|       level       |           Level           | number  |                                            —                                             |                                     —                                      |     0     |
|    monsterType    |       Monster Type        | string  |                                            —                                             |                                     —                                      |    ''     |
|        atk        |            ATK            | number  |                                            —                                             |                             ????：-1, X000：-2                             |     0     |
|        def        |            DEF            | number  |                                            —                                             |                             ????：-1, X000：-2                             |     0     |
|    description    |    Effect Description     | string  |                                            —                                             |                                     —                                      |    ''     |
| firstLineCompress |    Compress First Line    | boolean |                                            —                                             |                                     —                                      |   false   |
| descriptionAlign  |    Center Effect Text     | boolean |                                            —                                             |                                     —                                      |   false   |
|  descriptionZoom  |     Effect Text Zoom      | number  |                                            —                                             |                                     —                                      |     1     |
| descriptionWeight |    Effect Text Weight     | number  |                                            —                                             |                                     —                                      |     0     |
|      package      |         Card Pack         | string  |                                            —                                             |                                     —                                      |    ''     |
|     password      |       Card Password       | string  |                                            —                                             |                                     —                                      |    ''     |
|     copyright     |         Copyright         |  enum   |                                 '' / 'en' / 'jp' / 'sc'                                  |                            None / EN / JP / SC                             |    ''     |
|       laser       |        Laser Mark         |  enum   |                      '' / 'laser1' / 'laser2' / 'laser3' / 'laser4'                      |                            Style 1 / 2 / 3 / 4                             |    ''     |
|      radius       |      Rounded Corners      | boolean |                                            —                                             |                                     —                                      |   true    |
|       scale       |        Card Scale         | number  |                                            —                                             |                                     —                                      |     1     |

## Font Copyright Notice

The bundled font files (under `src/assets/yugioh-card/`) come from multiple type foundries. **All font copyrights and trademarks belong to their respective owners**, including but not limited to:

- DynaComware / DynaLab
- Arphic
- Emigre Graphics
- Adobe Systems
- SandollTypeBank / Fontworks / TypeBank
- Dr. Hann-Tzong Wang (HtWang Fonts)

These fonts are included for technical demonstration and educational purposes only, and **are not licensed for third-party commercial use** by this project. If you intend to use this project or its fonts commercially, please obtain proper licenses from the respective foundries. If you are a font copyright holder and believe this project infringes your rights, please contact us and we will remove the relevant font files immediately.

## License

Copyright (C) 2023-present iloveaimer

The editor (everything outside `packages/` and the fonts) is licensed under the [GNU AGPL v3](LICENSE). If you modify it and offer it to others over a network, you must publish your source.

The `yugioh-card` renderer under `packages/` stays MIT, see [packages/LICENSE](packages/LICENSE), so other projects can import it directly.

This project is built on [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card). Files inherited from upstream have been modified; see the Git history for the changes. Those files remain MIT, see [LICENSE-MIT](LICENSE-MIT).

Font files are not covered by either license. Copyright belongs to the respective foundries; commercial use requires a separate license.

By submitting code to this repository, you agree to license your contribution under the terms above.

---

[Pages deployments](https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml) · [AGPL-3.0 license](LICENSE) · [Back to getting started ↑](#getting-started)
