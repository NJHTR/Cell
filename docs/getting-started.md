# 快速开始

Cell UI 是纯原生微信小程序组件库：没有构建步骤、没有运行时依赖。组件按「基础 / 表单输入 / 数据展示 / 反馈 / 导航 / 液态玻璃」六类组织，共 40 个原子组件，和 Element Plus 一样按需引入、组合使用。

> 在线交互文档：[https://njhtr.github.io/Cell/](https://njhtr.github.io/Cell/) —— 可切换每个组件的形态并查看对应 WXML / JS 源码。

## 目录

- [环境要求](#环境要求)
- [方式一：拷贝文件夹（推荐）](#方式一拷贝文件夹推荐)
- [方式二：npm 安装](#方式二npm-安装)
- [主题切换（浅色 / 深色）](#主题切换浅色--深色)
- [液态玻璃组件的背景图要求](#液态玻璃组件的背景图要求)
- [容器与安全区约定](#容器与安全区约定)
- [常见问题](#常见问题)

---

## 环境要求

| 项目 | 要求 |
|---|---|
| 微信基础库 | ≥ 2.11（CSS 变量、`:host`）；`c-liquid-glass` / `c-tab-bar` 的 WebGL 模式要求 canvas 2d 节点与离屏画布（建议 2.20+） |
| 框架 | 原生小程序；TypeScript 项目可直接使用（组件为 JS 文件，不影响 TS 页面） |
| 运行依赖 | 无 |

---

## 方式一：拷贝文件夹（推荐）

1. 把仓库里的 [`miniprogram_dist/`](../miniprogram_dist) 整个文件夹拷进你的项目，重命名为 `cell`（例如 `components/cell/`）。

   > ⚠️ 请**整个文件夹一起拷**：组件通过相对路径 `@import "../base.wxss"` 复用图标与动画，`c-tab-bar` / `c-liquid-glass` 通过 `../glass/*.js` 引用 WebGL 引擎。

2. 在 `app.wxss` **最顶部**引入令牌与基础样式：

```css
@import "./components/cell/tokens.wxss";
@import "./components/cell/base.wxss";
```

   - `tokens.wxss`：浅色 / 深色两套 `--cell-*` 设计令牌。
   - `base.wxss`：48 个单线图标（CSS mask，颜色跟随 `currentColor`）、通用按压态与动画关键帧。
   - 不引入也能显示（组件里每个变量都有浅色兜底值），但**深色主题必须引入 `tokens.wxss`**。

3. 在页面 JSON 中按需声明组件：

```json
{
  "usingComponents": {
    "c-cell-group": "/components/cell/c-cell-group/index",
    "c-cell": "/components/cell/c-cell/index",
    "c-button": "/components/cell/c-button/index"
  }
}
```

4. 在 WXML 中使用：

```xml
<c-cell-group title="项目信息">
  <c-cell title="当前项目" value="Cell UI" icon="home" arrow clickable bind:click="onProjectTap" />
  <c-cell title="状态" status="green" value="已归档" tone="green" border="{{false}}" />
</c-cell-group>
<c-button type="primary" block round bind:click="onSubmit">提交</c-button>
```

---

## 方式二：npm 安装

仓库 `package.json` 已声明 `"miniprogram": "miniprogram_dist"`，发布到 npm 后可直接安装（包名 `@njhtr/cell`，fork 后改了包名请同步替换）：

```bash
npm i @njhtr/cell
```

然后在微信开发者工具中执行 **工具 → 构建 npm**。页面 JSON 引用时不写 `miniprogram_dist`：

```json
{
  "usingComponents": {
    "c-button": "@njhtr/cell/c-button/index"
  }
}
```

`app.wxss` 中按构建后的路径引入（`miniprogram_npm` 结构以工具实际生成为准）：

```css
@import "./miniprogram_npm/@njhtr/cell/tokens.wxss";
@import "./miniprogram_npm/@njhtr/cell/base.wxss";
```

---

## 主题切换（浅色 / 深色）

令牌定义在 `tokens.wxss`：

```css
page,
.cell-theme-light { /* 浅色 · Apple 中性灰 + 系统色 */ }
.cell-theme-dark  { /* 深色 · Apple 深色 */ }
```

**在页面根节点（或任意祖先节点）加 `cell-theme-dark` 类即可整体切换**——CSS 变量沿 DOM 树继承，组件内部无需任何改动：

```xml
<view class="page {{theme === 'dark' ? 'cell-theme-dark' : ''}}">
  <c-nav-bar title="项目信息" />
  <c-button type="primary">提交</c-button>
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
  onThemeChange(e) {
    const theme = e.detail.value ? 'dark' : 'light';
    this.setData({ theme });
    wx.setStorageSync('app_theme', theme);
    this.syncSystemBar(theme);
  },
  /** 自定义导航栏时状态栏文字颜色不会自动跟随，需要手动同步 */
  syncSystemBar(theme) {
    wx.setNavigationBarColor({
      frontColor: theme === 'dark' ? '#ffffff' : '#000000',
      backgroundColor: theme === 'dark' ? '#000000' : '#F5F5F7',
      animation: { duration: 0, timingFunc: 'linear' },
    });
  },
});
```

```css
/* 页面背景跟随令牌 */
.page {
  min-height: 100vh;
  background: var(--cell-bg-page, #F5F5F7);
  color: var(--cell-ink-0, #1D1D1F);
}
```

注意：

- 页面自身的背景色 / 主文字颜色不在组件内，需用 `var(--cell-bg-page)`、`var(--cell-ink-0)` 让页面跟随主题（示例见 `demo/app.wxss` 的 `.page`）。
- WebGL 组件 `c-tab-bar` 额外提供 `theme="light" | "dark"`（影响 WebGL 里的 UI 着色与玻璃底色）；`c-liquid-glass` 采样的是你传入的背景图，跟随背景图本身的明暗。
- 想换品牌色 / 圆角 / 模糊：覆盖令牌即可，见[设计令牌 · 自定义主题](./tokens.md#自定义主题)。

---

## 液态玻璃组件的背景图要求

`c-liquid-glass`、`c-tab-bar`、`c-slider`（WebGL 模式）用 WebGL 对**背景图纹理**做真实折射（WebGL 无法读取下层 WXML 画面）。使用前提：

1. 页面有一张铺满屏幕的背景图，如：

```xml
<view class="glass-page">
  <image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />
  <!-- 液态玻璃组件 -->
</view>
```

```css
.glass-page { position: relative; width: 100vw; height: 100vh; overflow: hidden; }
.glass-bg { position: fixed; left: 0; top: 0; width: 100vw; height: 100vh; z-index: 0; }
```

2. 把**同一张图的地址**传给组件的 `src`：`<c-liquid-glass src="/assets/bg-scene.jpg" ... />`、`<c-tab-bar src="/assets/bg-scene.jpg" ... />`、`<c-slider src="/assets/bg-scene.jpg" ... />`。
3. 背景图使用 `mode="scaleToFill"`（拉伸铺满），与着色器 `pos / screen` 的采样映射一致。
4. 建议页面 `"disableScroll": true`（`c-liquid-glass` / `c-slider` 的触摸坐标与屏幕坐标一一对应；滚动后折射位置会偏移）。
5. `c-tab-bar` 默认固定在底部，无需额外定位；`c-liquid-glass` 需给定高度（`height="210px"` 或父容器有明确高度）；`c-slider` 放入正常布局即可（WebGL 画布高 48px）。

不满足条件时组件自动降级，不会报错白屏：`c-tab-bar` 显示 CSS 磨砂 Dock，`c-liquid-glass` 显示 CSS 磨砂面板，`c-slider` 显示 CSS 玻璃滑块。其余组件（卡片 / 按钮 / 输入框 / 弹窗等）的玻璃是 CSS 材质，不需要背景图。详见 [液态玻璃文档](./glass.md)。

---

## 容器与安全区约定

组件不替页面决定定位和外部间距（`c-nav-bar`、`c-dialog` 等自带定位的组件除外）：

| 组件 | 定位 / 间距约定 |
|---|---|
| `c-nav-bar` | 默认 `fixed` 吸顶 + 自动状态栏高度 + 等高占位；`fixed="{{false}}" placeholder="{{false}}"` 可内联使用 |
| `c-tab-bar` | 默认 `fixed` 吸底（`z-index: 100`），自行处理 iPhone 底部安全区；`fixed="{{false}}"` 变为普通流 |
| `c-dialog` / `c-popup` / `c-action-sheet` | `position: fixed` 全屏遮罩 + 居中 / 贴边面板，`z-index` 可调 |
| `c-toast` | `position: fixed` 屏幕居中，不拦截点击（`pointer-events: none`） |
| `c-form` / `c-form-item` | 不写外部间距，`c-form-item` 自带上下 10px 内边距 |
| `c-card` / `c-cell-group` | 不写外部 margin，间距由父容器控制（示例用 `.col` / `.mt-12` 等） |
| `c-cell` | 自带上下 14px 内边距与底部分隔线（`border` 控制，最后一项传 `false`） |

---

## 常见问题

**Q：导入 `demo` 提示「不存在此 AppID」？**
`demo/project.config.json` 里是 `touristappid`，导入界面选择「测试号」，或改成你自己的 AppID。

**Q：一个组件单独拷到项目里，图标不显示？**
组件 `index.wxss` 顶部有 `@import "../base.wxss";`，请连同 `base.wxss` 一起拷，保持目录结构；`c-tab-bar` / `c-liquid-glass` 还需要 `glass/` 目录。

**Q：深色主题不生效？**
1）确认 `app.wxss` 引入了 `tokens.wxss`；2）确认 `cell-theme-dark` 加在**包住组件的祖先节点**（不要写在组件内部）；3）页面自身背景/文字颜色需跟随令牌。

**Q：WebGL 液态玻璃没出现 / 显示的是 CSS 磨砂版？**
检查：是否传了 `src`（`c-liquid-glass` / `c-tab-bar` / `c-slider`）；页面是否能正常显示该背景图；是否在真机 / 开发者工具开启了 WebGL（基础库 ≥ 2.20）；组件会抛出 `error` 事件携带原因（示例页顶部提示文案会显示）。低端机建议继续使用 CSS 降级版，或传 `fallback` 强制降级。

**Q：液态玻璃看起来和背景对不齐？**
背景图需要与 `src` 是同一张图并铺满屏幕；页面滚动后坐标会偏移，请设置 `disableScroll` 或固定背景图。

**Q：`c-form` 校验没触发 / `c-form-item` 读不到 model？**
`c-form` 与 `c-form-item` 通过微信小程序组件关系（`relations`）关联，`c-form-item` 必须是 `c-form` 默认插槽里的直接子组件（不要包一层自定义容器），且 `prop` 要与 `rules` 的键名一致。

**Q：`c-tab-bar` / `c-checkbox-group` / `c-radio-group` 点击没反应？**
它们都是**受控组件**：点击只会内部先切换并抛出 `change` 事件，页面需要回写 `value` / `value` 数组保持同步（参考示例页）。

**Q：Dock 的图标怎么自定义？**
`c-tab-bar` 的 `items[i].icon` 是内置图标名（`home` / `chat` / `doc` / `book` / `user` / `star` / `bell` / `settings` / `heart` / `grid` / `search` / `check` / `plus` / `mail` / `cal` / `clock` / `shield` / `alert` / `cam` / `trash` / `edit` / `lock` / `download` / `upload` / `refresh` / `more` / `image` / `share`，WebGL 模式与 CSS 降级模式都支持）；也可以用 `iconImage` / `iconImageActive` 传单色图片地址（建议透明底 PNG / 白色图标）。
