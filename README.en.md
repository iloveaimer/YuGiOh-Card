<h1 align="center">🎉 Yu-Gi-Oh! Card - YuGiOh-Card 🎉</h1>

<div align="center">
  <p><a href="./README.md">简体中文</a> | English | <a href="./README.ja.md">日本語</a></p>
</div>

<p align="center">
  <a href="https://www.npmjs.org/package/yugioh-card">
    <img src="https://img.shields.io/npm/v/yugioh-card.svg">
  </a>
  <a href="https://www.npmjs.org/package/yugioh-card">
    <img src="https://img.shields.io/npm/dt/yugioh-card.svg">
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-yellow.svg">
  </a>
</p>

<p align="center">A visual Yu-Gi-Oh! card maker with Canvas rendering, OCG card search, random generation, HD artwork, and desktop EXE packaging</p>

<p align="center">
  <img src="src/assets/image/banner.jpg">
</p>

## Card Studio

Card Studio opens in **Single card** mode with five templates and the original Blue-Eyes White Dragon artwork. Changing a card’s type preserves its name, effect, artwork and stats. Each template keeps a separate draft until the page reloads.

The bottom right of the preview groups random selection, phonetics, import, export, reset, image scale and PNG export. After a reset, search, random selection, phonetic conversion or import, choose **Undo replacement** before editing again or switching cards.

The **Card set** tab starts with Blue-Eyes White Dragon, Pot of Greed and Mirror Force. The latter two illustrations load online. Batch export is available here for the current set or external JSON files with a choice of template. Choose **Sample sets** and **Mist Harbor** to try linked renaming.

- **Rename card** lets you update linked names. Try renaming the sample card 雾港灯塔 to 雾港长明灯. Select **Update references**, review the affected text, then choose **Apply rename**. **Undo rename** restores the most recent rename if you haven't added or removed cards or edited the affected fields since then.
- **Check set** flags duplicate card names and set numbers. It matches only full names enclosed in 「」 in effect and Pendulum effect text. References marked **Outside set** may name an archetype or another card. Select a reference to review its source.
- **Save set** downloads the entire set as JSON. **Open set** also accepts a JSON array of cards using the standard template. **Drafts are not saved automatically.** Save before refreshing, leaving the page, or opening another set.

## ✨ Features

| Feature                   | Description                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------- |
| 🔍 **OCG card search** | Search by passcode or name. Choose among matches by translated name and passcode. |
| 🗂️ **Editor sections** | In Single card mode, jump to Basics, Artwork, Text or Finish. Each template keeps a draft until the page reloads. Export JSON to keep your work. |
| 🎲 **Random Card**        | Pick a random card from the full OCG database                                          |
| 🌐 **Multi-Locale Names** | YGOPro / Simplified Chinese / Master Duel / NWBBS / CNOCG                              |
| 🖼️ **Artwork** | Drop a file or paste an image outside text fields. Pan and zoom to crop to the frame. JSON stores only the applied image. |
| ✍️ **Card text** | Insert ① or ● at the cursor, wrap a selection in brackets, and adjust the right Pendulum scale and effect text size independently. |
| 🎨 **Full Customization** | Card name color/gradient, type/attribute/level/ATK-DEF, link arrows, laser marks, rarities |
| 🖋️ **Multi-Font**          | 20+ built-in fonts (SC/TC/JP/EN) + custom font import (woff2/ttf/otf)                  |
| 📦 **Export** | Import or export JSON. Press Ctrl / ⌘ + S for PNG. Select 0.5× to 5× and check the displayed pixel dimensions for canvas limits. |
| 🖥️ **Desktop App**        | Windows EXE, standalone, no browser needed                                             |

