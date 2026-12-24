[返回卡匣](../README.md)

# 开发与构建

面向修改代码、打包桌面版或在其他项目中调用渲染库的读者。仅需制卡请回到 [README](../README.md)。

## 环境

需要 **Node.js 22 及以上** 与 **pnpm 10.32.1**。pnpm 版本写在 `package.json` 的 `packageManager` 字段，启用 Corepack 后会自动取这个版本。

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` 启动 Vite 开发服务器，默认地址 <http://localhost:5173/>。开发服务器把 `/ygotoken-img` 与 `/ygotoken-api` 代理到 ygotoken.com，查卡与在线卡图走这两条代理。

## 常用命令

|          命令          |                         用途                         |
| :--------------------: | :--------------------------------------------------: |
|       `pnpm dev`       |                  网页版开发服务器                  |
|   `pnpm dev:electron`   |        桌面板开发服务器，在 Electron 窗口里调试        |
|    `pnpm dev:node`    |     Node.js 出图服务，见[本地生成 PNG](#本地生成-png)     |
|      `pnpm play`      |         打开 `play/` 下的独立试验页          |
|      `pnpm test`      | 单元测试，`node --test`，用例在各级 `__tests__` 目录 |
|       `pnpm lint`       |                    ESLint 检查                    |
|     `pnpm lint-fix`     |                  ESLint 自动修复                  |
|      `pnpm build`      |              构建网页版，输出 `docs/`              |
|  `pnpm build:electron`  | 构建桌面板前端到 `dist/`，主进程与 preload 到 `dist-electron/` |
|    `pnpm build:lib`    |              构建渲染库，输出 `dist/`              |
|    `pnpm build:exe`    |            Windows 打包，输出 `release/`            |
|     `pnpm preview`     |               预览上一次构建结果               |

## 构建产物

|        路径        |             内容             |                  去向                  |
| :----------------: | :--------------------------: | :------------------------------------: |
|      `docs/`      |           网页版           | GitHub Pages，见 `.github/workflows/deploy-pages.yml` |
|      `dist/`      | 渲染库，或桌面板的前端资源 |                 npm 包                 |
| `dist-electron/` |   Electron 主进程与 preload   |               打进桌面版               |
|    `release/`    |      安装版与免安装版      |             GitHub Releases             |

`docs/`、`dist/`、`dist-electron/`、`release/` 都在 `.gitignore` 里，构建结果不进仓库。

## 目录结构

|             路径             |                    内容                    |
| :--------------------------: | :----------------------------------------: |
|      `src/components/`      |        编辑器界面，Vue 单文件组件        |
|        `src/utils/`        | 出图、裁图、查卡、套卡、存档等逻辑，用例在 `__tests__` |
| `src/assets/yugioh-card/` |           卡框、图标与内置字体           |
|        `src/server/`        |        Node.js 出图服务的请求处理        |
|        `packages/`        |       渲染库 `yugioh-card`，MIT 授权       |
|        `electron/`        |          桌面版主进程与 preload          |
|          `play/`          |               独立试验页               |
|         `scripts/`         |           校验与图标生成脚本           |
|         `guides/`         |         使用、渲染与开发文档          |

编辑器与测试中的 `yugioh-card` 由 Vite alias 指向 `packages/`，修改渲染库后无需重新安装依赖。

出图链路的主要入口：[网页编辑器](../src/components/YugiohCard.vue)、[示例卡文本](../src/assets/demo/classic-cards.js)、[图片导出](../src/utils/export-card.js)、[Node.js 服务](../src/server.js)。

## 本地生成 PNG

在仓库根目录执行 `pnpm dev:node`，打开[示例页](http://localhost:3000/) 或直接取 [card.png](http://localhost:3000/card.png)。示例服务把图片缓存在内存里，支持 `HEAD` 与带 `ETag` 的条件请求。

只需单张图片时，将下面的代码保存为仓库根目录的 `render.mjs`，执行 `node render.mjs`：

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
    ...CLASSIC_TEXTS.monster.sc,
    language: 'sc',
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

在其他项目中以这种方式出图，需另装 `skia-canvas@2`，并将 `resourcePath` 与 `image` 改为实际路径。

## 渲染库示例与模板字段

浏览器中的调用方式、卡框与字体资源路径，以及五个模板的全部 `data` 字段、取值与默认值，见[渲染与模板参数](rendering.md)。

## 打包桌面版

`pnpm build:exe` 只在 Windows 上可用，产物是 `release/` 下的安装版（`YuGiOh-Card-Setup-v*.exe`）与免安装版（`YuGiOh-Card-Portable-v*.exe`）。命令内置 electron-builder 二进制的国内镜像，图标取 `electron/icon.ico`，其余打包配置在 `package.json` 的 `build` 字段。

发版时修改 `package.json` 的 `version`，在 `CHANGELOG.md` 补充一节，再将安装包与免安装版上传至 Releases。

## 许可

编辑器按 AGPL-3.0 授权，改完以网络服务形式对外提供也要公开源码，全文见 [LICENSE](https://github.com/iloveaimer/YuGiOh-Card/blob/main/LICENSE)。`packages/` 下的渲染库单独按 MIT 授权，见 [packages/LICENSE](https://github.com/iloveaimer/YuGiOh-Card/blob/main/packages/LICENSE)。内置字体的版权归各字型厂商，不在这两项授权范围内。
