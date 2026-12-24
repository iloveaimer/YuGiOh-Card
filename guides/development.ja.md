[カード匣へ戻る](../README.ja.md)

# 開発とビルド

コードを変更する人、デスクトップ版をパッケージする人、別プロジェクトから描画ライブラリを使う人向けです。カードを作るだけなら [README](../README.ja.md) に戻ってください。

## 環境

**Node.js 22 以上** と **pnpm 10.32.1** が必要です。pnpm のバージョンは `package.json` の `packageManager` に固定されているため、Corepack を有効にすれば自動でそのバージョンが使われます。

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` は Vite の開発サーバーを既定で <http://localhost:5173/> に起動します。`/ygotoken-img` と `/ygotoken-api` を ygotoken.com にプロキシし、カード検索とオンラインのカード画像はこの 2 経路を使います。

## コマンド

| コマンド | 用途 |
| :---: | :---: |
| `pnpm dev` | Web 版の開発サーバー |
| `pnpm dev:electron` | デスクトップ版の開発サーバー。Electron ウィンドウで確認 |
| `pnpm dev:node` | Node.js の画像生成サーバー。[ローカルで PNG を生成する](#ローカルで-png-を生成する)を参照 |
| `pnpm play` | `play/` 以下の単体テストページを開く |
| `pnpm test` | `node --test` による単体テスト。ケースは各 `__tests__` に置く |
| `pnpm lint` | ESLint のチェック |
| `pnpm lint-fix` | ESLint の自動修正 |
| `pnpm build` | Web 版を `docs/` に出力 |
| `pnpm build:electron` | デスクトップ版のフロントを `dist/` に、メインプロセスと preload を `dist-electron/` に出力 |
| `pnpm build:lib` | 描画ライブラリを `dist/` に出力 |
| `pnpm build:exe` | Windows 向けにパッケージし `release/` に出力 |
| `pnpm preview` | 直前のビルド結果をプレビュー |

## ビルド成果物

| パス | 内容 | 配置先 |
| :---: | :---: | :---: |
| `docs/` | Web 版 | GitHub Pages。`.github/workflows/deploy-pages.yml` を参照 |
| `dist/` | 描画ライブラリ、またはデスクトップ版のフロント資産 | npm パッケージ |
| `dist-electron/` | Electron のメインプロセスと preload | デスクトップ版に同梱 |
| `release/` | インストーラーとポータブル版 | GitHub Releases |

`docs/`、`dist/`、`dist-electron/`、`release/` はいずれも `.gitignore` に含まれ、ビルド成果物はコミットしません。

## ディレクトリ構成

| パス | 内容 |
| :---: | :---: |
| `src/components/` | エディターの UI。Vue の単一ファイルコンポーネント |
| `src/utils/` | 画像出力、切り抜き、カード検索、セット、保存などの処理。ケースは `__tests__` |
| `src/assets/yugioh-card/` | カード枠、アイコン、同梱フォント |
| `src/server/` | Node.js 画像生成サーバーのリクエスト処理 |
| `packages/` | 描画ライブラリ `yugioh-card`。MIT ライセンス |
| `electron/` | デスクトップ版のメインプロセスと preload |
| `play/` | 単体テストページ |
| `scripts/` | 検証とアイコン生成のスクリプト |
| `guides/` | 使い方、描画、開発のドキュメント |

エディターとテストでは Vite の alias で `yugioh-card` を `packages/` に向けているため、描画ライブラリを変更しても依存の再インストールは不要です。

画像出力の主な入口：[カードエディター](../src/components/YugiohCard.vue)、[サンプルカードのテキスト](../src/assets/demo/classic-cards.js)、[画像出力](../src/utils/export-card.js)、[Node.js サーバー](../src/server.js)。

## ローカルで PNG を生成する

リポジトリのルートで `pnpm dev:node` を実行し、[サンプル](http://localhost:3000/) または [PNG](http://localhost:3000/card.png) を開きます。サンプルサーバーは画像をメモリに保持し、`HEAD` と `ETag` による条件付きリクエストに対応します。

PNG を 1 枚だけ保存するには、次のコードをリポジトリ直下の `render.mjs` に保存し、`node render.mjs` を実行します。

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
  await new Promise((done) => card.leafer.waitViewCompleted(done));
  const png = await card.leafer.canvas.view.toBuffer('png');
  await writeFile('blue-eyes.png', png);
} finally {
  card.leafer.destroy();
}
```

別のプロジェクトでこの方法を使う場合は `skia-canvas@2` もインストールし、`resourcePath` と `image` を実際のパスに変更してください。

## 描画ライブラリの例とテンプレート別の引数

ブラウザーでの呼び出し方、カード枠とフォントのパス、5 種類のテンプレートすべての `data` 項目・指定できる値・既定値は[描画とテンプレートのリファレンス](rendering.ja.md)にあります。

## デスクトップ版のパッケージ

`pnpm build:exe` は Windows でのみ動作し、`release/` にインストーラー（`YuGiOh-Card-Setup-v*.exe`）とポータブル版（`YuGiOh-Card-Portable-v*.exe`）を出力します。electron-builder のバイナリ取得先はミラーを設定済みで、アイコンは `electron/icon.ico`、その他の設定は `package.json` の `build` にあります。

リリース時は `package.json` の `version` を更新し、`CHANGELOG.md` に節を追加してから、2 つの成果物を Releases にアップロードします。

## ライセンス

エディターは AGPL-3.0 です。変更したものをネットワーク経由で提供する場合もソースを公開する必要があります。[LICENSE](https://github.com/iloveaimer/YuGiOh-Card/blob/main/LICENSE) を参照してください。`packages/` の描画ライブラリは別途 MIT で、[packages/LICENSE](https://github.com/iloveaimer/YuGiOh-Card/blob/main/packages/LICENSE) に全文があります。同梱フォントの権利は各フォントメーカーにあり、どちらのライセンスにも含まれません。
