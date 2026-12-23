<h1 align="center">カード工房 · YuGiOh-Card</h1>

<p align="center">
  <small><a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <strong>日本語</strong></small>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/yugioh-card"><img src="https://img.shields.io/npm/v/yugioh-card" alt="npm"></a>
  <a href="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml"><img src="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml/badge.svg" alt="deploy"></a>
</p>

<p align="center">LeaferJS と Canvas で遊戯王カードを描画するツール。</p>

<p align="center">
  <img src="guides/studio.ja.png" alt="セット制作の初期画面。青眼の白龍、強欲の壺、聖なるバリア －ミラーフォース－のうち、青眼の白龍を選択した状態">
</p>

## オンラインで作成

[https://iloveaimer.github.io/YuGiOh-Card/](https://iloveaimer.github.io/YuGiOh-Card/)

Windows 版は [リリースページ](https://github.com/iloveaimer/YuGiOh-Card/releases/latest) から取得できます。変更点は [更新履歴](CHANGELOG.md) を参照してください。

## 機能

| 機能 | 内容 |
| :---: | :---: |
| テンプレート | 遊戯王/ラッシュデュエル/カード裏面/フィールドセンター/シリーズ 2 の 5 種類 |
| カード検索 | カード名/パスコードで検索、またはランダムに 1 枚。名称は YGOPro/簡体字公式/Master Duel/NWBBS/CNOCG に対応。別イラストの切り替えにも対応 |
| イラスト | ドロップ/貼り付けで取り込み、移動・拡大縮小・切り抜き・2 枚比較に対応 |
| オーバーフレーム | カード枠からはみ出す部分を塗るか輪郭で囲んで表示。カード名には自動で縁取り、効果欄の不透明度も調整可 |
| セット制作 | ドラッグで並べ替え、番号とレアリティの一括設定、連動リネーム、セット全体のチェック |
| 出力 | 1 枚の PNG またはセットの ZIP、0.5～5 倍。A4 印刷用の面付けに対応 |
| 文字と装飾 | 日本語ルビ、記号挿入、左右ペンデュラムスケールの個別設定。カード名グラデーション、属性、レベル、攻守、リンクマーカー、レアリティ |
| フォントと保存 | 20 種類以上の内蔵フォント、カスタムフォント（TTF/OTF/WOFF）の読み込み。下書きの自動保存、直近 6 版を保持する個人ライブラリ |
| デスクトップとライブラリ | Windows のポータブル版/インストーラー版。npm ライブラリとしてブラウザー/Node.js でも描画可能 |
| 画面 | テーマカラー、ライト/ダーク/システム連動。出力時の「ガッチャ！」はオフ可能 |

## 使い方

Windows x64 版は 2 種類：**Portable** はインストール不要で直接実行、**Setup** はインストーラー版です。

### 単体編集

プレビューのカード名または効果文をクリックすると、対応する入力欄へ移動します。モンスター/魔法/罠/ペンデュラムを切り替えても入力内容は保持されます。

遊戯王テンプレートでカードを作成後、**セットに追加** で現在のセットに複製できます。2 枚は個別に編集でき、テンプレートを切り替えても入力内容は保持されます。

### オーバーフレーム

「カード画像」パネルの **オーバーフレーム**：全面表示はイラストをカード全体に広げ、部分表示はカード枠を越える部分をブラシで塗るか輪郭で囲みます。

ツールは移動・輪郭・ブラシの 3 つ。ブラシは「描く／消す」の 2 方向で、Alt を押すと一時的に反転、`[` `]` でサイズ変更。輪郭は輪郭線に沿って点を打ち、Enter または始点をクリックで閉じ、「消す」に切り替えるとくり抜けます。

移動は方向キーで微調整（Shift で大きく）、オフセットはワンクリックで中央に戻せます。元に戻す／やり直しはツールバー右側にあり、Ctrl+Z / Ctrl+Shift+Z も使えます。カード名には縁取りが付き、効果欄は不透明度に応じてイラストが透けます。

### セット制作

初期セットは「青眼の白龍」「強欲な壺」「聖なるバリア －ミラーフォース－」の 3 枚で、いずれも編集可能です。

| 操作 | 内容 |
| :---: | :---: |
| **セット一覧** | ドラッグで並べ替え。複数選択で番号・フォント・レアリティを一括設定 |
| **カード名変更** | ほかのカードの効果文にある「」内のカード名を一括更新。適用前に差分を確認可能 |
| **セットを校正** | カード名・番号の重複、参照先、文字量、イラスト解像度をチェック |
| **一括書き出し** | セット順に PNG を出力、または ZIP にまとめる。外部 JSON からの出力にも対応 |
| **A4 印刷 / PDF** | **一括書き出し** から開く。1 枚 59 × 86 mm、1 ページ最大 9 枚、トンボ付き |

印刷時は **実際のサイズ（100%）** を選び、ヘッダーとフッターをオフにします。

### 下書きとバックアップ

下書きは自動保存され、再読み込み後は **前回の編集を再開** で復元できます。**マイライブラリ** はタイトル/分類での検索、お気に入り、複製、履歴の参照に対応し、作品ごとに手動保存の直近 6 版を保持します。

> **端末を変える前に JSON でバックアップしてください。** 下書きとライブラリは現在のブラウザーまたはアプリ内にのみ保存されます。単体は **エクスポート**、セットは **セットを保存** を使用し、切り抜き前の画像と追加フォントは別途保管してください。

## ショートカット

| キー | 単体編集 | セット制作 |
| :---: | :---: | :---: |
| `Ctrl + S` | 現在のカードを PNG で保存 | セットを JSON で保存 |
| `Ctrl + Shift + S` | 現在のカードを PNG で保存 | 現在のカードを PNG で保存 |
| `Ctrl + Z` | 元に戻す | セットの変更を元に戻す |
| `Ctrl + Shift + Z` | やり直す | セットの変更をやり直す |

macOS では `Ctrl` を `⌘` に読み替えてください。各テンプレートとセットは独立した履歴を持ち、最大 40 回まで元に戻せます。入力欄にフォーカスがある間は、取り消し/やり直しはその欄内の文字のみに作用します。

## データ提供と謝辞

プロジェクト名の「卡匣」は、『遊☆戯☆王デュエルモンスターズGX』の主人公・遊城十代の決めゼリフ「ガッチャ」の音訳です。

| データ | 提供元 |
| :---: | :---: |
| カード情報と訳名（中国語・日本語・韓国語） | [ygocdb.com](https://ygocdb.com/) |
| 英語のカード名・テキスト・種族 | [ygoprodeck.com](https://ygoprodeck.com/) |
| イラスト（1200 × 1200、全言語共通） | [ygotoken.com](http://www.ygotoken.com/) |
| イラスト（624 × 624 の切り抜き、ygotoken 未収録時のフォールバック） | [ygoprodeck.com](https://ygoprodeck.com/) |

[ygotoken](http://www.ygotoken.com/) は全カードを網羅しておらず、取得できない場合は ygoprodeck の切り抜き画像を使います。

### 謝辞

- [LeaferJS](https://www.leaferjs.com/) - 強力なグラフィックレンダリング
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) - 高画質カードテンプレート
- [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) - 本プロジェクトのベース
- [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker)、[YGO Carder](https://github.com/lauqerm/ygocarder) の編集操作を参考にしました。

## 開発環境

**Node.js 22 以上** と **pnpm 10.32.1** を用意し、リポジトリのルートで実行します。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

| コマンド | 用途 |
| :---: | :---: |
| `pnpm dev:electron` | Electron 版を起動 |
| `pnpm test` | 単体テストを実行 |
| `pnpm build` | Web 版を `docs/` に出力 |
| `pnpm build:exe` | Windows 上でインストーラーとポータブル版を `release/` に出力 |
| `pnpm build:lib` | 描画ライブラリを `dist/` に出力 |

## 描画例

[yugioh-card · npm](https://www.npmjs.com/package/yugioh-card)

どちらの例も初期イラストの「青眼の白龍」を使います。カード枠やフォント、画像のパスは[描画ガイド](guides/rendering.ja.md)で確認できます。

### ブラウザーで青眼の白龍を描画する

別のプロジェクトで使う場合は `pnpm add yugioh-card` で描画ライブラリをインストールします。`src/assets/yugioh-card` ディレクトリと `src/assets/image/blue-eyes-old.jpg` を公開ディレクトリ直下にコピーし、ページに `<div id="card"></div>` を置いてください。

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

### Node.js で PNG を保存する

このリポジトリでは、`pnpm dev:node` で [サンプルサーバー](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/server.js) が起動します。[プレビュー](http://localhost:3000/) または [PNG 画像](http://localhost:3000/card.png) を開いて確認できます。生成した画像はメモリに保持され、`HEAD` リクエストと `ETag` を使った条件付きリクエストに対応しています。

PNG を 1 枚だけ保存するには、次のコードをリポジトリ直下の `render.mjs` に保存し、`node render.mjs` を実行します。この例ではリポジトリ内のカード情報とイラストを使います。別のプロジェクトで使う場合は `skia-canvas@2` もインストールし、素材のパスを変更してください。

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
    ...CLASSIC_TEXTS.monster.jp,
    language: 'jp',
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

[エディター](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/components/YugiohCard.vue) · [サンプルカード](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/assets/demo/classic-cards.js) · [画像出力](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/utils/export-card.js) · [Node.js サーバー](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/server.js)

## テンプレート別の引数

テンプレートを選ぶと、`data` の項目、型、指定できる値、既定値を確認できます。

[遊戯王OCG](#遊戯王ocg-yugiohcard) · [ラッシュデュエル](#ラッシュデュエル-rushduelcard) · [カード裏面](#カード裏面-yugiohbackcard) · [フィールドセンターカード](#フィールドセンターカード-fieldcentercard) · [遊戯王 第2期](#遊戯王-第2期-yugiohseries2card)

### 遊戯王OCG `YugiohCard`

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| :---: | :---: | :---: | :---: | :---: | :---: |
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

### ラッシュデュエル `RushDuelCard`

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| :---: | :---: | :---: | :---: | :---: | :---: |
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

### カード裏面 `YugiohBackCard`

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| :---: | :---: | :---: | :---: | :---: | :---: |
| type | 裏面タイプ | enum | 'normal' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | 通常/巨神兵/天空龍/翼神龍 | 'normal' |
| logo | ロゴ | enum | 'ocg' / 'tcg' / 'rd' | OCG/TCG/RD | 'ocg' |
| konami | Kマーク | boolean | — | — | true |
| register | Rマーク | boolean | — | — | true |
| radius | 角丸 | boolean | — | — | true |
| scale | 拡大率 | number | — | — | 1 |

### フィールドセンターカード `FieldCenterCard`

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| :---: | :---: | :---: | :---: | :---: | :---: |
| image | フィールド画像 | string | — | — | '' |
| cardBack | 裏面モード | boolean | — | — | false |
| radius | 角丸 | boolean | — | — | true |
| scale | 拡大率 | number | — | — | 1 |

### 遊戯王 第2期 `YugiohSeries2Card`

| 属性名 | 説明 | 型 | 選択肢 | 備考 | デフォルト |
| :---: | :---: | :---: | :---: | :---: | :---: |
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

## フォント著作権について

本プロジェクトに内蔵されているフォントファイル（`src/assets/yugioh-card/` 以下）は複数のフォントベンダーに帰属し、**著作権および商標は各権利者に帰属**します：

- 華康（DynaComware / DynaLab）
- 文鼎（Arphic）
- Emigre Graphics
- Adobe Systems
- Sandoll
- TypeBank / Fontworks / TypeBank
- 王漢宗博士（HtWang Fonts）

これらのフォントは技術デモ・学習目的のみで使用され、**本プロジェクトを通じて第三者への商用利用許諾を行うものではありません**。商用利用の際は各フォントベンダーから正式なライセンスを取得してください。権利者の方で侵害と思われる場合はご連絡ください。速やかに対応いたします。

## ライセンス

Copyright (C) 2023-present iloveaimer

エディター本体（`packages/` とフォントを除く本リポジトリ）は [GNU AGPL v3](LICENSE) です。改変してネットワーク経由で提供する場合は、ソースの公開が必要です。

`packages/` の描画ライブラリ `yugioh-card` は MIT のままです。ライセンス全文は [packages/LICENSE](packages/LICENSE) にあります。

本プロジェクトは [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) を基に開発しています。上流由来のファイルには変更が加えられており、変更内容は Git の履歴で確認できます。これらのファイルは MIT のままで、原文は [LICENSE-MIT](LICENSE-MIT) にあります。

フォントファイルは上記いずれのライセンスにも含まれません。著作権は各フォントベンダーに帰属し、商用利用には別途ライセンスが必要です。

本リポジトリにコードを提出した場合、その貢献を上記のライセンスで許諾することに同意したものとみなします。

---

[Pages デプロイ履歴](https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml) · [AGPL-3.0 ライセンス](LICENSE) · [使い方に戻る ↑](#使い方)
