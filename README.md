# Cell UI

> 微信小程序 · 液态玻璃 × 磨砂玻璃组件库
> 原生 `wxml + wxss + js`，零第三方依赖，10 个核心组件 + 2 套预设主题 + 可直接导入微信开发者工具运行的示例小程序。

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![miniprogram](https://img.shields.io/badge/miniprogram-%E5%8E%9F%E7%94%9F%E7%BB%84%E4%BB%B6-07C160.svg)](#)
[![components](https://img.shields.io/badge/components-10-1F7AEC.svg)](./docs/components/)

---

## 预设效果

示例小程序完整还原了「悬浮 Dock + 扁平卡片 + 状态三角 + 液态玻璃按钮」的设计体系，五屏预设与组件实验室均可直接导入微信开发者工具运行。

<table>
  <tr>
    <td align="center"><img src="docs/images/preview-todo-light.png" width="200" alt="待办"><br><sub>待办 · 首页指标</sub></td>
    <td align="center"><img src="docs/images/preview-work-light.png" width="200" alt="工作记录"><br><sub>工作记录 · 分段控制</sub></td>
    <td align="center"><img src="docs/images/preview-agent-light.png" width="200" alt="工作台"><br><sub>工作台 · AI 输入条</sub></td>
    <td align="center"><img src="docs/images/preview-kb-light.png" width="200" alt="资料库"><br><sub>资料库 · 搜索框</sub></td>
    <td align="center"><img src="docs/images/preview-me-light.png" width="200" alt="我的"><br><sub>我的 · 资料卡</sub></td>
  </tr>
</table>

<details>
<summary>查看深色预设（暮色工地）与组件实验室</summary>
<br>
<table>
  <tr>
    <td align="center"><img src="docs/images/preview-todo-dark.png" width="200" alt="待办 · 深色"></td>
    <td align="center"><img src="docs/images/preview-agent-dark.png" width="200" alt="工作台 · 深色"></td>
    <td align="center"><img src="docs/images/preview-me-dark.png" width="200" alt="我的 · 深色"></td>
    <td align="center"><img src="docs/images/preview-lab-light.png" width="200" alt="组件实验室"></td>
  </tr>
</table>
</details>

> 截图由 `scripts/preview.mjs` 直接抽取 `miniprogram_dist` 里**真实的 WXSS** 无头渲染生成，与组件样式同源，改完样式重跑即可刷新。

---

## 特性

- **原生小程序组件**：`Component({...})` + WXML + WXSS，不依赖 Vue / Taro / uni-app，任何小程序项目（原生、TypeScript、Mpvue 编译产物均可）直接可用。
- **一套令牌，双主题**：`tokens.wxss` 定义约 90 个 `--cell-*` 设计令牌，浅色（蓝图日光）/ 深色（暮色工地）一键切换；所有组件对令牌都有兜底默认值，不引入 tokens 也能正常显示。
- **克制的液态玻璃**：不是满屏毛玻璃——只有 **悬浮 Dock** 与 **顶部圆形菜单按钮** 使用液态玻璃，其余表面保持扁平无阴影（白底 + 1px 细线），层次靠背景色差、描边与字重表达。
- **真正的玻璃滑块**：Dock 选中项与分段控制下方有会「跟手滑动」的液态玻璃滑块，带弹性过渡与连续曲率圆角（`corner-shape: superellipse(1.35)`，不支持的机型自动回落普通圆角）。
- **多端细节到位**：状态三角、语义色（琥珀 / 蓝 / 绿 / 珊瑚）、红点角标（>99 显示 99+）、安全区适配、`hover-class` 按压反馈、可降级 `fallback` 实心表面。
- **零运行依赖**：不需要 npm 也能用——拷贝 `miniprogram_dist` 文件夹即可。

---

## 组件一览

| 组件 | 说明 | 关键能力 |
|---|---|---|
| [`c-glass`](./docs/components/c-glass.md) | 玻璃表面容器 | `liquid` / `frost` / `flat` 三种材质，圆角、模糊、降级 |
| [`c-dock`](./docs/components/c-dock.md) | 悬浮玻璃 Dock | 磨砂底座 + 液态玻璃滑块、红点角标、`fixed` 吸底 |
| [`c-nav-bar`](./docs/components/c-nav-bar.md) | 页面导航行 | 圆形液态玻璃菜单按钮 + 居中标题 + 左右插槽 |
| [`c-sheet`](./docs/components/c-sheet.md) | 列表卡片容器 | 扁平卡片（默认）/ 磨砂 / 液态，28px 圆角 |
| [`c-cell`](./docs/components/c-cell.md) | 列表项 | 四种状态三角、五种语义色、箭头、完成划线态 |
| [`c-segmented`](./docs/components/c-segmented.md) | 分段控制 | 弹性滑块、受控 `value` |
| [`c-composer`](./docs/components/c-composer.md) | AI 输入条 | 相机按钮、发送按钮、受控输入、回车发送 |
| [`c-bubble`](./docs/components/c-bubble.md) | 消息气泡 | `ai` 扁平卡片 / `user` 品牌蓝实心，支持富内容插槽 |
| [`c-hero-stat`](./docs/components/c-hero-stat.md) | 大数字指标 | 52px 数字 + 圆形箭头 + 三列语义小指标 |
| [`c-search-bar`](./docs/components/c-search-bar.md) | 搜索框 | 只读入口模式、清空按钮、搜索事件 |

---

## 快速开始（30 秒）

**方式一：直接拷贝（推荐，零构建）**

1. 把 [`miniprogram_dist`](./miniprogram_dist) 整个文件夹拷到你的小程序项目里，重命名为 `cell`（例如 `components/cell/`）。
2. 在 `app.wxss` 顶部引入令牌与图标：

```css
@import "./components/cell/tokens.wxss";
@import "./components/cell/base.wxss";
```

3. 在页面 JSON 里声明要用的组件（路径按你实际放置位置调整）：

```json
{
  "usingComponents": {
    "c-dock": "/components/cell/c-dock/index",
    "c-sheet": "/components/cell/c-sheet/index",
    "c-cell": "/components/cell/c-cell/index"
  }
}
```

4. 在 WXML 里使用：

```xml
<c-sheet>
  <c-cell title="3号楼 5层梁板砼浇筑旁站" meta="今天 14:00 · 3号楼 5层" status="coral" tone="amber" right="25 分钟后" chevron divider="{{false}}" clickable bind:click="onTaskTap" />
  <c-cell title="2号楼钢筋隐蔽验收申请" meta="张工 · 2 小时前" status="default" tone="blue" right="待验收" chevron clickable bind:click="onTaskTap" />
</c-sheet>

<c-dock fixed value="todo" items="{{dockItems}}" bind:change="onDockChange" />
```

**方式二：npm（需在开发者工具里「构建 npm」）**

```bash
npm i @njhtr/cell
```

```json
{
  "usingComponents": {
    "c-dock": "@njhtr/cell/c-dock/index"
  }
}
```

```css
/* app.wxss：npm 方式下按构建后的实际路径引入 */
@import "./miniprogram_npm/@njhtr/cell/tokens.wxss";
@import "./miniprogram_npm/@njhtr/cell/base.wxss";
```

> 更完整的安装、主题切换、常见问题见 [`docs/getting-started.md`](./docs/getting-started.md)。

---

## 运行示例小程序

用**微信开发者工具**导入本仓库的 [`demo`](./demo) 目录即可（`demo/cell` 是 `miniprogram_dist` 的同步副本，无需构建 npm）：

- 首页默认是「待办」预设，点击底部 Dock 切换 待办 / 记录 / 工作台 / 资料 / 我。
- 右上角「夜间 / 日间」切换浅色与深色主题。
- 「我的 → 组件实验室」查看全部组件、材质、状态与降级开关。
- 导入时如提示 AppID 无效，选择「测试号」即可；或把 `demo/project.config.json` 的 `appid` 改成你自己的。

---

## 文档

| 文档 | 内容 |
|---|---|
| [快速开始](./docs/getting-started.md) | 引入方式、主题切换、目录结构、兼容性与 FAQ |
| [预设效果](./docs/presets.md) | 五屏预设、预设主题与背景、如何复用预设页 |
| [设计令牌](./docs/tokens.md) | 全部 `--cell-*` 令牌表、覆盖主题、品牌色定制 |
| [液态玻璃原理](./docs/liquid-glass.md) | 四层玻璃结构、小程序端的近似与降级、squircle 与 mask 图标 |
| [组件文档](./docs/components/) | 10 个组件的 Props / Events / Slots / 样式变量 / 示例 |
| [扩展指南](./docs/extending.md) | 新增组件规范、组合组件、自定义图标、发布 npm、贡献流程 |
| [更新日志](./CHANGELOG.md) | 版本记录 |

---

## 目录结构

```
Cell/
├── miniprogram_dist/          # ★ 核心产物：拷贝这个文件夹即可使用
│   ├── tokens.wxss            #   主题令牌（浅色 / 深色）—— 由脚本生成
│   ├── base.wxss              #   图标 mask 与通用类 —— 由脚本生成
│   └── c-*/index.{wxml,wxss,js,json}   # 10 个组件
├── demo/                      # 示例小程序（微信开发者工具可直接导入）
│   ├── cell/                  # miniprogram_dist 的同步副本（生成）
│   ├── pages/{index,work,agent,kb,me,lab}/
│   └── utils/                 # Dock 图标生成、主题、路由
├── docs/                      # 完整文档与截图
├── scripts/
│   ├── tokens.mjs             # 设计令牌单一事实来源
│   ├── build-tokens.mjs       # 生成 tokens.wxss / base.wxss
│   ├── sync-demo.mjs          # 同步 miniprogram_dist → demo/cell
│   ├── check.mjs              # 仓库自检（JSON / JS 语法 / WXML 配对 / WXSS 令牌…）
│   └── preview.mjs            # 抽取真实 WXSS 生成文档截图
├── package.json               # npm 包元信息（miniprogram 字段指向 miniprogram_dist）
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE
```

---

## 设计原则

1. **克制**：默认无阴影、无渐变装饰；品牌色只出现在主按钮、选中态与链接。
2. **只有两处玻璃**：悬浮 Dock 与顶部圆形菜单按钮；其余是扁平卡片与细线列表。
3. **语义色只表达状态**：三角标、右侧状态文字、指标图标使用蓝 / 琥珀 / 绿 / 珊瑚。
4. **令牌先行**：颜色、圆角、模糊、间距、动效全部走 `--cell-*`，改一处全站生效。
5. **可降级**：`fallback` 一键切换实心表面；不支持 `corner-shape` 时自动回落普通圆角。

---

## 兼容性

- 基础库 **≥ 2.11**（CSS 变量、`:host`、`backdrop-filter`；建议 2.20+）。
- iOS / Android 微信 WebView 均可运行；`backdrop-filter` 不可用时自动退化为半透明渐变（视觉差异很小），也可主动开启 `fallback`。
- `corner-shape: superellipse(1.35)` 为渐进增强：支持的 Chromium 内核呈现更圆润的连续曲率圆角，其余内核自动使用 `border-radius` 胶囊。

---

## License

[MIT](./LICENSE) © NJHTR
