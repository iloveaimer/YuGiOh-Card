[返回卡匣](../README.md)

# 卡片渲染与模板参数

在本仓库中，`yugioh-card` 指向 [packages](../packages)。安装依赖后，在浏览器项目中加载下方模块。先把 `src/assets/yugioh-card` 作为静态目录挂载到 `/yugioh-card`，将 `src/assets/image/blue-eyes-old.jpg` 放到 `/blue-eyes-old.jpg`，并在页面放置 `<div id="card"></div>`。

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

[导出实现](../src/utils/export-card.js) 中有倍率和画布上限的处理。服务端示例见 [src/server.js](../src/server.js)。在仓库根目录运行 `pnpm dev:node` 后打开 [示例页](http://localhost:3000/) 或 [PNG](http://localhost:3000/card.png)。运行 `pnpm build:lib` 将渲染库输出到 `dist/`。

标准模板的 `icon` 随 `type` 变化。通常魔法和通常陷阱用空字符串。魔法可用 `equip`、`field`、`quick-play`、`ritual`、`continuous`，陷阱可用 `continuous`、`counter`。

## Data 属性

### 游戏王

| 属性名 | 说明 | 类型 | 可选值 | 备注 | 默认值 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| language | 语言 | enum | 'sc' / 'tc' / 'jp' / 'kr' / 'en' / 'astral' | 简体中文 / 繁体中文 / 日文 / 韩文 / 英文 / 星光界文 | 'sc' |
| font | 字体 | enum | '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2' | 华康楷体A Std W5 / 经典细隶书简 / 经典细隶书繁 / 华康隶书体W7 / 华康隶书体W5 / 楷体 / 华康隶书体 / 文鼎中粗隶简繁 | '' |
| name | 卡名 | string | — | — | '' |
| color | 卡名颜色 | string | — | — | '' |
| align | 卡名对齐 | enum | 'left' / 'center' / 'right' | 左对齐 / 居中 / 右对齐 | 'left' |
| nameZoom | 英文卡名字号 | number | 0.75–1.25 | 仅限英文 | 1 |
| typeZoom | 英文类型字号 | number | 0.75–1.25 | 仅限英文 | 1 |
| gradient | 卡名是否渐变色 | boolean | — | — | false |
| gradientColor1 | 渐变色 1 | string | — | — | '#999999' |
| gradientColor2 | 渐变色 2 | string | — | — | '#ffffff' |
| type | 类型 | enum | 'monster' / 'spell' / 'trap' / 'pendulum' | 怪兽 / 魔法 / 陷阱 / 灵摆 | 'monster' |
| attribute | 属性 | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | 暗 / 光 / 地 / 水 / 炎 / 风 / 神 / 无 | 'dark' |
| icon | 魔陷图标 | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | 装备 / 场地 / 速攻 / 仪式 / 永续 / 反击 | '' |
| image | 中间卡图 | string | — | — | '' |
| cardType | 卡片类型 | enum | 'normal' / 'effect' / 'ritual' / 'fusion' / 'synchro' / 'xyz' / 'link' / 'token' | 通常 / 效果 / 仪式 / 融合 / 同调 / 超量 / 连接 / 衍生物 | 'normal' |
| pendulumType | 灵摆类型 | enum | 'normal-pendulum' / 'effect-pendulum' / 'ritual-pendulum' / 'fusion-pendulum' / 'synchro-pendulum' / 'xyz-pendulum' | 通常灵摆 / 效果灵摆 / 仪式灵摆 / 融合灵摆 / 同调灵摆 / 超量灵摆 | 'normal-pendulum' |
| level | 星级 | number | — | — | 0 |
| rank | 阶级 | number | — | — | 0 |
| pendulumScale | 左灵摆刻度 | number | 0–13 | 默认同时控制右刻度 | 0 |
| pendulumScaleRight | 右灵摆刻度 | number / null | 0–13 的整数 | 省略或设为 `null` 时跟随 `pendulumScale` | null |
| pendulumDescription | 灵摆效果 | string | — | — | '' |
| pendulumDescriptionZoom | 灵摆效果字号倍率 | number / null | 0.5–1.5 | 省略或设为 `null` 时跟随 `descriptionZoom` | null |
| monsterType | 怪兽类型 | string | — | — | '' |
| atkBar | 攻守条 | boolean | — | — | true |
| atk | 攻击力 | number | — | ?：-1，∞：-2 | 0 |
| def | 防御力 | number | — | ?：-1，∞：-2 | 0 |
| arrowList | 连接箭头 | array | [1, 2, 3, 4, 5, 6, 7, 8] | [上, 右上, 右, 右下, 下, 左下, 左, 左上] | [] |
| description | 效果描述 | string | — | — | '' |
| firstLineCompress | 是否首行压缩 | boolean | — | — | false |
| descriptionAlign | 是否效果描述居中 | boolean | — | — | false |
| descriptionZoom | 效果描述缩放 | number | — | — | 1 |
| descriptionWeight | 效果描述字重 | number | — | — | 0 |
| package | 卡包 | string | — | — | '' |
| password | 卡片密码 | string | — | — | '' |
| copyright | 版权 | enum | '' / 'en' / 'jp' / 'sc' | 无 / 英文 / 日文 / 简中 | '' |
| laser | 角标 | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | 样式一 / 二 / 三 / 四 | '' |
| rare | 罕贵 | enum | 'dt' / 'ur' / 'gr' / 'hr' / 'ser' / 'gser' / 'pser' | DT / UR / GR / HR / SER / GSER / PSER | '' |
| twentieth | 周年 | string | '' / 'twentieth' | 无 / 20周年 | '' |
| radius | 是否是圆角 | boolean | — | — | true |
| scale | 卡片缩放 | number | — | — | 1 |

星光体主要支持日文假名。查卡时优先使用卡名读音，效果正文沿用数据源原文。可以输入假名，或用 `[効果(こうか)]` 指定读音。

### 超速决斗

| 属性名 | 说明 | 类型 | 可选值 | 备注 | 默认值 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| language | 语言 | enum | 'sc' / 'jp' | 简体中文 / 日文 | 'sc' |
| name | 卡名 | string | — | — | '' |
| color | 卡名颜色 | string | — | — | '' |
| type | 类型 | enum | 'monster' / 'spell' / 'trap' | 怪兽 / 魔法 / 陷阱 | 'monster' |
| attribute | 属性 | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | 暗 / 光 / 地 / 水 / 炎 / 风 / 神 / 无 | 'dark' |
| icon | 魔陷图标 | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | 装备 / 场地 / 速攻 / 仪式 / 永续 / 反击 | '' |
| image | 中间卡图 | string | — | — | '' |
| cardType | 卡片类型 | enum | 'normal' / 'effect' / 'ritual' / 'fusion' | 通常 / 效果 / 仪式 / 融合 | 'normal' |
| level | 星级 | number | — | — | 0 |
| monsterType | 怪兽类型 | string | — | — | '' |
| maximumAtk | 极限攻击力 | number | — | — | 0 |
| atk | 攻击力 | number | — | ?：-1 | 0 |
| def | 防御力 | number | — | ?：-1 | 0 |
| description | 效果描述 | string | — | — | '' |
| firstLineCompress | 是否首行压缩 | boolean | — | — | false |
| descriptionAlign | 是否效果描述居中 | boolean | — | — | false |
| descriptionZoom | 效果描述缩放 | number | — | — | 1 |
| descriptionWeight | 效果描述字重 | number | — | — | 0 |
| package | 卡包 | string | — | — | '' |
| password | 卡片密码 | string | — | — | '' |
| legend | 是否是传说 | boolean | — | — | false |
| laser | 角标 | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | 样式一 / 二 / 三 / 四 | '' |
| rare | 罕贵 | enum | 'sr' / 'rr' / 'pser' | SR / RR / PSER | '' |
| radius | 是否是圆角 | boolean | — | — | true |
| scale | 卡片缩放 | number | — | — | 1 |

### 游戏王卡背

| 属性名 | 说明 | 类型 | 可选值 | 备注 | 默认值 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| type | 卡背类型 | enum | 'normal' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | 通常 / 巨神兵 / 天空龙 / 翼神龙 | 'normal' |
| logo | 标志 | enum | 'ocg' / 'tcg' / 'rd' | OCG / TCG / RD | 'ocg' |
| konami | 是否有 K 标 | boolean | — | — | true |
| register | 是否有 R 标 | boolean | — | — | true |
| radius | 是否是圆角 | boolean | — | — | true |
| scale | 卡片缩放 | number | — | — | 1 |

### 场地中心卡

| 属性名 | 说明 | 类型 | 可选值 | 备注 | 默认值 |
| :---: | :---: | :---: | :---: | :--: | :---: |
| image | 场地图片 | string | — | — | '' |
| cardBack | 是否是卡背 | boolean | — | — | false |
| radius | 是否是圆角 | boolean | — | — | true |
| scale | 卡片缩放 | number | — | — | 1 |

### 游戏王 2 期

| 属性名 | 说明 | 类型 | 可选值 | 备注 | 默认值 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| language | 语言 | enum | 'jp' | 日文 | 'jp' |
| font | 字体 | enum | '' / 'xlsj' / 'xlsf' / 'hklsw7' / 'hklsw5' / 'kt' / 'custom1' / 'custom2' | 华康楷体A Std W5 / 经典细隶书简 / 经典细隶书繁 / 华康隶书体W7 / 华康隶书体W5 / 楷体 / 华康隶书体 / 文鼎中粗隶简繁 | '' |
| name | 卡名 | string | — | — | '' |
| color | 卡名颜色 | string | — | — | '' |
| align | 卡名对齐 | enum | 'left' / 'center' / 'right' | 左对齐 / 居中 / 右对齐 | 'left' |
| gradient | 卡名是否渐变色 | boolean | — | — | false |
| gradientColor1 | 渐变色 1 | string | — | — | '#999999' |
| gradientColor2 | 渐变色 2 | string | — | — | '#ffffff' |
| type | 类型 | enum | 'monster' / 'spell' / 'trap' | 怪兽 / 魔法 / 陷阱 | 'monster' |
| attribute | 属性 | enum | 'dark' / 'light' / 'earth' / 'water' / 'fire' / 'wind' / 'divine' / '' | 暗 / 光 / 地 / 水 / 炎 / 风 / 神 / 无 | 'dark' |
| icon | 魔陷图标 | enum | 'equip' / 'field' / 'quick-play' / 'ritual' / 'continuous' / 'counter' | 装备 / 场地 / 速攻 / 仪式 / 永续 / 反击 | '' |
| image | 中间卡图 | string | — | — | '' |
| cardType | 卡片类型 | enum | 'normal' / 'effect' / 'ritual' / 'fusion' / 'tormentor' / 'sky-dragon' / 'winged-dragon' | 通常 / 效果 / 仪式 / 融合 / 巨神兵 / 天空龙 / 翼神龙 | 'normal' |
| level | 星级 | number | — | — | 0 |
| monsterType | 怪兽类型 | string | — | — | '' |
| atk | 攻击力 | number | — | ????：-1，X000：-2 | 0 |
| def | 防御力 | number | — | ????：-1，X000：-2 | 0 |
| description | 效果描述 | string | — | — | '' |
| firstLineCompress | 是否首行压缩 | boolean | — | — | false |
| descriptionAlign | 是否效果描述居中 | boolean | — | — | false |
| descriptionZoom | 效果描述缩放 | number | — | — | 1 |
| descriptionWeight | 效果描述字重 | number | — | — | 0 |
| package | 卡包 | string | — | — | '' |
| password | 卡片密码 | string | — | — | '' |
| copyright | 版权 | enum | '' / 'en' / 'jp' / 'sc' | 无 / 英文 / 日文 / 简中 | '' |
| laser | 角标 | enum | '' / 'laser1' / 'laser2' / 'laser3' / 'laser4' | 样式一 / 二 / 三 / 四 | '' |
| radius | 是否是圆角 | boolean | — | — | true |
| scale | 卡片缩放 | number | — | — | 1 |
