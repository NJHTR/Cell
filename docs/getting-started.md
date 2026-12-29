# 快速开始

Cell UI 是纯原生微信小程序组件库：没有构建步骤、没有运行时依赖。你可以直接拷贝文件夹使用，也可以走 npm。

## 目录

- [环境要求](#环境要求)
- [方式一：拷贝文件夹（推荐）](#方式一拷贝文件夹推荐)
- [方式二：npm 安装](#方式二npm-安装)
- [主题切换](#主题切换)
- [容器与安全区约定](#容器与安全区约定)
- [页面配置建议](#页面配置建议)
- [常见问题](#常见问题)

---

## 环境要求

| 项目 | 要求 |
|---|---|
| 微信基础库 | ≥ 2.11（CSS 变量、`:host`；建议 2.20+） |
| 开发者工具 | 任意稳定版；示例小程序已在 `style: "v2"` 下验证 |
| 框架 | 原生小程序；TypeScript 项目可直接使用（组件是 JS 文件，不影响 TS 页面） |
| 运行依赖 | 无 |

---

## 方式一：拷贝文件夹（推荐）

1. 把仓库里的 [`miniprogram_dist/`](../miniprogram_dist) 整个文件夹拷进你的项目，重命名为 `cell`（例如放在 `components/cell/`）。

   > ⚠️ 请**整个文件夹一起拷**：每个组件的 `index.wxss` 都通过 `@import "../base.wxss";` 引用图标样式，单独拷一个组件会缺图标。

2. 在 `app.wxss` **最顶部**引入令牌与图标基础样式：

```css
@import "./components/cell/tokens.wxss";
@import "./components/cell/base.wxss";
```

   - `tokens.wxss`：浅色 / 深色两套 `--cell-*` 设计令牌（挂在 `page` 与 `.cell-theme-*` 上）。
   - `base.wxss`：单线图标（CSS mask 实现，颜色跟随 `currentColor`）与按压态类。
   - 不引入也能显示（组件里每个变量都有兜底默认值），但**深色主题必须引入 `tokens.wxss`**。

3. 在页面 JSON 中声明组件（路径按实际位置调整）：

```json
{
  "usingComponents": {
    "c-dock": "/components/cell/c-dock/index",
    "c-sheet": "/components/cell/c-sheet/index",
    "c-cell": "/components/cell/c-cell/index"
  }
}
```

4. 在 WXML 中使用：

```xml
<c-sheet>
  <c-cell
    title="3号楼 5层梁板砼浇筑旁站"
    meta="今天 14:00 · 3号楼 5层"
    status="coral"
    tone="amber"
    right="25 分钟后"
    chevron
    divider="{{false}}"
    clickable
    bind:click="onTaskTap"
  />
  <c-cell
    title="2号楼钢筋隐蔽验收申请"
    meta="张工 · 2 小时前 · 3 张现场照片"
    status="default"
    tone="blue"
    right="待验收"
    chevron
    clickable
    bind:click="onTaskTap"
  />
</c-sheet>
```

---

## 方式二：npm 安装

仓库 `package.json` 已声明 `"miniprogram": "miniprogram_dist"`，发布到 npm 后可以直接安装（仓库名 `@njhtr/cell` 为 npm 包名，如果你 fork 后改了包名请同步替换）：

```bash
npm i @njhtr/cell
```

然后在微信开发者工具中点击 **工具 → 构建 npm**。页面 JSON 引用时**不需要写 `miniprogram_dist`**：

```json
{
  "usingComponents": {
    "c-dock": "@njhtr/cell/c-dock/index",
    "c-sheet": "@njhtr/cell/c-sheet/index",
    "c-cell": "@njhtr/cell/c-cell/index"
  }
}
```

`app.wxss` 中按构建后的路径引入（`miniprogram_npm` 目录结构以工具实际生成为准）：

```css
@import "./miniprogram_npm/@njhtr/cell/tokens.wxss";
@import "./miniprogram_npm/@njhtr/cell/base.wxss";
```

> 如果 `@import` 在 npm 路径下不生效，把 `miniprogram_npm/@njhtr/cell/tokens.wxss` 与 `base.wxss` 的内容直接粘贴进 `app.wxss` 顶部即可（两者完全等价）。

---

## 主题切换

所有令牌定义在 `tokens.wxss`：

```css
page,
.cell-theme-light { /* 浅色 · 蓝图日光 */ }
.cell-theme-dark  { /* 深色 · 暮色工地 */ }
```

深色主题的实现方式：**在页面根节点（或任意祖先节点）加一个 class**：

```xml
<view class="page {{theme === 'dark' ? 'cell-theme-dark' : 'cell-theme-light'}}">
  <c-nav-bar title="滨江壹号院" />
  <c-sheet>
    <c-cell title="同步状态" right="已同步" tone="green" />
  </c-sheet>
</view>
```

```js
Page({
  data: { theme: 'light' },
  onShow() {
    const theme = wx.getStorageSync('app_theme') || 'light';
    this.setData({ theme });
    this.syncSystemBar(theme);
  },
  toggleTheme() {
    const theme = this.data.theme === 'dark' ? 'light' : 'dark';
    this.setData({ theme });
    wx.setStorageSync('app_theme', theme);
    this.syncSystemBar(theme);
  },
  /** 自定义导航栏时，状态栏文字颜色不会自动跟随，需要手动同步 */
  syncSystemBar(theme) {
    wx.setNavigationBarColor({
      frontColor: theme === 'dark' ? '#ffffff' : '#000000',
      backgroundColor: theme === 'dark' ? '#0B1E3E' : '#F9FCFF',
      animation: { duration: 0, timingFunc: 'linear' },
    });
  },
});
```

要点：

- 自定义属性（CSS 变量）会沿 DOM 树继承，所以 class 加在**页面内容最外层**即可，组件内部无需任何改动。
- 如果只想让某个区域变深色，也可以把 `cell-theme-dark` 加在那个区域的容器上。
- 页面自身的背景色、主文字颜色不在组件库里，需要你的页面按主题切换（示例见 `demo/app.wxss` 的 `.bg-blueprint` / `.bg-dusk`）。
- 想把品牌色从默认蓝换成别的颜色：在 `app.wxss` 里直接覆盖令牌，见 [设计令牌 · 自定义主题](./tokens.md#自定义主题)。

---

## 容器与安全区约定

组件**不替页面决定定位和外部间距**，方便放进任何布局：

| 组件 | 定位约定 |
|---|---|
| `c-dock` | 默认 `position: relative` 占常规流；加 `fixed` 后固定在底部 `left/right: 16px; bottom: 22px + 安全区; z-index: 30`。需要绝对定位时给组件传 `style` 或 `custom-class` 自行覆盖。 |
| `c-composer` | 自身不定位。示例里用外层 `.composer-wrap` 固定在 `bottom: 100px + 安全区`（Dock 58 + 底部 22 + 间距 20）。 |
| `c-nav-bar` | 不是 fixed 导航栏，只是一行「导航内容」。请配合 `navigationStyle: "custom"` 使用，并自行加顶部状态栏占位（示例用 `statusBarHeight`）。 |
| `c-hero-stat` / `c-sheet` / `c-search-bar` / `c-segmented` | 不写外部 `margin`，由父容器或页面用间距类控制。 |
| `c-cell` | 自带上下 `15px` 内边距与顶部 1px 分隔线（`divider` 控制，列表第一项传 `false`），无外部 margin。 |
| `c-bubble` | 自带 `margin-top: 10px`（消息列表间距）。 |

自定义导航栏 + 安全区的标准写法（示例小程序所有页面都采用）：

```xml
<view class="page">
  <view style="height: {{statusBarHeight}}px"></view>
  <view class="screen">
    <c-nav-bar title="滨江壹号院" bind:menu="onMenuTap" />
    <!-- 页面内容 -->
  </view>
  <c-dock fixed value="todo" items="{{dockItems}}" bind:change="onDockChange" />
</view>
```

```js
const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
const statusBarHeight = info.statusBarHeight || 20;
```

```css
.screen {
  padding: 0 16px 136px; /* 底部预留 Dock 高度 */
  box-sizing: border-box;
}
```

---

## 页面配置建议

- 使用自定义导航栏（`app.json` 的 `window.navigationStyle: "custom"`），页面顶部由 `c-nav-bar` 呈现。
- `app.json` 推荐开启 `"lazyCodeLoading": "requiredComponents"`，只加载页面用到的组件。
- 组件默认样式隔离，不需要额外配置 `styleIsolation`。

---

## 常见问题

**Q：导入 `demo` 时开发者工具提示「不存在此 AppID」？**
`demo/project.config.json` 里是 `touristappid`。在开发者工具导入界面选择「测试号」，或把 `appid` 改成你自己的小程序 AppID 即可。

**Q：npm 方式找不到组件 / 样式？**
先确认在开发者工具里执行过「构建 npm」，然后检查 `miniprogram_npm` 下是否生成目录；`app.wxss` 的 `@import` 路径以实际生成结构为准。

**Q：一个组件单独拷到项目里，图标不显示？**
每个组件的 `index.wxss` 顶部都有 `@import "../base.wxss";`，请连同 `base.wxss` 一起拷，保持目录结构。

**Q：深色主题不生效？**
1）确认 `app.wxss` 引入了 `tokens.wxss`；2）确认 `cell-theme-dark` 加在**包住组件的祖先节点**上（而不是写在组件内部的节点上）；3）页面自身背景/文字颜色需要页面自己跟随主题，组件库只管组件内部。

**Q：玻璃效果看起来和截图不一样？**
玻璃材质依赖 `backdrop-filter`。部分低端安卓机 / 旧系统 WebView 不支持或性能很差，此时组件会自动呈现为半透明渐变（有 `box-shadow` 高光边，层次仍在）。可以给 `c-glass` / `c-sheet` 传 `fallback` 主动降级为实心表面。

**Q：`corner-shape: superellipse(1.35)` 没效果？**
这是 Chromium 新特性（连续曲率圆角），不支持的 WebView 会直接忽略该属性，自动使用 `border-radius` 胶囊圆角，视觉差异很小，属于渐进增强。

**Q：Dock 的 `icon` 用什么格式？**
`<image>` 支持的任意地址：本地图片、网络图片、`data:image/svg+xml,...` 均可，建议 22×22 单线描边风格。选中态会优先使用 `iconActive`，不传则用同一个 `icon`（此时选中状态只靠颜色/背景区分）。示例项目的 `demo/utils/icons.js` 演示了如何用 SVG 生成不同颜色的 `data-uri`。

**Q：Dock 点击后为什么没切换？**
`c-dock` 是**受控组件**：点击只会抛出 `change` 事件、并临时更新内部高亮；要真正切换页面或状态，请监听 `change` 更新 `value`（或像示例那样 `wx.redirectTo` 到对应页面）。`c-segmented` / `c-composer` / `c-search-bar` 同理。

**Q：可以在分包 / Skyline 里用吗？**
组件只用了标准 `Component` + WXML/WXSS，可放分包。Skyline 渲染模式未专门适配（`backdrop-filter`、`:host` 行为可能与 WebView 不同），建议在 WebView 模式下使用。
