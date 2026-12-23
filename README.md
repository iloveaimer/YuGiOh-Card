<h1 align="center">卡匣 · YuGiOh-Card</h1>

<p align="center">
  <small><strong>简体中文</strong> · <a href="./README.en.md">English</a> · <a href="./README.ja.md">日本語</a></small>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/yugioh-card"><img src="https://img.shields.io/npm/v/yugioh-card" alt="npm"></a>
  <a href="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml"><img src="https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml/badge.svg" alt="deploy"></a>
</p>

<p align="center">一个基于 LeaferJS、使用 Canvas 渲染游戏王卡片的工具</p>

<p align="center">
  <img src="guides/studio.png" alt="套卡制作的默认界面，左侧列出青眼白龙、强欲之壶和神圣防护罩 - 反射镜力，中间预览青眼白龙，右侧编辑卡面">
</p>

## 在线制卡

[https://iloveaimer.github.io/YuGiOh-Card/](https://iloveaimer.github.io/YuGiOh-Card/)。Windows 版在 [Releases](https://github.com/iloveaimer/YuGiOh-Card/releases/latest)，改动见 [更新记录](CHANGELOG.md)。

## 功能

| 能力       | 说明                                                                                                    |
| :--------: | :-----------------------------------------------------------------------------------------------------: |
| 卡面模板   | 游戏王/超速决斗/卡背/场地中心卡/ 2 期，共五种                                                           |
| 查卡       | 按卡名/卡密查询，或随机抽取一张。译名支持切换 YGOPro/简中官方/Master Duel/NWBBS/CNOCG；支持卡图异画切换 |
| 卡图       | 拖入/粘贴插画，支持平移、缩放、裁剪与并排对比                                                           |
| 超框       | 画笔涂出或勾边选出越框部分；卡名自动描边，效果栏不透明度可调                 |
| 套卡       | 拖拽排序，批量设置编号与罕贵度；改名时同步其他卡的引用，导出前可整套校对                                |
| 出图       | 单张 PNG 或整套 ZIP，倍率 0.5–5 倍；支持 A4 排版打印                                                    |
| 文字与样式 | 日文注音、符号插入、灵摆刻度设置；卡名渐变、属性、星级、攻守、连接箭头、罕贵度调整                      |
| 字体与存档 | 内置 20 多种字体，支持自定义字体 TTF/OTF/WOFF；草稿自动保存，个人卡库保留最近 6 个版本                  |
| 界面       | 主题色可调，浅色/深色/跟随系统；可关闭出图时的「ガッチャ！」                                            |

## 使用指南

Windows x64 共两个版本：**Portable** 免安装直接运行，**Setup** 为安装程序。

### 单卡编辑

点击卡图中的卡名或效果文字，跳转至对应输入框。切换怪兽/魔法/陷阱/灵摆时，已填内容保留。

用「游戏王」模板完成一张卡后，点 **加入套卡** 复制到当前套卡，两份可独立编辑；切换模板时已填内容保留。

### 超框卡

「卡图」面板中的 **超框卡**：全幅铺满整幅插画，局部以画笔涂出或勾出超出卡框的部分。

工具分移动、勾边、画笔三种：画笔分「涂出 / 擦除」两个方向，按住 Alt 临时反向，`[` `]` 调整笔刷大小；勾边依次点选轮廓，按 Enter 或点回起点闭合，切到「擦除」可挖空选区。

移动用方向键微调，按住 Shift 加快，偏移可一键居中。撤销与重做在工具条右侧，Ctrl+Z / Ctrl+Shift+Z 同样有效。卡名自动加描边，效果栏按不透明度透出插画。

### 套卡制作

默认展示「青眼白龙」「强欲之壶」「神圣防护罩 - 反射镜力」，可自行修改。

|          操作          |                                   用法                                   |
| :---------------------: | :-----------------------------------------------------------------------: |
|   **套卡总览**   |              拖拽排序；勾选多张后批量设置编号、字体与罕贵度              |
|   **联动改名**   |        改名时同步更新其他卡效果文字中引用的「卡名」，应用前可预览        |
|   **整套校对**   |        检查重名、重复编号与卡名引用，提示文字过密或卡图分辨率偏低        |
|   **批量导出**   |            按卡序导出 PNG 或打包 ZIP，亦可从外部 JSON 批量出图            |
| **A4 打印 / PDF** | 在 **批量导出** 中打开。每页最多 9 张，单张 59 × 86 mm，可加裁切线 |

打印时选 **实际大小（100%）**，关闭页眉与页脚。

### 草稿与备份

编辑时自动保存草稿，刷新后点 **继续上次编辑** 恢复。**个人卡库** 支持按标题/分类查找，可收藏、复制或打开历史版本，每件作品保留最近 6 个手动保存的版本。

> **换电脑前先备份 JSON。** 草稿与个人卡库仅存于当前浏览器或桌面应用。单卡点 **导出**，整套点 **保存套卡**；裁剪前原图与自定义字体请单独留存。

## 快捷键

|         按键         |     单卡编辑     |     套卡制作     |
| :------------------: | :--------------: | :--------------: |
|     `Ctrl + S`     | 导出当前卡的 PNG |  保存整套 JSON  |
| `Ctrl + Shift + S` | 导出当前卡的 PNG | 导出当前卡的 PNG |
|     `Ctrl + Z`     |       撤销       |   撤销整套操作   |
| `Ctrl + Shift + Z` |       重做       |   重做整套操作   |

macOS 以 `⌘` 代替 `Ctrl`。每种单卡模板与整套卡各有独立历史记录，最多撤销 40 步；光标位于输入框内时，撤销/重做仅作用于框内文字。

## 数据与致谢

项目名「卡匣」谐音自《游戏王 GX》主角游城十代的口头禅「ガッチャ」。

|                 数据                 |                   来源                   |
| :----------------------------------: | :--------------------------------------: |
| 卡片信息与译名（中文 / 日文 / 韩文） |     [ygocdb.com](https://ygocdb.com/)     |
|        英文卡名 / 描述 / 种族        | [ygoprodeck.com](https://ygoprodeck.com/) |
|    在线卡图（1200 × 1200 插画）    | [ygotoken.com](http://www.ygotoken.com/) |
|    在线卡图（624 × 624 裁切图）    | [ygoprodeck.com](https://ygoprodeck.com/) |

### 特别感谢

- 本项目基于 [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) 开发
- [LeaferJS](https://www.leaferjs.com/) 提供图形渲染引擎
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) 提供高清卡模
- 编辑器交互参考了 [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker) 和 [YGO Carder](https://github.com/lauqerm/ygocarder)

## 本地开发

开发环境需要 **Node.js 22+** 与 **pnpm 10.32.1**，在仓库根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

|         命令         |                          用途                          |
| :-------------------: | :----------------------------------------------------: |
| `pnpm dev:electron` |                  启动 Electron 桌面版                  |
|     `pnpm test`     |                      运行单元测试                      |
|    `pnpm build`    |              构建网页版，输出到 `docs/`              |
|  `pnpm build:exe`  | 在 Windows 上生成安装版和免安装版，输出到 `release/` |
|  `pnpm build:lib`  |              构建渲染库，输出到 `dist/`              |

## 渲染示例

[yugioh-card · npm](https://www.npmjs.com/package/yugioh-card)

浏览器与 Node.js 示例均使用「青眼白龙」老版卡图，资源路径见 [渲染指南](guides/rendering.md)。

### 浏览器中渲染青眼白龙

先在目标项目执行 `pnpm add yugioh-card`，将 `src/assets/yugioh-card` 目录与 `src/assets/image/blue-eyes-old.jpg` 复制到站点静态资源根目录，并在页面中添加 `<div id="card"></div>`。

```js
import { YugiohCard } from 'yugioh-card';

const card = new YugiohCard({
  view: document.querySelector('#card'),
  resourcePath: '/yugioh-card',
  data: {
    language: 'sc',
    name: '青眼白龙',
    image: '/blue-eyes-old.jpg',
    attribute: 'light',
    level: 8,
    monsterType: '龙族/通常',
    description: '以高攻击力著称的传说之龙。任何对手都能将之粉碎，其破坏力不可估量。',
    atk: 3000,
    def: 2500,
    password: '89631139',
  },
});

await card.fontReady;
await card.leafer.export('blue-eyes.png', { screenshot: true });
```

### 用 Node.js 生成 PNG 文件

在仓库根目录执行 `pnpm dev:node`，可打开 [示例页面](http://localhost:3000/) 或直接查看 [青眼白龙 PNG](http://localhost:3000/card.png)。

仅生成单张图片时，将下方代码保存为仓库根目录的 `render.mjs` 并执行 `node render.mjs`；在其他项目中使用需另装 `skia-canvas@2` 并调整资源路径。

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
  await new Promise(done => card.leafer.waitViewCompleted(done));
  const png = await card.leafer.canvas.view.toBuffer('png');
  await writeFile('blue-eyes.png', png);
} finally {
  card.leafer.destroy();
}
```

[网页编辑器](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/components/YugiohCard.vue) · [经典三卡](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/assets/demo/classic-cards.js) · [图片导出](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/utils/export-card.js) · [Node.js 服务](https://github.com/iloveaimer/YuGiOh-Card/blob/main/src/server.js)

## 模板参数

按模板查看 `data` 各字段的类型、取值和默认值。

[游戏王](#游戏王-yugiohcard) · [超速决斗](#超速决斗-rushduelcard) · [游戏王卡背](#游戏王卡背-yugiohbackcard) · [场地中心卡](#场地中心卡-fieldcentercard) · [游戏王 2 期](#游戏王-2-期-yugiohseries2card)

### 游戏王 `YugiohCard`

|         属性名         |       说明       |     类型     |                                                       可选值                                                       |                                                       备注                                                       |      默认值      |
| :---------------------: | :--------------: | :-----------: | :-----------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------: | :---------------: |
|        language        |       语言       |     enum     |                                     'sc' / 'tc' / 'jp' / 'kr' / 'en' / 'astral'                                     |                                简体中文 / 繁体中文 / 日文 / 韩文 / 英文 / 星光界文                                |       'sc'       |
|          font          |       字体       |     enum     |                      '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2'                      | 华康楷体A Std W5 / 经典细隶书简 / 经典细隶书繁 / 华康隶书体W7 / 华康隶书体W5 / 楷体 / 华康隶书体 / 文鼎中粗隶简繁 |        ''        |
|          name          |       卡名       |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
|          color          |     卡名颜色     |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
|          align          |     卡名对齐     |     enum     |                                             'left' / 'center' / 'right'                                             |                                              左对齐 / 居中 / 右对齐                                              |      'left'      |
|        nameZoom        |   英文卡名字号   |    number    |                                                     0.75–1.25                                                     |                                                     仅限英文                                                     |         1         |
|        typeZoom        |   英文类型字号   |    number    |                                                     0.75–1.25                                                     |                                                     仅限英文                                                     |         1         |
|        gradient        |  卡名是否渐变色  |    boolean    |                                                         —                                                         |                                                        —                                                        |       false       |
|     gradientColor1     |     渐变色 1     |    string    |                                                         —                                                         |                                                        —                                                        |     '#999999'     |
|     gradientColor2     |     渐变色 2     |    string    |                                                         —                                                         |                                                        —                                                        |     '#ffffff'     |
|          type          |       类型       |     enum     |                                      'monster' / 'spell' / 'trap' / 'pendulum'                                      |                                             怪兽 / 魔法 / 陷阱 / 灵摆                                             |     'monster'     |
|        attribute        |       属性       |     enum     |                       'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / ''                       |                                       暗 / 光 / 地 / 水 / 炎 / 风 / 神 / 无                                       |      'dark'      |
|          icon          |     魔陷图标     |     enum     |                       'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter'                       |                                      装备 / 场地 / 速攻 / 仪式 / 永续 / 反击                                      |        ''        |
|          image          |     中间卡图     |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
|        cardType        |     卡片类型     |     enum     |                  'normal' / 'effect' / 'ritual' / 'fusion' / 'synchro' / 'xyz' / 'link' / 'token'                  |                              通常 / 效果 / 仪式 / 融合 / 同调 / 超量 / 连接 / 衍生物                              |     'normal'     |
|      pendulumType      |     灵摆类型     |     enum     | 'normal-pendulum' / 'effect-pendulum' / 'ritual-pendulum' / 'fusion-pendulum' / 'synchro-pendulum' / 'xyz-pendulum' |                          通常灵摆 / 效果灵摆 / 仪式灵摆 / 融合灵摆 / 同调灵摆 / 超量灵摆                          | 'normal-pendulum' |
|          level          |       星级       |    number    |                                                         —                                                         |                                                        —                                                        |         0         |
|          rank          |       阶级       |    number    |                                                         —                                                         |                                                        —                                                        |         0         |
|      pendulumScale      |    左灵摆刻度    |    number    |                                                        0–13                                                        |                                                默认同时控制右刻度                                                |         0         |
|   pendulumScaleRight   |    右灵摆刻度    | number / null |                                                    0–13 的整数                                                    |                                   省略或设为 `null` 时跟随 `pendulumScale`                                   |       null       |
|   pendulumDescription   |     灵摆效果     |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
| pendulumDescriptionZoom | 灵摆效果字号倍率 | number / null |                                                      0.5–1.5                                                      |                                  省略或设为 `null` 时跟随 `descriptionZoom`                                  |       null       |
|       monsterType       |     怪兽类型     |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
|         atkBar         |      攻守条      |    boolean    |                                                         —                                                         |                                                        —                                                        |       true       |
|           atk           |      攻击力      |    number    |                                                         —                                                         |                                                   ?：-1，∞：-2                                                   |         0         |
|           def           |      防御力      |    number    |                                                         —                                                         |                                                   ?：-1，∞：-2                                                   |         0         |
|        arrowList        |     连接箭头     |     array     |                                              [1, 2, 3, 4, 5, 6, 7, 8]                                              |                                     [上, 右上, 右, 右下, 下, 左下, 左, 左上]                                     |        []        |
|       description       |     效果描述     |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
|    firstLineCompress    |   是否首行压缩   |    boolean    |                                                         —                                                         |                                                        —                                                        |       false       |
|    descriptionAlign    | 是否效果描述居中 |    boolean    |                                                         —                                                         |                                                        —                                                        |       false       |
|     descriptionZoom     |   效果描述缩放   |    number    |                                                         —                                                         |                                                        —                                                        |         1         |
|    descriptionWeight    |   效果描述字重   |    number    |                                                         —                                                         |                                                        —                                                        |         0         |
|         package         |       卡包       |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
|        password        |     卡片密码     |    string    |                                                         —                                                         |                                                        —                                                        |        ''        |
|        copyright        |       版权       |     enum     |                                               '' / 'en' / 'jp' / 'sc'                                               |                                              无 / 英文 / 日文 / 简中                                              |        ''        |
|          laser          |       角标       |     enum     |                                   '' / 'laser1' / 'laser2' / 'laser3' / 'laser4'                                   |                                               样式一 / 二 / 三 / 四                                               |        ''        |
|          rare          |       罕贵       |     enum     |                                 'dt' / 'ur' / 'gr' / 'hr' / 'ser' / 'gser' / 'pser'                                 |                                       DT / UR / GR / HR / SER / GSER / PSER                                       |        ''        |
|        twentieth        |       周年       |    string    |                                                  '' / 'twentieth'                                                  |                                                    无 / 20周年                                                    |        ''        |
|         radius         |    是否是圆角    |    boolean    |                                                         —                                                         |                                                        —                                                        |       true       |
|          scale          |     卡片缩放     |    number    |                                                         —                                                         |                                                        —                                                        |         1         |

星光体主要支持日文假名。查卡时优先使用卡名读音，效果正文沿用数据源原文。可以输入假名，或用 `[効果(こうか)]` 指定读音。

### 超速决斗 `RushDuelCard`

|      属性名      |       说明       |  类型  |                                 可选值                                 |                  备注                  |  默认值  |
| :---------------: | :--------------: | :-----: | :--------------------------------------------------------------------: | :-------------------------------------: | :-------: |
|     language     |       语言       |  enum  |                              'sc' / 'jp'                              |             简体中文 / 日文             |   'sc'   |
|       name       |       卡名       | string |                                   —                                   |                   —                   |    ''    |
|       color       |     卡名颜色     | string |                                   —                                   |                   —                   |    ''    |
|       type       |       类型       |  enum  |                      'monster' / 'spell' / 'trap'                      |           怪兽 / 魔法 / 陷阱           | 'monster' |
|     attribute     |       属性       |  enum  | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' |  暗 / 光 / 地 / 水 / 炎 / 风 / 神 / 无  |  'dark'  |
|       icon       |     魔陷图标     |  enum  | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | 装备 / 场地 / 速攻 / 仪式 / 永续 / 反击 |    ''    |
|       image       |     中间卡图     | string |                                   —                                   |                   —                   |    ''    |
|     cardType     |     卡片类型     |  enum  |               'normal' / 'effect' / 'ritual' / 'fusion'               |        通常 / 效果 / 仪式 / 融合        | 'normal' |
|       level       |       星级       | number |                                   —                                   |                   —                   |     0     |
|    monsterType    |     怪兽类型     | string |                                   —                                   |                   —                   |    ''    |
|    maximumAtk    |    极限攻击力    | number |                                   —                                   |                   —                   |     0     |
|        atk        |      攻击力      | number |                                   —                                   |                  ?：-1                  |     0     |
|        def        |      防御力      | number |                                   —                                   |                  ?：-1                  |     0     |
|    description    |     效果描述     | string |                                   —                                   |                   —                   |    ''    |
| firstLineCompress |   是否首行压缩   | boolean |                                   —                                   |                   —                   |   false   |
| descriptionAlign | 是否效果描述居中 | boolean |                                   —                                   |                   —                   |   false   |
|  descriptionZoom  |   效果描述缩放   | number |                                   —                                   |                   —                   |     1     |
| descriptionWeight |   效果描述字重   | number |                                   —                                   |                   —                   |     0     |
|      package      |       卡包       | string |                                   —                                   |                   —                   |    ''    |
|     password     |     卡片密码     | string |                                   —                                   |                   —                   |    ''    |
|      legend      |    是否是传说    | boolean |                                   —                                   |                   —                   |   false   |
|       laser       |       角标       |  enum  |             '' / 'laser1' / 'laser2' / 'laser3' / 'laser4'             |          样式一 / 二 / 三 / 四          |    ''    |
|       rare       |       罕贵       |  enum  |                          'sr' / 'rr' / 'pser'                          |             SR / RR / PSER             |    ''    |
|      radius      |    是否是圆角    | boolean |                                   —                                   |                   —                   |   true   |
|       scale       |     卡片缩放     | number |                                   —                                   |                   —                   |     1     |

### 游戏王卡背 `YugiohBackCard`

|  属性名  |    说明    |  类型  |                         可选值                         |              备注              |  默认值  |
| :------: | :---------: | :-----: | :-----------------------------------------------------: | :-----------------------------: | :------: |
|   type   |  卡背类型  |  enum  | 'normal' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | 通常 / 巨神兵 / 天空龙 / 翼神龙 | 'normal' |
|   logo   |    标志    |  enum  |                  'ocg' / 'tcg' / 'rd'                  |         OCG / TCG / RD         |  'ocg'  |
|  konami  | 是否有 K 标 | boolean |                           —                           |               —               |   true   |
| register | 是否有 R 标 | boolean |                           —                           |               —               |   true   |
|  radius  | 是否是圆角 | boolean |                           —                           |               —               |   true   |
|  scale  |  卡片缩放  | number |                           —                           |               —               |    1    |

### 场地中心卡 `FieldCenterCard`

|  属性名  |    说明    |  类型  | 可选值 | 备注 | 默认值 |
| :------: | :--------: | :-----: | :----: | :--: | :----: |
|  image  |  场地图片  | string |   —   |  —  |   ''   |
| cardBack | 是否是卡背 | boolean |   —   |  —  | false |
|  radius  | 是否是圆角 | boolean |   —   |  —  |  true  |
|  scale  |  卡片缩放  | number |   —   |  —  |   1   |

### 游戏王 2 期 `YugiohSeries2Card`

|      属性名      |       说明       |  类型  |                                          可选值                                          |                                                       备注                                                       |  默认值  |
| :---------------: | :--------------: | :-----: | :--------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------: | :-------: |
|     language     |       语言       |  enum  |                                           'jp'                                           |                                                       日文                                                       |   'jp'   |
|       font       |       字体       |  enum  |        '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2'        | 华康楷体A Std W5 / 经典细隶书简 / 经典细隶书繁 / 华康隶书体W7 / 华康隶书体W5 / 楷体 / 华康隶书体 / 文鼎中粗隶简繁 |    ''    |
|       name       |       卡名       | string |                                            —                                            |                                                        —                                                        |    ''    |
|       color       |     卡名颜色     | string |                                            —                                            |                                                        —                                                        |    ''    |
|       align       |     卡名对齐     |  enum  |                               'left' / 'center' / 'right'                               |                                              左对齐 / 居中 / 右对齐                                              |  'left'  |
|     gradient     |  卡名是否渐变色  | boolean |                                            —                                            |                                                        —                                                        |   false   |
|  gradientColor1  |     渐变色 1     | string |                                            —                                            |                                                        —                                                        | '#999999' |
|  gradientColor2  |     渐变色 2     | string |                                            —                                            |                                                        —                                                        | '#ffffff' |
|       type       |       类型       |  enum  |                               'monster' / 'spell' / 'trap'                               |                                                怪兽 / 魔法 / 陷阱                                                | 'monster' |
|     attribute     |       属性       |  enum  |          'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / ''          |                                       暗 / 光 / 地 / 水 / 炎 / 风 / 神 / 无                                       |  'dark'  |
|       icon       |     魔陷图标     |  enum  |          'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter'          |                                      装备 / 场地 / 速攻 / 仪式 / 永续 / 反击                                      |    ''    |
|       image       |     中间卡图     | string |                                            —                                            |                                                        —                                                        |    ''    |
|     cardType     |     卡片类型     |  enum  | 'normal' / 'effect' / 'ritual' / 'fusion' / 'tormentor' / 'sky-dragon' / 'winged-dragon' |                               通常 / 效果 / 仪式 / 融合 / 巨神兵 / 天空龙 / 翼神龙                               | 'normal' |
|       level       |       星级       | number |                                            —                                            |                                                        —                                                        |     0     |
|    monsterType    |     怪兽类型     | string |                                            —                                            |                                                        —                                                        |    ''    |
|        atk        |      攻击力      | number |                                            —                                            |                                                ????：-1，X000：-2                                                |     0     |
|        def        |      防御力      | number |                                            —                                            |                                                ????：-1，X000：-2                                                |     0     |
|    description    |     效果描述     | string |                                            —                                            |                                                        —                                                        |    ''    |
| firstLineCompress |   是否首行压缩   | boolean |                                            —                                            |                                                        —                                                        |   false   |
| descriptionAlign | 是否效果描述居中 | boolean |                                            —                                            |                                                        —                                                        |   false   |
|  descriptionZoom  |   效果描述缩放   | number |                                            —                                            |                                                        —                                                        |     1     |
| descriptionWeight |   效果描述字重   | number |                                            —                                            |                                                        —                                                        |     0     |
|      package      |       卡包       | string |                                            —                                            |                                                        —                                                        |    ''    |
|     password     |     卡片密码     | string |                                            —                                            |                                                        —                                                        |    ''    |
|     copyright     |       版权       |  enum  |                                 '' / 'en' / 'jp' / 'sc'                                 |                                              无 / 英文 / 日文 / 简中                                              |    ''    |
|       laser       |       角标       |  enum  |                      '' / 'laser1' / 'laser2' / 'laser3' / 'laser4'                      |                                               样式一 / 二 / 三 / 四                                               |    ''    |
|      radius      |    是否是圆角    | boolean |                                            —                                            |                                                        —                                                        |   true   |
|       scale       |     卡片缩放     | number |                                            —                                            |                                                        —                                                        |     1     |

## 字体版权声明

本项目内置的字体文件（位于 `src/assets/yugioh-card/` 下）来自多家字型厂商，**字体的版权及商标均归各自原厂商所有**，包括但不限于：

- 华康字型（DynaComware / DynaLab）
- 文鼎字库（Arphic）
- Emigre Graphics
- Adobe Systems
- SandollTypeBank / Fontworks / TypeBank
- 王汉宗博士（HtWang Fonts）

以上字体仅用于技术演示与学习交流，**不随本项目授权给任何第三方商用**。如果你计划将本项目或其中的字体用于商业用途，请自行联系相应字型厂商获取正式授权。若你是字体版权方且认为本项目侵犯了你的权益，请联系我们，我们将立即移除相关字体文件。

## 许可证

Copyright (C) 2023-present iloveaimer

编辑器本体（本仓库除 `packages/` 与字体之外的部分）采用 [GNU AGPL v3](LICENSE)。修改后通过网络向他人提供服务，也必须公开源码。

`packages/` 下的渲染库 `yugioh-card` 单独采用 MIT，许可文本见 [packages/LICENSE](packages/LICENSE)，方便在别的项目里直接调用。

本项目基于 [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) 开发。源自上游的文件经过修改，修改内容见 Git 记录；这部分仍按 MIT 授权，原文见 [LICENSE-MIT](LICENSE-MIT)。

字体文件不属于上述任何一项授权，版权归各字型厂商，商用需自行取得授权。

向本仓库提交代码，即表示同意按上述许可授权你的贡献。

---

[Pages 部署记录](https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml) · [AGPL-3.0 许可证](LICENSE) · [返回使用指南 ↑](#使用指南)
