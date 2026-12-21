# 卡匣 · 游戏王制卡器

简体中文 · [English](README.en.md) · [日本語](README.ja.md)

**[打开网页版](https://iloveaimer.github.io/YuGiOh-Card/)** · [下载 Windows 版](https://github.com/iloveaimer/YuGiOh-Card/releases/latest) · [更新记录](CHANGELOG.md) · [渲染接口](guides/rendering.md)

在浏览器里做一张卡，或为整个系列统一编号、校对卡名、排版打印。无需注册。Windows x64 用户可下载免安装版（Portable）或安装版（Setup）。

![卡匣的套卡制作界面，左侧是「雾港航线」三张卡，中间预览「逐光帆船」，右侧编辑卡面](guides/studio.png)

## 做第一张卡

1. 打开 **单卡编辑**，直接修改经典版「青眼白龙」，也可以按卡名或卡密检索。另有超速决斗、卡背、场地中心卡和第 2 期模板。
2. 点击预览中的卡名或效果文字，跳到对应编辑项。切换怪兽、魔法、陷阱和灵摆会保留当前作品。比如速攻魔法切到反击陷阱再切回来，仍是速攻魔法。
3. 将插画拖入页面，调整取景后应用。用 **对比卡图** 查看另一张图，预览不会替换当前插画。
4. 在预览区右下角点 **导出图片** 得到 PNG。想留一份以后修改，点 **导出** 下载单卡 JSON。

右上角的 **工作台设置** 可以切换浅色、深色或跟随系统，自选主题色，也可以关闭出图时的「ガッチャ！」。

## 做一套有关联的卡

标准模板下点 **加入套卡**，会把当前卡的副本放进 **套卡制作**。两个模式可以分别修改。默认套卡包含「青眼白龙」「强欲之壶」「神圣防护罩 - 反射镜力」。想从自己的系列开始，先点 **新建套卡**。

- **试试联动改名**。先保存手头的套卡，再从 **示例套卡** 打开「雾港航线」。选中「雾港灯塔」，点 **联动改名**，输入「雾港长明灯」。勾选 **同步更新引用**，就能预览另外两张卡的效果文字会怎样变化。
- **统一编号和样式**。在 **套卡总览** 查看缩略图，拖动排序或按 `Alt + ↑ / ↓`。勾选多张卡，设置编号前缀、起始值和位数，也能统一字体与罕贵度。核对预览后应用。
- **出图前核对**。**整套校对** 标出重名、重复编号和「」内的卡名引用。文字过密、卡图分辨率偏低、等级或连接箭头异常等提示供你判断，不会阻止导出。

## 保存、分享与打印

| 想做什么 | 在哪里操作 | 得到什么 |
| --- | --- | --- |
| 刷新后接着做 | **继续上次编辑** 或 **个人卡库 → 自动草稿** | 最近 6 次编辑会话的本机草稿 |
| 留下不同版本 | **个人卡库 → 保存新作品 / 保存新版本** | 每件作品保留最近 6 版，可搜索、分类、收藏和复制 |
| 换设备继续改 | 单卡用 **导出 / 导入**，整套用 **保存套卡 / 打开套卡** | 可重新编辑的 JSON |
| 分享整套图片 | **套卡制作 → 批量导出 → 打包 PNG 为 ZIP** | 按卡序排列的 PNG 压缩包 |
| 打印或交给打印店 | **套卡制作 → 批量导出 → A4 打印 / PDF** | 每页最多 9 张，每张 59 × 86 mm，可加裁切线 |

**请额外保存 JSON 备份。** 草稿和个人卡库只保存在当前浏览器或桌面应用里，清除站点数据会丢失。JSON 保存已应用的卡图或网址。请另存裁剪前的原图和自定义字体。卡库检索及远程插画需要联网。

打印请选择 A4、实际大小（100%），关闭页眉和页脚。建议先试印一页，量一下裁切线之间的距离。

### 快捷键

| 按键 | 单卡编辑 | 套卡制作 |
| --- | --- | --- |
| `Ctrl + S` | 当前 PNG | 整套 JSON |
| `Ctrl + Shift + S` | 当前 PNG | 当前 PNG |
| `Ctrl + Z` / `Ctrl + Shift + Z` | 撤销 / 重做 | 撤销 / 重做整套操作 |

macOS 把 `Ctrl` 换成 `⌘`。每个模板和整套卡分别保留最多 40 步。正在输入文字时，撤销和重做由输入框处理。

## 本地开发

使用 Node.js 22+ 与 pnpm 10.32.1。在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

- `pnpm test` 运行单元测试。`pnpm build` 生成网页版到 `docs/`。构建后可用 Chrome 运行 `node scripts/check-editor.mjs` 和 `node scripts/check-workspace.mjs`。
- `pnpm dev:electron` 启动桌面版。Windows 下运行 `pnpm build:exe`，产物在 `release/`。
- 如果只需要在代码里生成卡片，请看 [浏览器与 Node.js 渲染示例、五种模板参数](guides/rendering.md)。

## 数据与致谢

卡片资料和多语言译名来自 [百鸽](https://ygocdb.com/) 与 [YGOPRODeck](https://ygoprodeck.com/)，在线卡图来自 [YGO Token](http://www.ygotoken.com/)。

- [LeaferJS](https://www.leaferjs.com/) 提供的强大图形渲染功能
- [白羽幸鳥](https://tieba.baidu.com/home/main?id=tb.1.d6c63ffd.3YV5T6Q9Z7uIeVVhPlo8hg%3Ft%3D1654573649) 提供的高清卡模
- [kooriookami/yugioh-card](https://github.com/kooriookami/yugioh-card) 是本项目的上游项目
- 编辑器交互参考了 [遊戲王卡製造機](https://github.com/linziyou0601/yugioh-card-maker) / [YGO Carder](https://github.com/lauqerm/ygocarder)

## 字体版权声明

本项目内置的字体文件（位于 `src/assets/yugioh-card/` 下）来自多家字型厂商，**字体的版权及商标均归各自原厂商所有**，包括但不限于：

- 华康字型（DynaComware / DynaLab）
- 文鼎字库（Arphic）
- Emigre Graphics
- Adobe Systems
- SandollTypeBank / Fontworks / TypeBank
- 王汉宗博士（HtWang Fonts）

这些字体仅用于技术演示与学习交流，**不随本项目授权给任何第三方商用**。如果你计划将本项目或其中的字体用于商业用途，请自行联系相应字型厂商获取正式授权。若你是字体版权方且认为本项目侵犯了你的权益，请联系我们，我们将立即移除相关字体文件。
