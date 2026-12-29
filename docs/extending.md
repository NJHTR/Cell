# 扩展指南

这篇文档面向想**基于 Cell UI 二次开发**的人：如何新增组件、组合已有组件、替换图标、定制主题、发布 npm 以及参与贡献。

## 目录

- [组件开发规范](#组件开发规范)
- [新增组件完整示例：c-pill](#新增组件完整示例c-pill)
- [组合现有组件：做一个确认卡片](#组合现有组件做一个确认卡片)
- [自定义图标](#自定义图标)
- [自定义主题](#自定义主题)
- [发布与在其它项目中复用](#发布与在其它项目中复用)
- [自检与贡献流程](#自检与贡献流程)

---

## 组件开发规范

| 约定 | 说明 |
|---|---|
| 目录与命名 | `miniprogram_dist/c-<name>/index.{json,wxml,wxss,js}`；组件标签 `c-<name>`；内部类名统一 `cell-<name>__<element>--<modifier>`（BEM） |
| 样式隔离 | 不依赖页面样式；`index.wxss` 顶部 `@import "../base.wxss";` 复用图标与 `.cell-pressed` |
| 令牌兜底 | 所有颜色 / 尺寸写成 `var(--cell-xxx, 浅色兜底值)`，保证不引入 `tokens.wxss` 也能渲染，引入后支持深色主题与全局覆盖 |
| 主题适配 | 不在组件里写死浅色值（除兜底）；深色值只写在 `scripts/tokens.mjs` 的 `DARK` 里 |
| 外部类 | `externalClasses: ['custom-class']`，挂在根节点上 |
| 外部间距 | 不加外部 `margin`（组件内部间距如 `c-cell` 的 padding、`c-bubble` 的 margin-top 除外） |
| 事件 | 用 `triggerEvent('change' / 'click' / …)`；需要原生事件（如 `readonly` 搜索框的 tap）依靠冒泡，不重复抛出同名事件 |
| 受控 | 表单类组件（输入、分段、Dock）一律受控：内部先响应 + 抛事件，页面回写 `value` |
| 宿主显示 | `index.wxss` 顶部写 `:host { display: block; }` |
| 插槽 | 需要多个插槽时 `options: { multipleSlots: true }` 并给 `<slot name="...">` |
| 无障碍 | 可点击元素加 `aria-role` / `aria-label`，按压反馈用 `hover-class`（复用 `cell-pressed`） |
| 测量 | 需要测量节点用 `this.createSelectorQuery().select(...).boundingClientRect()`，在 `ready` 与数据变化后执行 |

---

## 新增组件完整示例：c-pill

目标：一个状态胶囊徽标 `<c-pill>`，支持 4 种语义色、软/实心两种外观，标题可自定义插槽。

### 1. 建目录与文件

```
miniprogram_dist/c-pill/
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
<view class="cell-pill cell-pill--{{tone}} {{solid ? 'is-solid' : ''}} custom-class">
  <slot></slot>
  <text wx:if="{{text}}" class="cell-pill__text">{{text}}</text>
</view>
```

**index.js**

```js
Component({
  options: { multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    /** 语义色：blue | amber | green | coral | neutral */
    tone: { type: String, value: 'neutral' },
    /** 文案 */
    text: { type: String, value: '' },
    /** 实心样式 */
    solid: { type: Boolean, value: false },
  },
});
```

**index.wxss**

```css
:host {
  display: inline-block;
}

.cell-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 10px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  box-sizing: border-box;
}

/* 软底浅色（默认）：用令牌混出浅底 */
.cell-pill--neutral { color: var(--cell-ink-1, #667689); background: var(--cell-flat-sub, #eef2f7); }
.cell-pill--blue    { color: var(--cell-brand, #1F7AEC); background: var(--cell-brand-soft, rgba(31, 122, 236, .12)); }
.cell-pill--amber   { color: var(--cell-tone-amber, #D98600); background: rgba(217, 134, 0, .12); }
.cell-pill--green   { color: var(--cell-tone-green, #1E9E72); background: rgba(30, 158, 114, .12); }
.cell-pill--coral   { color: var(--cell-coral, #FF6B5E); background: rgba(255, 107, 94, .14); }

/* 实心 */
.cell-pill.is-solid { color: #ffffff; }
.cell-pill--blue.is-solid  { background: var(--cell-primary, #1F7AEC); }
.cell-pill--amber.is-solid { background: var(--cell-tone-amber, #D98600); }
.cell-pill--green.is-solid { background: var(--cell-tone-green, #1E9E72); }
.cell-pill--coral.is-solid { background: var(--cell-coral, #FF6B5E); }
.cell-pill--neutral.is-solid { background: var(--cell-ink-1, #667689); }
```

### 2. 在页面里用

```json
{
  "usingComponents": {
    "c-pill": "/components/cell/c-pill/index"
  }
}
```

```xml
<c-pill tone="blue" text="待验收" />
<c-pill tone="amber" text="25 分钟后" solid="{{false}}" />
<c-pill tone="green" solid>已同步</c-pill>
```

### 3. 加进示例小程序与文档

- 在 `demo/pages/lab/index.{json,wxml}` 注册并展示新组件（可参考现有小节）。
- 执行 `npm run sync:demo && npm run check`，在 `docs/components/` 下补一份组件文档。

> 如果新组件用到了新令牌，请加到 `scripts/tokens.mjs` 的 `LIGHT` / `DARK` / `SHARED`，而不是只写在组件里。

---

## 组合现有组件：做一个确认卡片

组合组件无需重复写玻璃、列表、气泡样式，直接把 Cell UI 组件拼起来即可。例如「AI 提案确认卡片」：用 `c-glass` 做底、`c-cell` 展示条目、按钮区自己写。

```xml
<!-- 业务组件：components/confirm-card/index.wxml -->
<c-glass variant="liquid" radius="22px" custom-class="confirm-card">
  <view class="confirm-card__body">
    <c-cell
      title="{{title}}"
      meta="{{meta}}"
      status="coral"
      tone="amber"
      right="{{badge}}"
      divider="{{false}}"
    />
    <view class="confirm-card__actions">
      <view class="confirm-card__btn" hover-class="cell-pressed" bindtap="onCancel">取消</view>
      <view class="confirm-card__btn confirm-card__btn--primary" hover-class="cell-pressed" bindtap="onConfirm">确认创建</view>
    </view>
  </view>
</c-glass>
```

```js
// components/confirm-card/index.js
Component({
  properties: {
    title: { type: String, value: '' },
    meta: { type: String, value: '' },
    badge: { type: String, value: '' },
  },
  methods: {
    onCancel() { this.triggerEvent('cancel'); },
    onConfirm() { this.triggerEvent('confirm'); },
  },
});
```

```css
/* components/confirm-card/index.wxss —— 复用 --cell-* 令牌，自动跟随主题 */
.confirm-card__body { padding: 6px 14px 12px; }
.confirm-card__actions { display: flex; gap: 10px; margin-top: 10px; }
.confirm-card__btn {
  flex: 1; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
  font-size: 13.5px; font-weight: 600;
  color: var(--cell-ink-0, #10151C);
  background: var(--cell-flat-sub, #eef2f7);
}
.confirm-card__btn--primary { color: var(--cell-on-primary, #fff); background: var(--cell-primary, #1F7AEC); }
```

要点：

- 业务组件放在你的项目里，不需要进 `miniprogram_dist`；`@import` 的令牌在 `app.wxss` 全局生效（CSS 变量会继承进业务组件），所以直接写 `var(--cell-*)` 就能跟随明暗主题。
- 别忘了在 `confirm-card/index.json` 的 `usingComponents` 里声明 `c-glass`、`c-cell`。
- 需要 `c-glass` 的根节点样式时用 `custom-class` 传入外部类。

---

## 自定义图标

### 1. 用 mask 图标（推荐，颜色跟随文字）

组件库内置图标都定义在 `scripts/tokens.mjs` 的 `ICONS` 中（24 网格、描边风格）：

```js
export const ICONS = {
  menu: { sw: 1.7, body: '<path d="M4 7h16M4 12h16M4 17h10"/>' },
  // …
  download: { sw: 1.7, body: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>' }, // 新增
};
```

执行 `npm run build` 后会生成 `.cell-ic--download` 类（`base.wxss`），在 WXML 里像这样用：

```xml
<view class="cell-ic cell-ic--download" style="width: 18px; height: 18px; color: var(--cell-brand);"></view>
```

**不改组件库源码**也可以在业务项目里定义自己的 mask 图标，复用 `.cell-ic` 基类：

```css
/* 业务页面 wxss（如果图标要进业务组件内部，就写在组件 wxss 里） */
.my-ic-upload {
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V5M7 10l5-5 5 5M5 20h14'/%3E%3C/svg%3E");
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 16V5M7 10l5-5 5 5M5 20h14'/%3E%3C/svg%3E");
}
```

```xml
<!-- app.wxss 已引入 base.wxss，页面里直接可用 -->
<view class="cell-ic my-ic-upload" style="width: 20px; height: 20px;"></view>
```

生成 data-uri 的小技巧：把 SVG 压缩成单行后用 `encodeURIComponent()` 编码，注意 `#` 必须编码为 `%23`。

### 2. 用图片图标（组件内置入口）

| 组件 | 属性 | 说明 |
|---|---|---|
| `c-dock` | `item.icon` / `item.iconActive` | 22×22，选中态可换图 |
| `c-hero-stat` | `metric.icon` | 15×15，覆盖内置语义图标 |
| `c-nav-bar` | `menuIcon` | 20×20，覆盖内置汉堡图标 |

### 3. 替换组件内置图标

内置图标的 mask 写在 `base.wxss` 的 `.cell-ic--menu` 等类里，并被各组件通过 `@import "../base.wxss"` 引入。要替换它们：

- **推荐**：改 `scripts/tokens.mjs` 的 `ICONS` 后重新 `npm run build`（这样示例、文档和组件保持一致）。
- 如果只用 `image` 入口即可覆盖（导航菜单用 `menuIcon`），无需改源码。

---

## 自定义主题

完整令牌表与覆盖示例见[设计令牌 · 自定义主题](./tokens.md#自定义主题)。最小示例：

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
  --cell-tone-blue: #0F7B6C;
  --cell-tri-blue: #0F7B6C;
  --cell-dock-active: #0F7B6C;
}
```

如果你维护自己的设计系统，也可以保留 `--cell-*` 原名，只把值映射到你的品牌令牌。

---

## 发布与在其它项目中复用

### 本地打包

```bash
npm pack
# 生成 njhtr-cell-0.1.0.tgz，可安装到任意小程序项目：
# npm i ./njhtr-cell-0.1.0.tgz
```

### 发布到 npm

1. 把 `package.json` 的 `name` 改成你拥有的包名（当前为 `@njhtr/cell`，作用域需要你登录的 npm 账号有权限）。
2. 确认 `files` 包含 `miniprogram_dist`（已配置），`miniprogram` 字段指向 `miniprogram_dist`（已配置）。
3. 发布：

```bash
npm login
npm publish --access public
```

4. 在小程序项目中安装后，在微信开发者工具里执行 **工具 → 构建 npm**，页面 JSON 引用 `"c-dock": "@njhtr/cell/c-dock/index"`。

### 直接通过 Git 使用

不想发 npm 也可以把仓库加为依赖或直接拷贝 `miniprogram_dist`。拷贝方式对基础库版本兼容性最好、也最容易改源码。

---

## 自检与贡献流程

仓库脚本（不需要安装任何 npm 依赖，只需要 Node 18+）：

```bash
npm run build:tokens   # 由 scripts/tokens.mjs 生成 tokens.wxss / base.wxss
npm run sync:demo      # 同步 miniprogram_dist → demo/cell
npm run build          # 以上两步合并
npm run check          # 自检：组件结构 / JSON / JS 语法 / WXML 配对 / WXSS 花括号与令牌引用 / 示例 usingComponents
node scripts/preview.mjs   # 刷新文档截图（需要本机有 Playwright 或 Chrome / Edge）
```

`npm run check` 会检查：

- 10 个组件目录都必须有 `index.{json,wxml,wxss,js}`；
- 所有 JSON 可解析、所有 JS 通过 `node --check`；
- 所有 WXML 标签配对；
- 所有 WXSS 花括号配对、`@import` 目标存在、`var(--cell-*)` 引用的令牌都已在 `tokens.wxss` 定义；
- `demo/app.json` 声明的页面文件存在、页面 `usingComponents` 路径可解析。

### 贡献步骤

1. Fork 仓库，从 `dev` 分支切出功能分支：`git checkout -b feat/c-xxx`。
2. 开发组件 / 修复问题，同步补 `docs/components/<name>.md`，并在 `demo/pages/lab` 加入展示。
3. 运行 `npm run build && npm run check`（改了样式再跑 `node scripts/preview.mjs` 更新截图）。
4. 在 `CHANGELOG.md` 的 `Unreleased` 下记录改动。
5. 提交 PR 到 `dev` 分支，标题遵循 `feat(c-xxx): …` / `fix(c-xxx): …`。

### 版本约定（SemVer）

- `patch`：样式微调、文档、示例修正，不改 API。
- `minor`：新增组件 / 新增属性或事件 / 新令牌（向后兼容）。
- `major`：删除或修改已有属性 / 事件 / 令牌名，或默认视觉发生大变化。