> **Data Sources**
>
> | Data | Source |
> | ---- | ------ |
> | Card info & translations (Chinese / Japanese / Korean) | [ygocdb.com](https://ygocdb.com/) |
> | English name / description / race | [ygoprodeck.com](https://ygoprodeck.com/) |
> | Card artwork (1200×1200 WebP, all languages) | [ygotoken.com](http://www.ygotoken.com/) |

Currently there are 5 types of cards: 🚀🚀🚀🚀🚀

- 1️⃣ Yu-Gi-Oh!
- 2️⃣ Rush Duel
- 3️⃣ Yu-Gi-Oh! Card Back
- 4️⃣ Field Center Card
- 5️⃣ Yu-Gi-Oh! Series 2

## 🫡 Special Thanks

- [LeaferJS](https://www.leaferjs.com/) for the powerful graphics rendering capabilities
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) for providing high-resolution card templates
- [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) this project is forked and built upon their work
- Editor interactions also draw on [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker) / [YGO Carder](https://github.com/lauqerm/ygocarder)

## 🚩 Online Demo

> [https://iloveaimer.github.io/YuGiOh-Card/](https://iloveaimer.github.io/YuGiOh-Card/)

## ⚡ Quick Start

Requirements: Node.js 22+ and pnpm.

`pnpm add yugioh-card`

### Workspace Development

```bash
pnpm install
pnpm dev            # Web development
pnpm dev:electron   # Electron desktop app
pnpm build:exe      # Package Windows EXE
```

#### 📦 Package Windows EXE

```bash
pnpm build:exe
```

Outputs an NSIS installer to `release/`. Supports window memory, F12 DevTools, F5 refresh.

### Browser

```js
// Optional: YugiohCard, RushDuelCard, YugiohBackCard, FieldCenterCard, YugiohSeries2Card
import { YugiohCard } from 'yugioh-card';

const card = new YugiohCard({
  view: 'xxx', // div container
  data: {
    ..., // see Data properties below
  },
  resourcePath: 'xxx', // path to static resources, copy src/assets/yugioh-card folder to your project or server
});

// Export image, for more export options refer to https://www.leaferjs.com/ui/guide/basic/export.html
card.leafer.export('xxx.png', {
  screenshot: true,
  pixelRatio: devicePixelRatio,
  scale: 3, // export resolution: 1x=1394×2031, up to 5x
});
```

### Node.js

Before running the Node.js example, make sure your local Node.js version is 22 or higher.

`pnpm add skia-canvas@2`

Run `pnpm dev:node` in the repository root to open the [demo](http://localhost:3000/) or fetch the [PNG](http://localhost:3000/card.png). The server caches the rendered demo in memory and supports `HEAD` and conditional requests with `ETag`.

```js
import http from 'node:http';
import path from 'node:path';
import skia from 'skia-canvas';
import { YugiohCard } from 'yugioh-card';

const card = new YugiohCard({
  data: { /* See Data Properties below */ },
  resourcePath: path.resolve('./src/assets/yugioh-card'),
  skia,
});

async function renderPng() {
  try {
    const { data, error } = await card.leafer.export('png', { screenshot: true, blob: true });
    if (!data) throw error || new Error('PNG export failed');
    return data;
  } finally {
    card.leafer.destroy();
  }
}

const png = await renderPng();
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'image/png' });
  res.end(png);
}).listen(3000);
```

## 🔎 Example Code

[Example Code](src/components/YugiohCard.vue)

## 📖 Data Properties

### Yu-Gi-Oh!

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

### Rush Duel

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

### Yu-Gi-Oh! Card Back

| Property Name |   Description   |  Type   |                         Options                         |                      Notes                      | Default  |
| :-----------: | :-------------: | :-----: | :-----------------------------------------------------: | :---------------------------------------------: | :------: |
|     type      | Card Back Type  |  enum   | 'normal' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | Normal / Tormentor / Sky Dragon / Winged Dragon | 'normal' |
|     logo      |      Logo       |  enum   |                  'ocg' / 'tcg' / 'rd'                   |                 OCG / TCG / RD                  |  'ocg'   |
|    konami     |   Show K mark   | boolean |                            —                            |                        —                        |   true   |
|   register    |   Show R mark   | boolean |                            —                            |                        —                        |   true   |
|    radius     | Rounded Corners | boolean |                            —                            |                        —                        |   true   |
|     scale     |   Card Scale    | number  |                            —                            |                        —                        |    1     |

### Field Center Card

| Property Name |   Description   |  Type   | Options | Notes | Default |
| :-----------: | :-------------: | :-----: | :-----: | :---: | :-----: |
|     image     |   Field Image   | string  |    —    |   —   |   ''    |
|   cardBack    |  Is Card Back   | boolean |    —    |   —   |  false  |
|    radius     | Rounded Corners | boolean |    —    |   —   |  true   |
|     scale     |   Card Scale    | number  |    —    |   —   |    1    |

### Yu-Gi-Oh! Series 2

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

## ⚖️ Font Copyright Notice

The bundled font files (under `src/assets/yugioh-card/`) come from multiple type foundries. **All font copyrights and trademarks belong to their respective owners**, including but not limited to:

- DynaComware / DynaLab
- Arphic
- Emigre Graphics
- Adobe Systems
- SandollTypeBank / Fontworks / TypeBank
- Dr. Hann-Tzong Wang (HtWang Fonts)

These fonts are included for technical demonstration and educational purposes only, and **are not licensed for third-party commercial use** by this project. If you intend to use this project or its fonts commercially, please obtain proper licenses from the respective foundries. If you are a font copyright holder and believe this project infringes your rights, please contact us and we will remove the relevant font files immediately.
