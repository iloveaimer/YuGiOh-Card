[Back to Card Studio](../README.en.md)

# Rendering and template reference

In this repository, `yugioh-card` resolves to [packages](../packages). Install the workspace dependencies, serve `src/assets/yugioh-card` at `/yugioh-card`, serve `src/assets/image/blue-eyes-old.jpg` at `/blue-eyes-old.jpg` and add `<div id="card"></div>` to the page before loading this module.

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

See [export-card.js](../src/utils/export-card.js) for pixel ratios and canvas limits. The [Node.js example](../src/server.js) runs with `pnpm dev:node` from the repository root. Open the [demo](http://localhost:3000/) or [PNG](http://localhost:3000/card.png). Build the library in `dist/` with `pnpm build:lib`.

For the standard template, use an empty `icon` for Normal Spells and Normal Traps. Spell icons are `equip`, `field`, `quick-play`, `ritual` and `continuous`. Trap icons are `continuous` and `counter`.

## Data Properties

### Yu-Gi-Oh!

| Property Name | Description | Type | Options | Notes | Default |
| :---: | :---: | :---: | :---: | :---: | :---: |
| language | Language | enum | 'sc' / 'tc' / 'jp' / 'kr' / 'en' / 'astral' | Simplified Chinese / Traditional Chinese / Japanese / Korean / English / Astral | 'sc' |
| font | Font | enum | '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2' | DF KaiShu A Std W5 / XLSJ / XLSF / HKLW7 / HKLW5 / KT / Custom1 / Custom2 | '' |
| name | Card Name | string | — | — | '' |
| color | Card Name Color | string | — | — | '' |
| align | Card Name Alignment | enum | 'left' / 'center' / 'right' | Left / Center / Right | 'left' |
| nameZoom | Card name scale | number | 0.75–1.25 | English only | 1 |
| typeZoom | Monster or Spell/Trap type scale | number | 0.75–1.25 | English only | 1 |
| gradient | Whether Name Has Gradient | boolean | — | — | false |
| gradientColor1 | Gradient Color 1 | string | — | — | '#999999' |
| gradientColor2 | Gradient Color 2 | string | — | — | '#ffffff' |
| type | Type | enum | 'monster' / 'spell' / 'trap' / 'pendulum' | Monster / Spell / Trap / Pendulum | 'monster' |
| attribute | Attribute | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | Dark / Light / Earth / Water / Fire / Wind / Divine / None | 'dark' |
| icon | Spell/Trap Icon | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | Equip / Field / Quick-Play / Ritual / Continuous / Counter | '' |
| image | Center Image | string | — | — | '' |
| cardType | Card Type | enum | 'normal' / 'effect' / 'ritual' / 'fusion' / 'synchro' / 'xyz' / 'link' / 'token' | Normal / Effect / Ritual / Fusion / Synchro / XYZ / Link / Token | 'normal' |
| pendulumType | Pendulum Type | enum | 'normal-pendulum' / 'effect-pendulum' / 'ritual-pendulum' / 'fusion-pendulum' / 'synchro-pendulum' / 'xyz-pendulum' | Normal / Effect / Ritual / Fusion / Synchro / XYZ Pendulum | 'normal-pendulum' |
| level | Level | number | — | — | 0 |
| rank | Rank | number | — | — | 0 |
| pendulumScale | Left Pendulum Scale | number | 0–13 | Sets both scales by default | 0 |
| pendulumScaleRight | Right Pendulum Scale | number / null | Integer from 0 to 13 | Follows `pendulumScale` when omitted or `null` | null |
| pendulumDescription | Pendulum Effect | string | — | — | '' |
| pendulumDescriptionZoom | Pendulum effect text scale | number / null | 0.5–1.5 | Follows `descriptionZoom` when omitted or `null` | null |
| monsterType | Monster Type | string | — | — | '' |
| atkBar | Show ATK/DEF Bar | boolean | — | — | true |
| atk | ATK | number | — | ?：-1, ∞：-2 | 0 |
| def | DEF | number | — | ?：-1, ∞：-2 | 0 |
| arrowList | Link Arrows | array | [1,2,3,4,5,6,7,8] | [Top, Top-Right, Right, Bottom-Right, Bottom, Bottom-Left, Left, Top-Left] | [] |
| description | Effect Description | string | — | — | '' |
| firstLineCompress | Compress First Line | boolean | — | — | false |
| descriptionAlign | Center Effect Text | boolean | — | — | false |
| descriptionZoom | Effect Text Zoom | number | — | — | 1 |
| descriptionWeight | Effect Text Weight | number | — | — | 0 |
| package | Card Pack | string | — | — | '' |
| password | Card Password | string | — | — | '' |
| copyright | Copyright | enum | '' / 'en' / 'jp' / 'sc' | None / EN / JP / SC | '' |
| laser | Laser Mark | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | Style 1 / 2 / 3 / 4 | '' |
| rare | Rarity | enum | 'dt' / 'ur' / 'gr' / 'hr' / 'ser' / 'gser' / 'pser' | DT / UR / GR / HR / SER / GSER / PSER | '' |
| twentieth | Anniversary | string | '' / 'twentieth' | None / 20th | '' |
| radius | Rounded Corners | boolean | — | — | true |
| scale | Card Scale | number | — | — | 1 |

The Astral font mainly supports Japanese kana. Card lookup uses the name reading when available and keeps the original effect text. Enter kana directly or specify a reading with `[効果(こうか)]`.

### Rush Duel

| Property Name | Description | Type | Options | Notes | Default |
| :---: | :---: | :---: | :---: | :---: | :---: |
| language | Language | enum | 'sc' / 'jp' | Simplified Chinese / Japanese | 'sc' |
| name | Card Name | string | — | — | '' |
| color | Card Name Color | string | — | — | '' |
| type | Type | enum | 'monster' / 'spell' / 'trap' | Monster / Spell / Trap | 'monster' |
| attribute | Attribute | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | Dark / Light / Earth / Water / Fire / Wind / Divine / None | 'dark' |
| icon | Spell/Trap Icon | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | Equip / Field / Quick-Play / Ritual / Continuous / Counter | '' |
| image | Center Image | string | — | — | '' |
| cardType | Card Type | enum | 'normal' / 'effect' / 'ritual' / 'fusion' | Normal / Effect / Ritual / Fusion | 'normal' |
| level | Level | number | — | — | 0 |
| monsterType | Monster Type | string | — | — | '' |
| maximumAtk | Maximum ATK | number | — | — | 0 |
| atk | ATK | number | — | ?：-1 | 0 |
| def | DEF | number | — | ?：-1 | 0 |
| description | Effect Description | string | — | — | '' |
| firstLineCompress | Compress First Line | boolean | — | — | false |
| descriptionAlign | Center Effect Text | boolean | — | — | false |
| descriptionZoom | Effect Text Zoom | number | — | — | 1 |
| descriptionWeight | Effect Text Weight | number | — | — | 0 |
| package | Card Pack | string | — | — | '' |
| password | Card Password | string | — | — | '' |
| legend | Legendary | boolean | — | — | false |
| laser | Laser Mark | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | Style 1 / 2 / 3 / 4 | '' |
| rare | Rarity | enum | 'sr' / 'rr' / 'pser' | SR / RR / PSER | '' |
| radius | Rounded Corners | boolean | — | — | true |
| scale | Card Scale | number | — | — | 1 |

### Yu-Gi-Oh! Card Back

| Property Name | Description | Type | Options | Notes | Default |
| :---: | :---: | :---: | :---: | :---: | :---: |
| type | Card Back Type | enum | 'normal' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | Normal / Tormentor / Sky Dragon / Winged Dragon | 'normal' |
| logo | Logo | enum | 'ocg' / 'tcg' / 'rd' | OCG / TCG / RD | 'ocg' |
| konami | Show K mark | boolean | — | — | true |
| register | Show R mark | boolean | — | — | true |
| radius | Rounded Corners | boolean | — | — | true |
| scale | Card Scale | number | — | — | 1 |

### Field Center Card

| Property Name | Description | Type | Options | Notes | Default |
| :---: | :---: | :---: | :---: | :---: | :---: |
| image | Field Image | string | — | — | '' |
| cardBack | Is Card Back | boolean | — | — | false |
| radius | Rounded Corners | boolean | — | — | true |
| scale | Card Scale | number | — | — | 1 |

### Yu-Gi-Oh! Series 2

| Property Name | Description | Type | Options | Notes | Default |
| :---: | :---: | :---: | :---: | :---: | :---: |
| language | Language | enum | 'jp' | Japanese | 'jp' |
| font | Font | enum | '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2' | DF KaiShu A Std W5 / XLSJ / XLSF / HKLW7 / HKLW5 / KT / Custom1 / Custom2 | '' |
| name | Card Name | string | — | — | '' |
| color | Card Name Color | string | — | — | '' |
| align | Card Name Alignment | enum | 'left' / 'center' / 'right' | Left / Center / Right | 'left' |
| gradient | Whether Name Has Gradient | boolean | — | — | false |
| gradientColor1 | Gradient Color 1 | string | — | — | '#999999' |
| gradientColor2 | Gradient Color 2 | string | — | — | '#ffffff' |
| type | Type | enum | 'monster' / 'spell' / 'trap' | Monster / Spell / Trap | 'monster' |
| attribute | Attribute | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | Dark / Light / Earth / Water / Fire / Wind / Divine / None | 'dark' |
| icon | Spell/Trap Icon | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | Equip / Field / Quick-Play / Ritual / Continuous / Counter | '' |
| image | Center Image | string | — | — | '' |
| cardType | Card Type | enum | 'normal' / 'effect' / 'ritual' / 'fusion' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | Normal / Effect / Ritual / Fusion / Tormentor / Sky Dragon / Winged Dragon | 'normal' |
| level | Level | number | — | — | 0 |
| monsterType | Monster Type | string | — | — | '' |
| atk | ATK | number | — | ????：-1, X000：-2 | 0 |
| def | DEF | number | — | ????：-1, X000：-2 | 0 |
| description | Effect Description | string | — | — | '' |
| firstLineCompress | Compress First Line | boolean | — | — | false |
| descriptionAlign | Center Effect Text | boolean | — | — | false |
| descriptionZoom | Effect Text Zoom | number | — | — | 1 |
| descriptionWeight | Effect Text Weight | number | — | — | 0 |
| package | Card Pack | string | — | — | '' |
| password | Card Password | string | — | — | '' |
| copyright | Copyright | enum | '' / 'en' / 'jp' / 'sc' | None / EN / JP / SC | '' |
| laser | Laser Mark | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | Style 1 / 2 / 3 / 4 | '' |
| radius | Rounded Corners | boolean | — | — | true |
| scale | Card Scale | number | — | — | 1 |
