<h1 align="center">カード工房 · YuGiOh-Card</h1>

<p align="center">
  <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a> · <strong>日本語</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/yugioh-card"><img src="https://img.shields.io/npm/v/yugioh-card" alt="npm"></a>
  <a href="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml"><img src="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml/badge.svg" alt="deploy"></a>
</p>

<p align="center">LeaferJS と Canvas で遊戯王カードを描画するツール。</p>

<p align="center">
  <a href="#オンラインで作成">オンラインで作成</a> · <a href="#機能">機能</a> · <a href="#使い方">使い方</a> · <a href="#ショートカット">キー</a> · <a href="#データ提供と謝辞">謝辞</a> · <a href="#開発環境">開発</a> · <a href="#描画例">描画例</a> · <a href="#テンプレート別の引数">引数</a> · <a href="#ライセンス">ライセンス</a>
</p>

<p align="center">
  <img src="guides/studio.ja.png" alt="セット制作の初期画面。青眼の白龍、強欲の壺、聖なるバリア －ミラーフォース－のうち、青眼の白龍を選択した状態">
</p>

## オンラインで作成

[https://iloveaimer.github.io/YuGiOh-Card/](https://iloveaimer.github.io/YuGiOh-Card/)

Windows x64 版は [リリースページ](https://github.com/iloveaimer/YuGiOh-Card/releases/latest) から取得できます。変更点は [更新履歴](CHANGELOG.md) を参照してください。

## 機能

| 機能 | 内容 |
| :---: | :---: |
| 5 種類のテンプレート | 遊戯王、ラッシュデュエル、カード裏面、フィールドセンター、シリーズ 2 |
| カード検索 | カード名・パスコードで検索、ランダム 1 枚、5 種類の名称（YGOPro、簡体字公式、Master Duel、NWBBS、CNOCG） |
| セット制作 | ドラッグで並べ替え、番号とレアリティの一括設定、連動リネーム、セット全体のチェック |
| 一括出力 | カード順に PNG 出力または ZIP 化、A4 は 1 ページ 9 枚で裁断線を追加可能 |
| 文字組み | 日本語ルビ、記号挿入、左右のペンデュラムスケールとペンデュラム効果の個別サイズ |
| カード装飾 | カード名のグラデーション、属性、レベル、攻守、リンクマーカー、偽造防止マーク、レアリティ |
| フォント | 20 種類以上を内蔵。TTF、OTF、WOFF、WOFF2 の読み込みに対応 |
| 下書きとライブラリ | 下書きの自動保存、分類・お気に入り・直近 6 バージョンを備えた個人ライブラリ |
| デスクトップとライブラリ | Windows のポータブル版とインストーラー版。npm ライブラリとしてブラウザーや Node.js でも描画可能 |

## 使い方

Windows x64 版は、インストール不要の **Portable** とインストーラー付きの **Setup** から選べます。

### 単体編集

最初に表示されるのは初期イラストの「青眼の白龍」です。プレビューのカード名や効果文をクリックすると、対応する入力欄に移動します。モンスター・魔法・罠・ペンデュラムを切り替えても、編集中の内容は残ります。

テンプレートは遊戯王OCG、ラッシュデュエル、カード裏面、フィールドセンターカード、第2期の 5 種類です。遊戯王OCG で **セットに追加** を選ぶと、編集中のカードがセットにコピーされます。元のカードとコピーは別々に編集できます。

### その他の編集機能

| 機能 | 内容 |
| :---: | :---: |
| **カード検索** | カード名やパスワードで検索したり、ランダムに 1 枚選んだりできます。 |
| **中国語のカード名** | YGOPro、公式簡体字、Master Duel、NWBBS、CNOCG から選べます。 |
| **イラスト** | ドロップや貼り付けで取り込み、位置や大きさを調整して切り抜けます。別の画像との比較もできます。 |
| **テキスト** | ふりがな、①や●の挿入、かぎ括弧の追加に対応。左右の P スケールと P 効果の文字サイズを個別に調整できます。 |
| **カードの装飾** | カード名の色やグラデーション、リンクマーカー、ホログラム、レアリティなどを変更できます。 |
| **フォント** | 20 種類以上のフォントを収録。TTF、OTF、WOFF、WOFF2 の読み込みにも対応しています。 |
| **PNG 出力** | キャンバスの上限の範囲内で 0.5～5 倍を選べます。 |
| **工房の設定** | テーマカラーとライト・ダーク・システム連動を選べます。画像出力時の「ガッチャ！」もオフにできます。 |

### セット制作

初期セットは「青眼の白龍」「強欲な壺」「聖なるバリア －ミラーフォース－」の 3 枚です。魔法・罠の 2 枚はイラストをオンラインで読み込みます。

| 操作 | 内容 |
| :---: | :---: |
| **セット一覧** | ドラッグで並べ替え、選んだカードに連番を振ります。フォントやレアリティもまとめて変更できます。 |
| **カード名変更** | ほかのカードの効果文で、かぎ括弧内のカード名が完全に一致する箇所を確認し、まとめて書き換えます。 |
| **セットを校正** | カード名や番号の重複、参照先、文字量、イラストの解像度を確認します。 |
| **一括書き出し** | セット順に PNG を出力し、ZIP にまとめられます。外部の JSON ファイルからも出力できます。 |
| **A4 印刷 / PDF** | **一括書き出し** から開きます。1 枚 59 × 86 mm、1 ページ最大 9 枚。トンボも付けられます。 |

印刷するときは **実際のサイズ（100%）** を選び、ヘッダーとフッターをオフにしてください。

### 下書きとバックアップ

編集中の下書きは自動保存されます。再読み込み後は **前回の編集を再開** で下書きを開けます。**マイライブラリ** ではタイトルや分類での検索、お気に入りへの登録、複製ができます。作品ごとに手動で保存した直近 6 版を開けます。

> **端末を変える前に JSON でバックアップしてください。** 下書きと作品は使用中のブラウザーまたはアプリ内に保存されます。単体なら **エクスポート**、セットなら **セットを保存** を選びます。切り抜き前の画像や追加フォントは別途保管してください。

## ショートカット

| キー | 単体編集 | セット制作 |
| :---: | :---: | :---: |
| `Ctrl + S` | 現在のカードを PNG で保存 | セットを JSON で保存 |
| `Ctrl + Shift + S` | 現在のカードを PNG で保存 | 現在のカードを PNG で保存 |
| `Ctrl + Z` | 元に戻す | セットの変更を元に戻す |
| `Ctrl + Shift + Z` | やり直す | セットの変更をやり直す |

macOS では `Ctrl` を `⌘` に置き換えてください。各テンプレートとセットには、それぞれ最大 40 回分の操作履歴が残ります。文字入力中は入力欄の履歴が優先されます。

## データ提供と謝辞

| データ | 提供元 |
| :---: | :---: |
| カード情報と訳名（中国語・日本語・韓国語） | [ygocdb.com](https://ygocdb.com/) |
| 英語のカード名・テキスト・種族 | [ygoprodeck.com](https://ygoprodeck.com/) |
| イラスト（1200 × 1200、WebP、全言語共通） | [ygotoken.com](http://www.ygotoken.com/) |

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
