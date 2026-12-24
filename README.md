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

网页版：[https://iloveaimer.github.io/YuGiOh-Card/](https://iloveaimer.github.io/YuGiOh-Card/)。Windows 版见 [Releases](https://github.com/iloveaimer/YuGiOh-Card/releases/latest)，版本改动见 [更新记录](CHANGELOG.md)。

## 功能

|    能力    |                                          说明                                          |
| :--------: | :------------------------------------------------------------------------------------: |
|  卡面模板  |                     游戏王/超速决斗/卡背/场地中心卡/ 2 期，共五种                     |
|    查卡    | 按卡名/卡密查询，或随机抽取一张；译名支持切换 YGOPro/简中官方/Master Duel/NWBBS/CNOCG |
|    卡图    |        拖入或粘贴卡图，支持平移、缩放、裁剪与并排对比；支持异画切换与超框卡编辑        |
|    套卡    |        拖拽排序，批量设置编号与罕贵度；改名时同步其他卡的引用，导出前可整套校对        |
|    出图    |                 单张 PNG 或整套 ZIP，倍率 0.5–5 倍；支持 A4 排版打印                 |
| 文字与样式 |   日文注音、符号插入、灵摆刻度设置；卡名渐变、属性、星级、攻守、连接箭头、罕贵度调整   |
| 字体与存档 | 内置 20 多种字体，支持自定义字体 TTF/OTF/WOFF；草稿自动保存，个人卡库保留最近 6 个版本 |
|    界面    |              主题色可调，浅色/深色/跟随系统；可关闭出图时的「ガッチャ！」              |

## 使用指南

Windows x64 提供两个版本：**Portable** 免安装，直接运行；**Setup** 为安装程序。

### 单卡编辑

点击卡面中的卡名或效果文字，跳转至对应输入框。切换怪兽/魔法/陷阱/灵摆时，已填内容保留。

用「游戏王」模板完成一张卡后，点击 **加入套卡** 复制到当前套卡，两份可独立编辑；切换模板时已填内容保留。

### 超框卡

**超框卡** 位于「卡图」面板。全幅模式将整幅插画铺满卡面，局部模式用画笔涂出或勾出超出卡框的范围；卡名自动加描边，效果栏按不透明度透出插画。

工具分移动、勾边、画笔三种：画笔分「涂出」「擦除」两个方向，勾边围出越界范围；移动可微调偏移或复位居中，撤销与重做位于工具条右侧。

### 套卡制作

默认载入「青眼白龙」「强欲之壶」「神圣防护罩 - 反射镜力」三张样卡，可自行修改。

|          操作          |                                   用法                                   |
| :---------------------: | :-----------------------------------------------------------------------: |
|   **套卡总览**   |              拖拽排序；勾选多张后批量设置编号、字体与罕贵度              |
|   **联动改名**   |        改名时同步更新其他卡效果文字中引用的「卡名」，应用前可预览        |
|   **整套校对**   |        检查重名、重复编号与卡名引用，提示文字过密或卡图分辨率偏低        |
|   **批量导出**   |            按卡序导出 PNG 或打包 ZIP，也可从外部 JSON 批量出图            |
| **A4 打印 / PDF** | 在 **批量导出** 中打开；每页最多 9 张，单张 59 × 86 mm，可加裁切线 |

打印时选择 **实际大小（100%）**，并关闭页眉与页脚。

### 草稿与备份

编辑时自动保存草稿，刷新后点击 **继续上次编辑** 恢复。**个人卡库** 支持按标题或分类查找，可收藏、复制或打开历史版本，每件作品保留最近 6 个手动保存的版本。

> **更换设备前先导出 JSON。** 草稿与个人卡库仅保存在当前浏览器或桌面应用内：单卡用 **导出**，整套用 **保存套卡**；裁剪前的原图与自定义字体需单独留存。

## 快捷键

|         按键         |     单卡编辑     |     套卡制作     |
| :------------------: | :--------------: | :--------------: |
|     `Ctrl + S`     | 导出当前卡的 PNG |  保存整套 JSON  |
| `Ctrl + Shift + S` | 导出当前卡的 PNG | 导出当前卡的 PNG |
|     `Ctrl + Z`     |       撤销       |   撤销整套操作   |
| `Ctrl + Shift + Z` |       重做       |   重做整套操作   |

macOS 以 `⌘` 代替 `Ctrl`。每种单卡模板与整套卡各有独立历史记录，最多撤销 40 步；光标位于输入框内时，撤销与重做仅作用于框内文字。

## 数据与致谢

项目名「卡匣」取自《游戏王 GX》主角游城十代的口头禅「ガッチャ」的谐音。

|                数据                |                    来源                    |
| :---------------------------------: | :----------------------------------------: |
| 卡片信息与译名（中文、日文、韩文） |       [ygocdb.com](https://ygocdb.com/)       |
|       英文卡名、描述、种族       | [ygoprodeck.com](https://ygoprodeck.com/) |
|    在线卡图（1200 × 1200 插画）    | [ygotoken.com](http://www.ygotoken.com/) |
|    在线卡图（624 × 624 裁切图）    | [ygoprodeck.com](https://ygoprodeck.com/) |

ygotoken 未收录的卡，改用 ygoprodeck 的裁切图。

### 特别感谢

- 本项目基于 [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) 开发
- [LeaferJS](https://www.leaferjs.com/) 提供图形渲染引擎
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) 提供高清卡面模板
- 编辑器交互参考 [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker) 与 [YGO Carder](https://github.com/lauqerm/ygocarder)

## 开发与构建

修改代码、打包桌面版或在其他项目中调用渲染库，见[开发文档](guides/development.md)：开发环境、常用命令、构建产物、目录结构，以及本地出图示例。

## 字体版权声明

本项目内置的字体文件（位于 `src/assets/yugioh-card/` 下）来自多家字型厂商，**字体版权及商标均归各自原厂商所有**，包括但不限于：

- 华康字型（DynaComware / DynaLab）
- 文鼎字库（Arphic）
- Emigre Graphics
- Adobe Systems
- SandollTypeBank / Fontworks / TypeBank
- 王汉宗博士（HtWang Fonts）

以上字体仅用于技术演示与学习交流，**不随本项目授权给第三方商用**。用于商业用途前，请自行联系相应字型厂商获取正式授权。若版权方认为本项目侵犯其权益，请联系我们，将立即移除相关字体文件。

## 许可证

Copyright (C) 2023-present iloveaimer

编辑器本体（本仓库除 `packages/` 与字体之外的部分）按 [GNU AGPL v3](LICENSE) 授权。修改后通过网络向他人提供服务，同样需要公开源码。

`packages/` 下的渲染库 `yugioh-card` 单独按 MIT 授权，许可文本见 [packages/LICENSE](packages/LICENSE)，便于在其他项目中直接调用。

本项目基于 [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) 开发。源自上游的文件经过修改，修改内容见 Git 记录；这部分仍按 MIT 授权，原文见 [LICENSE-MIT](LICENSE-MIT)。

字体文件不属于上述任何一项授权，版权归各字型厂商，商用需另行取得授权。

向本仓库提交代码，即表示同意按上述条款授权该贡献。

---

[Pages 部署记录](https://github.com/iloveaimer/YuGiOh-Card/actions/workflows/deploy-pages.yml) · [AGPL-3.0 许可证](LICENSE) · [开发文档](guides/development.md) · [返回使用指南 ↑](#使用指南)
