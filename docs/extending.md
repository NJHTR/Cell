# 扩展指南

面向想基于 Cell UI 二次开发的人：如何新增组件、扩展 WebGL 液态玻璃、自定义图标 / 主题，以及发布与贡献流程。

## 目录

- [组件开发规范](#组件开发规范)
- [新增组件示例：c-alert](#新增组件示例c-alert)
- [扩展 WebGL 玻璃](#扩展-webgl-玻璃)
- [自定义图标](#自定义图标)
- [自定义主题](#自定义主题)
- [自检、发布与贡献流程](#自检发布与贡献流程)

---

## 组件开发规范

| 约定 | 说明 |
|---|---|
| 目录与命名 | `miniprogram_dist/c-<name>/index.{json,wxml,wxss,js}`；标签 `c-<name>`；内部类名 `cell-<name>__<element>--<modifier>`（BEM） |
| 原子化 | 组件只做一件事（按钮 / 输入框 / 卡片 / 弹窗……），业务组合（如登录卡片、待办页）放在 `demo/pages` 或你的业务项目里，不进 `miniprogram_dist` |
| 样式隔离 | 不依赖页面样式；`index.wxss` 顶部 `@import "../base.wxss";`（用到 `.cell-ic--*` 图标或 `cell-*` 动画时） |
| 令牌兜底 | 颜色 / 尺寸写成 `var(--cell-xxx, 浅色兜底值)`，不引入 `tokens.wxss` 也能渲染，引入后自动跟随深浅主题 |
| 主题适配 | 组件里不写死浅色值（除兜底）；深色值只写在 `scripts/tokens.mjs` 的 `DARK` |
| 外部类 | `externalClasses: ['custom-class']`，挂在根节点 |
| 外部间距 | 不加外部 `margin`；内部 padding 或组件固有间距（如 `c-cell` 行内边距）可保留 |
| 事件 | `triggerEvent('change' / 'click' / …)`；表单类组件受控：内部先响应 + 抛事件，页面回写 `value` |
| 宿主显示 | `:host { display: block }`（或 `inline-block`，视组件而定） |
| 插槽 | 多插槽时 `options: { multipleSlots: true }` |
| 无障碍 | 可点击元素加 `aria-role` / `aria-label`；按压态用 `hover-class` |
| 测量 | 需要节点尺寸用 `this.createSelectorQuery().select(...).boundingClientRect()`，在 `ready` 与数据变化后执行 |

---

## 新增组件示例：c-alert

目标：一个警告提示条 `<c-alert>`，支持 4 种语义类型、可关闭、带图标。

### 1. 建目录与文件

```
miniprogram_dist/c-alert/
├── index.json
├── index.wxml
├── index.wxss
└── index.js
```

**index.json**

```json
{
  "component": true,
  "usingComponents": {}
}
```

**index.wxml**

```xml
<view class="cell-alert cell-alert--{{type}} custom-class" aria-role="alert">
  <view class="cell-ic cell-ic--{{icon}} cell-alert__icon"></view>
  <view class="cell-alert__body">
    <slot></slot>
    <text wx:if="{{title}}" class="cell-alert__title">{{title}}</text>
    <text wx:if="{{description}}" class="cell-alert__desc">{{description}}</text>
  </view>
  <view wx:if="{{closable}}" class="cell-ic cell-ic--close cell-alert__close" aria-role="button" aria-label="关闭" catchtap="onClose"></view>
</view>
```

**index.js**

```js
const ICONS = { primary: 'info', success: 'check-circle', warning: 'alert', danger: 'alert' };

Component({
  options: { multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    /** 类型：primary | success | warning | danger */
    type: { type: String, value: 'primary' },
    title: { type: String, value: '' },
    description: { type: String, value: '' },
    closable: { type: Boolean, value: false },
  },
  data: { icon: 'info' },
  observers: {
    type(t) {
      this.setData({ icon: ICONS[t] || 'info' });
    },
  },
  methods: {
    onClose() {
      this.triggerEvent('close');
    },
  },
});
```

**index.wxss**

```css
@import "../base.wxss";

:host {
  display: block;
}

.cell-alert {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  box-sizing: border-box;
  border-radius: var(--cell-radius-md, 12px);
  font-size: 13px;
  line-height: 1.5;
}

.cell-alert--primary { background: var(--cell-brand-soft, rgba(31, 122, 236, .12)); color: var(--cell-brand, #1F7AEC); }
.cell-alert--success { background: var(--cell-tone-green-soft, rgba(30, 158, 114, .14)); color: var(--cell-tone-green, #1E9E72); }
.cell-alert--warning { background: var(--cell-tone-amber-soft, rgba(217, 134, 0, .14)); color: var(--cell-tone-amber, #D98600); }
.cell-alert--danger { background: var(--cell-danger-soft, rgba(255, 77, 79, .12)); color: var(--cell-danger, #FF4D4F); }

.cell-alert__icon {
  width: 18px;
  height: 18px;
  margin-top: 1px;
}

.cell-alert__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cell-alert__title {
  font-weight: 600;
}

.cell-alert__desc {
  color: var(--cell-ink-1, #667689);
}

.cell-alert__close {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  opacity: .7;
}
```

### 2. 在示例页展示

- 在 `demo/pages/basic/index.json` 的 `usingComponents` 注册 `"c-alert": "../../cell/c-alert/index"`；
- 在 `demo/pages/basic/index.wxml` 加一个 section 展示 4 种类型；
- 在 `scripts/preview.mjs` 的 `basicPage()` 里补同样的 HTML 片段（可选，用于文档截图）。

### 3. 运行自检

```bash
npm run build && npm run check
```

`check` 会验证：组件目录四件套是否齐全、JSON 可解析、JS 通过 `node --check`、WXML 标签配对、WXSS 花括号配对 / `@import` 目标存在 / `var(--cell-*)` 令牌已定义、示例页 `usingComponents` 路径可解析。

### 4. 补文档

在 `docs/components/basic.md` 增加 `<a id="c-alert-警告提示"></a>` 小节，在 `README.md` 组件表加一行。

---

## 扩展 WebGL 玻璃

### 1. 调整现有组件参数

- `c-liquid-glass`：`blur`（模糊）、`refraction`（折射强度）、`tintAlpha`（乳白）、`lensSize`、`lensZoom` 由组件直接映射为 uniform，无需改代码。
- `c-slider`（WebGL 模式）：`active-color` 会解析为十六进制 RGB 传入 `u_accent`；尺寸常量在 `glass/slider-engine.js` 顶部（`PAD_X` / `TRACK_H` / `THUMB_REST` / `THUMB_ACTIVE_W` / `THUMB_ACTIVE_H`），透镜放大 / 折射系数在 `FRAG` 的 `zoom`、`off` 两行。
- `c-tab-bar`：
  - 折射强度：`glass/dock-engine.js` 的 `_draw()` 中 `this.u.strength` 的 `4.8` 系数；
  - 主题着色：`dock-engine.js` 的 `THEMES.light` / `THEMES.dark`（`uiIdle` / `uiActive` / `frostTint` / `milk` / `flatTint` / `flatMix`）；
  - 运动曲线：`MOTION`（`settle` / `follow` / `size` / `lift` / `hang` / `near` 等）与 `_weigh()` 中按尺寸取值的 `hold` / `release` 弹簧；
  - 图标放大倍率：Shader 中 `zoom = 1.0 + 0.22 * u_lift`、`u_strength` 里的 `1 + 0.10 * lift`。
- 常规组件的玻璃外观（卡片 / 按钮 / 输入框 / 弹窗 / 导航等）不走着色器，改 `--cell-glass-*`、`--cell-btn-*`、`--cell-slider-*` 等令牌即可统一调整厚度与颜色。

### 2. 给 Dock 增加内置图标

内置 canvas 图标定义在 `glass/icons.js` 的 `ICONS`（**只支持 path 命令 M/L/H/V/C/S/Q/T/Z，不支持圆弧 A**，圆形请用三次贝塞尔近似，圆角矩形用 `q` 画角）：

```js
// glass/icons.js
const ICONS = {
  // …
  wallet: [
    'M5 7h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2V9q0-2 2-2z',
    'M16 13h2',
  ],
};
```

改完后 `c-tab-bar`（两种模式）与 `c-icon` 都可以使用 `wallet`。同时记得在 `scripts/tokens.mjs` 的 `ICONS` 里加入同名 SVG mask 定义（若还想在普通 WXML 中使用）。

### 3. 基于引擎写新的玻璃组件

`glass/surface-engine.js` 的 `SurfaceRenderer` 是通用的「圆角矩形玻璃 + 可选透镜」渲染器，新组件只需：

1. 在 WXML 放一个 `<canvas type="webgl">`（固定尺寸）；
2. `ready` 时用 `createSelectorQuery().select(...).fields({ node: true, size: true, rect: true })` 拿到节点与屏幕坐标；
3. `new SurfaceRenderer({ canvas, rect, windowWidth, windowHeight, pixelRatio, src, ... })`；
4. 把触摸事件转成屏幕坐标（`clientX/clientY` 或 `canvasRect.left + touch.x`）调用 `touchStart/touchMove`；
5. `onError` 时把 `webglFailed` 置为 `true` 并渲染 CSS 降级版。

最小骨架：

```js
const { SurfaceRenderer } = require('../glass/surface-engine');
const core = require('../glass/core');

Component({
  properties: {
    src: { type: String, value: '' },
    radius: { type: Number, value: 20 },
    refraction: { type: Number, value: 14 },
  },
  data: { useGL: false, failed: false },
  lifetimes: {
    attached() {
      this._win = core.getWindowInfo();
      this.setData({ useGL: !!this.data.src });
    },
    ready() {
      if (!this.data.useGL) return;
      this.createSelectorQuery()
        .select('#myCanvas')
        .fields({ node: true, size: true, rect: true })
        .exec((res) => {
          const info = res && res[0];
          if (!info || !info.node) { this.setData({ failed: true }); return; }
          this.renderer = new SurfaceRenderer({
            canvas: info.node,
            rect: { left: info.left, top: info.top, width: info.width, height: info.height },
            windowWidth: this._win.windowWidth,
            windowHeight: this._win.windowHeight,
            pixelRatio: this._win.pixelRatio,
            src: this.data.src,
            radius: this.data.radius,
            refraction: this.data.refraction,
            onError: () => this.setData({ failed: true }),
          });
        });
    },
    detached() {
      if (this.renderer) this.renderer.destroy();
    },
  },
});
```

需要新的玻璃形态（例如药丸形进度条玻璃、圆形按钮透镜）时，复制 `SurfaceRenderer` 的着色器按其 uniform 修改即可；建议保持「`onError` 降级」与「`destroy()` 释放定时器」两个约定。

### 4. 在浏览器里验证着色器

`scripts/preview.mjs` 的 `bundleGlassEngine()` 与 `glassHarnessHtml()` 演示了如何在普通浏览器里直接运行 `glass/*.js`：注入 `wx.createOffscreenCanvas` 适配层，并给 canvas 挂 `createImage`。运行 `node scripts/preview.mjs glass` 会输出 `docs/images/preview-glass*.png` 并在控制台打印是否就绪 / 报错信息，可在不打开微信开发者工具的情况下快速迭代着色器。

---

## 自定义图标

### 1. 普通图标（mask，颜色跟随 currentColor）

定义在 `scripts/tokens.mjs` 的 `ICONS`（24 网格、描边风格）：

```js
export const ICONS = {
  // …
  uploadCloud: { sw: 1.7, body: '<path d="M7 16a4 4 0 0 1 .5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 18 16M12 12v7M9 15l3-3 3 3"/>' },
};
```

执行 `npm run build` 后生成 `.cell-ic--uploadCloud`（注意类名区分大小写，建议用短横线小写命名），然后：

```xml
<view class="cell-ic cell-ic--upload-cloud" style="width:20px;height:20px;color:var(--cell-brand);"></view>
<!-- 或 -->
<c-icon name="upload-cloud" size="20" />
```

**不改组件库源码**也可以在业务 wxss 里写自己的 mask 类，复用 `.cell-ic` 基类：

```css
.my-ic-upload {
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V5M7 10l5-5 5 5M5 20h14'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V5M7 10l5-5 5 5M5 20h14'/%3E%3C/svg%3E");
}
```

```xml
<!-- app.wxss 已引入 base.wxss，页面里直接可用 -->
<view class="cell-ic my-ic-upload" style="width:20px;height:20px;"></view>
```

生成 data-uri 技巧：SVG 压缩为单行后 `encodeURIComponent()`，`#` 必须编码为 `%23`。

### 2. WebGL Dock 图标

见上文[给 Dock 增加内置图标](#2-给-dock-增加内置图标)；或使用 `c-tab-bar` item 的 `iconImage` / `iconImageActive` 传单色透明底图片（按 alpha 着色）。

### 3. 图片图标入口

`c-icon src`、`c-tab-bar iconImage`、`c-tab-bar iconImageActive`。

---

## 自定义主题

令牌表与覆盖示例见[设计令牌 · 自定义主题](./tokens.md#自定义主题)。最小示例（换品牌色）：

```css
/* app.wxss */
@import "./components/cell/tokens.wxss";
@import "./components/cell/base.wxss";

page,
.cell-theme-light {
  --cell-brand: #0F7B6C;
  --cell-brand-soft: rgba(15, 123, 108, .12);
  --cell-brand-soft-line: rgba(15, 123, 108, .28);
  --cell-primary: #0F7B6C;
  --cell-primary-pressed: #0B6357;
  --cell-tone-blue: #0F7B6C;
  --cell-tone-blue-soft: rgba(15, 123, 108, .12);
  --cell-tri-blue: #0F7B6C;
}
```

WebGL 组件（`c-tab-bar`）的着色不读 CSS 变量，需要改 `glass/dock-engine.js` 的 `THEMES`。

---

## 自检、发布与贡献流程

### 仓库脚本（只需 Node 18+，无 npm 依赖）

```bash
npm run build:tokens   # scripts/tokens.mjs → miniprogram_dist/tokens.wxss + base.wxss
npm run sync:demo      # 同步 miniprogram_dist → demo/cell
npm run build          # 以上两步
npm run check          # 自检（结构 / JSON / JS 语法 / WXML 配对 / WXSS 花括号与令牌引用 / 示例 usingComponents）
node scripts/preview.mjs [pages|glass|all]   # 刷新文档截图（需要 Playwright 或本机 Chrome / Edge）
```

### 发布到 npm

1. 把 `package.json` 的 `name` 改成你拥有的包名（当前 `@njhtr/cell`）；确认 `files` 包含 `miniprogram_dist`、`miniprogram` 字段指向 `miniprogram_dist`。
2. `npm pack` 可先本地验证包内容。
3. `npm login && npm publish --access public`。
4. 在小程序项目中安装后执行 **工具 → 构建 npm**，页面 JSON 引用 `"c-button": "@njhtr/cell/c-button/index"`。

### 贡献步骤

1. Fork 仓库，从 `dev` 分支切出功能分支：`git checkout -b feat/c-xxx`。
2. 开发组件 / 修复问题，同步在 `demo/pages/*` 展示演示、更新 `docs/components/*.md`、`README.md` 组件表。
3. 运行 `npm run build && npm run check`（改了样式再跑 `node scripts/preview.mjs` 更新截图）。
4. 在 `CHANGELOG.md` 的 `[Unreleased]` 下记录改动。
5. 提交 PR 到 `dev` 分支，标题遵循 `feat(c-xxx): …` / `fix(c-xxx): …`。

### 版本约定（SemVer）

- `patch`：样式微调、文档、示例修正，不改 API。
- `minor`：新增组件 / 属性 / 事件 / 令牌（向后兼容）。
- `major`：删除或修改已有属性 / 事件 / 令牌名，或默认视觉发生大变化。
