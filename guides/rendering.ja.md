[カード工房に戻る](../README.ja.md)

# カード描画とテンプレートの引数

このリポジトリでは `yugioh-card` は [packages](../packages) を参照します。依存関係をインストールし、`src/assets/yugioh-card` を `/yugioh-card` で配信し、`src/assets/image/blue-eyes-old.jpg` を `/blue-eyes-old.jpg` に配置します。ページに `<div id="card"></div>` を置いてから次のモジュールを読み込みます。

```js
import { YugiohCard } from 'yugioh-card';

const card = new YugiohCard({
  view: document.querySelector('#card'),
  resourcePath: '/yugioh-card',
  data: {
    language: 'jp',
    name: '青眼の白龍',
    image: '/blue-eyes-old.jpg',
    attribute: 'light',
    level: 8,
    monsterType: 'ドラゴン族/通常',
    description: '高い攻撃力を誇る伝説のドラゴン。どんな相手でも粉砕する、その破壊力は計り知れない。',
    atk: 3000,
    def: 2500,
    password: '89631139',
  },
});

await card.fontReady;
await card.leafer.export('blue-eyes.png', { screenshot: true });
```

倍率とキャンバスの上限については [export-card.js](../src/utils/export-card.js) を参照してください。[Node.js の例](../src/server.js) はルートで `pnpm dev:node` を実行し、[サンプル](http://localhost:3000/) または [PNG](http://localhost:3000/card.png) で確認できます。`pnpm build:lib` はライブラリを `dist/` に出力します。

標準テンプレートでは通常魔法・通常罠の `icon` は空文字です。魔法には `equip`、`field`、`quick-play`、`ritual`、`continuous`、罠には `continuous`、`counter` を指定できます。

## Data 属性

### 遊戯王OCG

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| --- | --- | --- | --- | --- | --- |
| language | 言語 | enum | 'sc' / 'tc' / 'jp' / 'kr' / 'en' / 'astral' | 簡体字/繁体字/日本語/韓国語/英語/アストラル | 'sc' |
| font | フォント | enum | '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2' / 'fzlb' / 'hktfw5' / 'dfgls4' / 'dfgls5' / 'rodin' / 'custom' | デフォルト/各種内蔵フォント/カスタム | '' |
| name | カード名 | string | — | — | '' |
| color | カード名の色 | string | — | — | '' |
| align | カード名の位置 | enum | 'left' / 'center' / 'right' | 左揃え/中央/右揃え | 'left' |
| nameZoom | カード名の文字倍率 | number | 0.75–1.25 | 英語のみ | 1 |
| typeZoom | 種族・種別の文字倍率 | number | 0.75–1.25 | 英語のみ | 1 |
| gradient | グラデーション | boolean | — | — | false |
| gradientColor1 | グラデ色1 | string | — | — | '#999999' |
| gradientColor2 | グラデ色2 | string | — | — | '#ffffff' |
| type | 種類 | enum | 'monster' / 'spell' / 'trap' / 'pendulum' | モンスター/魔法/罠/ペンデュラム | 'monster' |
| attribute | 属性 | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | 闇/光/地/水/炎/風/神/なし | 'dark' |
| icon | 魔法・罠アイコン | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | 装備/フィールド/速攻/儀式/永続/カウンター | '' |
| image | カード画像 | string | — | — | '' |
| cardType | カードタイプ | enum | 'normal' / 'effect' / 'ritual' / 'fusion' / 'synchro' / 'xyz' / 'link' / 'token' | 通常/効果/儀式/融合/シンクロ/エクシーズ/リンク/トークン | 'normal' |
| pendulumType | Pタイプ | enum | 'normal-pendulum' / 'effect-pendulum' / 'ritual-pendulum' / 'fusion-pendulum' / 'synchro-pendulum' / 'xyz-pendulum' | 通常P/効果P/儀式P/融合P/シンクロP/エクシーズP | 'normal-pendulum' |
| level | レベル | number | — | — | 0 |
| rank | ランク | number | — | — | 0 |
| pendulumScale | 左のPスケール | number | 0–13 | 既定では左右に適用 | 0 |
| pendulumScaleRight | 右のPスケール | number / null | 0–13 の整数 | 省略時または `null` の場合は `pendulumScale` に連動 | null |
| pendulumDescription | P効果 | string | — | — | '' |
| pendulumDescriptionZoom | P効果の文字倍率 | number / null | 0.5–1.5 | 省略時または `null` の場合は `descriptionZoom` に連動 | null |
| monsterType | 種族 | string | — | — | '' |
| atkBar | ATKバー | boolean | — | — | true |
| atk | 攻撃力 | number | — | ?：-1、∞：-2 | 0 |
| def | 守備力 | number | — | ?：-1、∞：-2 | 0 |
| arrowList | リンクマーカー | array | [1, 2, 3, 4, 5, 6, 7, 8] | [上, 右上, 右, 右下, 下, 左下, 左, 左上] | [] |
| description | 効果テキスト | string | — | — | '' |
| firstLineCompress | 先頭行圧縮 | boolean | — | — | false |
| descriptionAlign | テキスト中央揃え | boolean | — | — | false |
| descriptionZoom | テキスト拡大 | number | — | — | 1 |
| descriptionWeight | テキスト太さ | number | — | — | 0 |
| package | パック番号 | string | — | — | '' |
| password | パスワード | string | — | — | '' |
| copyright | 著作権表記 | enum | '' / 'en' / 'jp' / 'sc' | なし/英語/日本語/簡体字 | '' |
| laser | ホログラム | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | スタイル1/2/3/4 | '' |
| rare | レアリティ | enum | 'dt' / 'ur' / 'gr' / 'hr' / 'ser' / 'gser' / 'pser' | DT/UR/GR/HR/SER/GSER/PSER | '' |
| twentieth | 周年 | string | '' / 'twentieth' | なし/20周年 | '' |
| radius | 角丸 | boolean | — | — | true |
| scale | 拡大率 | number | — | — | 1 |

アストラル文字のフォントは主に仮名に対応しています。カード検索ではカード名の読み仮名を優先し、効果テキストは取得した原文を保持します。仮名で入力するか、`[効果(こうか)]` のように読みを指定してください。

### ラッシュデュエル

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| --- | --- | --- | --- | --- | --- |
| language | 言語 | enum | 'sc' / 'jp' | 簡体字/日本語 | 'sc' |
| name | カード名 | string | — | — | '' |
| color | カード名の色 | string | — | — | '' |
| type | 種類 | enum | 'monster' / 'spell' / 'trap' | モンスター/魔法/罠 | 'monster' |
| attribute | 属性 | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | 闇/光/地/水/炎/風/神/なし | 'dark' |
| icon | 魔法・罠アイコン | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | 装備/フィールド/速攻/儀式/永続/カウンター | '' |
| image | カード画像 | string | — | — | '' |
| cardType | カードタイプ | enum | 'normal' / 'effect' / 'ritual' / 'fusion' | 通常/効果/儀式/融合 | 'normal' |
| level | レベル | number | — | — | 0 |
| monsterType | 種族 | string | — | — | '' |
| maximumAtk | マキシマム攻撃力 | number | — | — | 0 |
| atk | 攻撃力 | number | — | ?：-1 | 0 |
| def | 守備力 | number | — | ?：-1 | 0 |
| description | 効果テキスト | string | — | — | '' |
| firstLineCompress | 先頭行圧縮 | boolean | — | — | false |
| descriptionAlign | テキスト中央揃え | boolean | — | — | false |
| descriptionZoom | テキスト拡大 | number | — | — | 1 |
| descriptionWeight | テキスト太さ | number | — | — | 0 |
| package | パック番号 | string | — | — | '' |
| password | パスワード | string | — | — | '' |
| legend | レジェンド | boolean | — | — | false |
| laser | ホログラム | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | スタイル1/2/3/4 | '' |
| rare | レアリティ | enum | 'sr' / 'rr' / 'pser' | SR / RR / PSER | '' |
| radius | 角丸 | boolean | — | — | true |
| scale | 拡大率 | number | — | — | 1 |

### カード裏面

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| --- | --- | --- | --- | --- | --- |
| type | 裏面タイプ | enum | 'normal' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | 通常/巨神兵/天空龍/翼神龍 | 'normal' |
| logo | ロゴ | enum | 'ocg' / 'tcg' / 'rd' | OCG/TCG/RD | 'ocg' |
| konami | Kマーク | boolean | — | — | true |
| register | Rマーク | boolean | — | — | true |
| radius | 角丸 | boolean | — | — | true |
| scale | 拡大率 | number | — | — | 1 |

### フィールドセンターカード

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| --- | --- | --- | --- | --- | --- |
| image | フィールド画像 | string | — | — | '' |
| cardBack | 裏面モード | boolean | — | — | false |
| radius | 角丸 | boolean | — | — | true |
| scale | 拡大率 | number | — | — | 1 |

### 遊戯王 第2期

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| --- | --- | --- | --- | --- | --- |
| language | 言語 | enum | 'jp' | 日本語 | 'jp' |
| font | フォント | enum | '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2' / 'fzlb' / 'hktfw5' / 'dfgls4' / 'dfgls5' / 'rodin' | デフォルト/各種内蔵フォント | '' |
| name | カード名 | string | — | — | '' |
| color | カード名の色 | string | — | — | '' |
| align | カード名の位置 | enum | 'left' / 'center' / 'right' | 左揃え/中央/右揃え | 'left' |
| gradient | グラデーション | boolean | — | — | false |
| gradientColor1 | グラデ色1 | string | — | — | '#999999' |
| gradientColor2 | グラデ色2 | string | — | — | '#ffffff' |
| type | 種類 | enum | 'monster' / 'spell' / 'trap' | モンスター/魔法/罠 | 'monster' |
| attribute | 属性 | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | 闇/光/地/水/炎/風/神/なし | 'dark' |
| icon | 魔法・罠アイコン | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | 装備/フィールド/速攻/儀式/永続/カウンター | '' |
| image | カード画像 | string | — | — | '' |
| cardType | カードタイプ | enum | 'normal' / 'effect' / 'ritual' / 'fusion' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | 通常/効果/儀式/融合/巨神兵/天空龍/翼神龍 | 'normal' |
| level | レベル | number | — | — | 0 |
| monsterType | 種族 | string | — | — | '' |
| atk | 攻撃力 | number | — | ????：-1、X000：-2 | 0 |
| def | 守備力 | number | — | ????：-1、X000：-2 | 0 |
| description | 効果テキスト | string | — | — | '' |
| firstLineCompress | 先頭行圧縮 | boolean | — | — | false |
| descriptionAlign | テキスト中央揃え | boolean | — | — | false |
| descriptionZoom | テキスト拡大 | number | — | — | 1 |
| descriptionWeight | テキスト太さ | number | — | — | 0 |
| package | パック番号 | string | — | — | '' |
| password | パスワード | string | — | — | '' |
| copyright | 著作権表記 | enum | '' / 'en' / 'jp' / 'sc' | なし/英語/日本語/簡体字 | '' |
| laser | ホログラム | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | スタイル1/2/3/4 | '' |
| radius | 角丸 | boolean | — | — | true |
| scale | 拡大率 | number | — | — | 1 |
