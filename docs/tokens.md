# 设计令牌（Tokens）

所有颜色、尺寸、模糊、动效集中在 `miniprogram_dist/tokens.wxss`（由 [`scripts/tokens.mjs`](../scripts/tokens.mjs) 生成），前缀统一 `--cell-`。

每个组件里的 `var(--cell-xxx, 兜底值)` 都写了浅色兜底：不引入 `tokens.wxss` 也能渲染；引入后支持主题切换与全局覆盖。

## 目录

- [主题切换机制](#主题切换机制)
- [颜色令牌（浅色 / 深色）](#颜色令牌浅色--深色)
- [尺寸与圆角令牌](#尺寸与圆角令牌)
- [模糊、动效与字体](#模糊动效与字体)
- [设计语言说明](#设计语言说明)
- [自定义主题](#自定义主题)
- [改令牌源码](#改令牌源码)

---

## 主题切换机制

```css
page,
.cell-theme-light { /* 浅色 · Apple 中性灰 + 系统色 */ }

.cell-theme-dark { /* 深色 · Apple 深色（纯黑底 + 深灰卡片）：只覆盖颜色令牌，尺寸 / 动效保持共享 */ }
```

- `page` 给出默认浅色主题。
- 在页面任意祖先节点加 `class="cell-theme-dark"` 即可整体切换深色；令牌是 CSS 自定义属性，沿 DOM 树继承进组件。
- WebGL 组件（`c-tab-bar` / `c-slider` 的 WebGL 模式）的着色参数由组件属性控制（`theme` 等），不读 CSS 变量。

---

## 颜色令牌（浅色 / 深色）

### 文字与线条

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-ink-0` | `#1D1D1F` | `#F5F5F7` |
| `--cell-ink-1` | `#6E6E73` | `rgba(235, 235, 245, .72)` |
| `--cell-ink-2` | `#86868B` | `rgba(235, 235, 245, .52)` |
| `--cell-ink-3` | `#AEAEB2` | `rgba(235, 235, 245, .34)` |
| `--cell-line` | `rgba(60, 60, 67, .12)` | `rgba(255, 255, 255, .12)` |

### 品牌与语义色

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-brand` | `#0071E3` | `#0A84FF` |
| `--cell-brand-soft` | `rgba(0, 113, 227, .10)` | `rgba(10, 132, 255, .18)` |
| `--cell-brand-soft-line` | `rgba(0, 113, 227, .26)` | `rgba(10, 132, 255, .36)` |
| `--cell-primary` | `#0071E3` | `#0A84FF` |
| `--cell-primary-pressed` | `#0062C4` | `#0071E3` |
| `--cell-primary-shadow` | `rgba(0, 113, 227, .22)` | `rgba(0, 0, 0, .40)` |
| `--cell-on-primary` | `#ffffff` | `#ffffff` |
| `--cell-tone-blue` | `#0071E3` | `#0A84FF` |
| `--cell-tone-amber` | `#FF9500` | `#FF9F0A` |
| `--cell-tone-green` | `#34C759` | `#30D158` |
| `--cell-tone-blue-soft` | `rgba(0, 113, 227, .10)` | `rgba(10, 132, 255, .18)` |
| `--cell-tone-amber-soft` | `rgba(255, 149, 0, .14)` | `rgba(255, 159, 10, .18)` |
| `--cell-tone-green-soft` | `rgba(52, 199, 89, .14)` | `rgba(48, 209, 88, .18)` |
| `--cell-coral` | `#FF3B30` | `#FF453A` |
| `--cell-coral-soft` | `rgba(255, 59, 48, .12)` | `rgba(255, 69, 58, .20)` |
| `--cell-green` | `#34C759` | `#30D158` |
| `--cell-danger` | `#FF3B30` | `#FF453A` |
| `--cell-danger-soft` | `rgba(255, 59, 48, .12)` | `rgba(255, 69, 58, .20)` |
| `--cell-tri-blue` | `#0071E3` | `#0A84FF` |
| `--cell-tri-neutral` | `#AEAEB2` | `#8E8E93` |

### 玻璃与表面材质

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-bg-page` | `#F5F5F7` | `#000000` |
| `--cell-flat-card` | `#FFFFFF` | `#1C1C1E` |
| `--cell-flat-line` | `rgba(60, 60, 67, .10)` | `rgba(255, 255, 255, .10)` |
| `--cell-flat-sub` | `#F2F2F7` | `#2C2C2E` |
| `--cell-flat-active` | `#FFFFFF` | `#3A3A3C` |
| `--cell-solid-bg` | `#FFFFFF` | `#1C1C1E` |
| `--cell-solid-line` | `rgba(60, 60, 67, .12)` | `rgba(255, 255, 255, .12)` |
| `--cell-input-bg` | `rgba(255, 255, 255, .64)` | `rgba(255, 255, 255, .08)` |
| `--cell-input-border` | `rgba(60, 60, 67, .12)` | `rgba(255, 255, 255, .14)` |
| `--cell-switch-off` | `rgba(120, 120, 128, .16)` | `rgba(120, 120, 128, .32)` |
| `--cell-switch-on` | `#34C759` | `#30D158` |
| `--cell-seg-well` | `rgba(120, 120, 128, .12)` | `rgba(120, 120, 128, .24)` |
| `--cell-seg-lens-bg` | `#FFFFFF` | `rgba(255, 255, 255, .16)` |
| `--cell-seg-lens-border` | `rgba(0, 0, 0, .04)` | `rgba(255, 255, 255, .18)` |
| `--cell-seg-lens-shadow` | `0 1px 2px rgba(0, 0, 0, .10), 0 3px 8px rgba(0, 0, 0, .06), inset 0 1px 0 rgba(255, 255, 255, .6)` | `0 1px 2px rgba(0, 0, 0, .34), 0 4px 12px rgba(0, 0, 0, .26), inset 0 1px 0 rgba(255, 255, 255, .16)` |
| `--cell-seg-lens-shadow-held` | `0 2px 5px rgba(0, 0, 0, .14), 0 8px 18px rgba(0, 0, 0, .10), inset 0 1px 0 rgba(255, 255, 255, .7)` | `0 2px 6px rgba(0, 0, 0, .42), 0 10px 24px rgba(0, 0, 0, .34), inset 0 1px 0 rgba(255, 255, 255, .20)` |
| `--cell-slider-track` | `rgba(120, 120, 128, .16)` | `rgba(120, 120, 128, .32)` |
| `--cell-slider-rail-line` | `rgba(255, 255, 255, .50)` | `rgba(255, 255, 255, .18)` |
| `--cell-slider-fill-a` | `#339DFF` | `#3D9BFF` |
| `--cell-slider-fill-b` | `#0071E3` | `#0A84FF` |
| `--cell-slider-thumb-a` | `#ffffff` | `#FFFFFF` |
| `--cell-slider-thumb-b` | `#ffffff` | `#FFFFFF` |
| `--cell-slider-lens-a` | `rgba(255, 255, 255, .42)` | `rgba(255, 255, 255, .24)` |
| `--cell-slider-lens-b` | `rgba(255, 255, 255, .18)` | `rgba(255, 255, 255, .10)` |
| `--cell-btn-glass-a` | `rgba(255, 255, 255, .72)` | `rgba(255, 255, 255, .12)` |
| `--cell-btn-glass-b` | `rgba(255, 255, 255, .64)` | `rgba(255, 255, 255, .10)` |
| `--cell-btn-fill-a` | `#2E96FF` | `#2E96FF` |
| `--cell-btn-fill-b` | `#0071E3` | `#0A84FF` |
| `--cell-btn-danger-a` | `#FF6259` | `#FF6259` |
| `--cell-btn-danger-b` | `#FF3B30` | `#FF453A` |
| `--cell-glass-a` | `rgba(255, 255, 255, .66)` | `rgba(255, 255, 255, .08)` |
| `--cell-glass-b` | `rgba(255, 255, 255, .66)` | `rgba(255, 255, 255, .08)` |
| `--cell-glass-border` | `rgba(255, 255, 255, .72)` | `rgba(255, 255, 255, .14)` |
| `--cell-glass-highlight` | `rgba(255, 255, 255, .55)` | `rgba(255, 255, 255, .12)` |
| `--cell-glass-rim-bot` | `rgba(0, 0, 0, .04)` | `rgba(0, 0, 0, .16)` |
| `--cell-glass-shadow` | `0 12px 30px rgba(0, 0, 0, .08), 0 2px 6px rgba(0, 0, 0, .04)` | `0 12px 30px rgba(0, 0, 0, .44), 0 2px 8px rgba(0, 0, 0, .28)` |
| `--cell-glass-clear-a` | `rgba(255, 255, 255, .34)` | `rgba(255, 255, 255, .10)` |
| `--cell-glass-clear-b` | `rgba(255, 255, 255, .26)` | `rgba(255, 255, 255, .06)` |
| `--cell-glass-control-a` | `rgba(255, 255, 255, .72)` | `rgba(255, 255, 255, .10)` |
| `--cell-glass-control-b` | `rgba(255, 255, 255, .72)` | `rgba(255, 255, 255, .10)` |
| `--cell-mask` | `rgba(0, 0, 0, .28)` | `rgba(0, 0, 0, .56)` |
| `--cell-toast-bg` | `rgba(28, 28, 30, .78)` | `rgba(235, 235, 245, .78)` |
| `--cell-toast-fg` | `#ffffff` | `#1D1D1F` |
| `--cell-nav-bg` | `rgba(255, 255, 255, .76)` | `rgba(28, 28, 30, .74)` |
| `--cell-thumb` | `#ffffff` | `#F5F5F7` |
| `--cell-thumb-shadow` | `rgba(0, 0, 0, .18)` | `rgba(0, 0, 0, .48)` |
| `--cell-shadow-card` | `0 4px 16px rgba(0, 0, 0, .06)` | `0 4px 18px rgba(0, 0, 0, .40)` |
| `--cell-shadow-float` | `0 24px 60px rgba(0, 0, 0, .22), 0 4px 14px rgba(0, 0, 0, .08)` | `0 26px 70px rgba(0, 0, 0, .64), 0 4px 18px rgba(0, 0, 0, .40)` |

### 传统 CSS 玻璃令牌（兼容保留）

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-liquid-a` | `rgba(255, 255, 255, .72)` | `rgba(255, 255, 255, .12)` |
| `--cell-liquid-b` | `rgba(255, 255, 255, .28)` | `rgba(255, 255, 255, .06)` |
| `--cell-liquid-c` | `rgba(255, 255, 255, .46)` | `rgba(255, 255, 255, .09)` |
| `--cell-liquid-top` | `rgba(255, 255, 255, .98)` | `rgba(255, 255, 255, .32)` |
| `--cell-liquid-bot` | `rgba(0, 0, 0, .06)` | `rgba(0, 0, 0, .12)` |
| `--cell-liquid-edge` | `rgba(255, 255, 255, .72)` | `rgba(255, 255, 255, .24)` |
| `--cell-liquid-hair` | `rgba(0, 0, 0, .05)` | `rgba(255, 255, 255, .08)` |
| `--cell-liquid-shadow` | `rgba(0, 0, 0, .14)` | `rgba(0, 0, 0, .42)` |
| `--cell-frost-a` | `rgba(255, 255, 255, .64)` | `rgba(255, 255, 255, .08)` |
| `--cell-frost-b` | `rgba(255, 255, 255, .58)` | `rgba(255, 255, 255, .06)` |
| `--cell-frost-top` | `rgba(255, 255, 255, .56)` | `rgba(255, 255, 255, .12)` |
| `--cell-frost-shadow` | `rgba(0, 0, 0, .10)` | `rgba(0, 0, 0, .36)` |

### 其它

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-badge-ring` | `#ffffff` | `#1C1C1E` |
| `--cell-bubble-shadow` | `rgba(0, 113, 227, .22)` | `rgba(0, 0, 0, .36)` |

---

## 尺寸与圆角令牌

| 令牌 | 值 |
|---|---|
| `--cell-radius-sm` | `8px` |
| `--cell-radius-md` | `12px` |
| `--cell-radius-lg` | `16px` |
| `--cell-radius-xl` | `24px` |
| `--cell-radius-pill` | `999px` |
| `--cell-squircle` | `1.35` |
| `--cell-card-radius` | `20px` |
| `--cell-sheet-radius` | `24px` |
| `--cell-sheet-pad-x` | `16px` |
| `--cell-nav-h` | `44px` |
| `--cell-btn-h` | `44px` |
| `--cell-btn-h-sm` | `36px` |
| `--cell-btn-h-lg` | `52px` |
| `--cell-input-h` | `46px` |
| `--cell-switch-w` | `56px` |
| `--cell-switch-h` | `32px` |
| `--cell-switch-w-sm` | `44px` |
| `--cell-switch-h-sm` | `26px` |
| `--cell-slider-h` | `44px` |
| `--cell-slider-thumb` | `26px` |
| `--cell-dialog-radius` | `26px` |
| `--cell-popup-radius` | `26px` |
| `--cell-tabbar-h` | `116rpx` |

---

## 模糊、动效与字体

| 令牌 | 值 |
|---|---|
| `--cell-blur-liquid` | `0px` |
| `--cell-blur-frost` | `26px` |
| `--cell-blur-nav` | `20px` |
| `--cell-saturate` | `160%` |
| `--cell-saturate-frost` | `130%` |
| `--cell-ease-spring` | `cubic-bezier(.34, 1.56, .64, 1)` |
| `--cell-ease-out` | `cubic-bezier(.22, .61, .36, 1)` |
| `--cell-dur` | `.26s` |
| `--cell-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif` |

---

## 设计语言说明

- **Apple 视觉语言**：浅色以 `#F5F5F7` 中性灰为画布、`#FFFFFF` 卡片 + 发丝线、`#1D1D1F` 近黑文字；深色以 `#000000` 纯黑为画布、`#1C1C1E` 卡片；强调色采用 Apple 系统蓝 `#0071E3`（深色 `#0A84FF`）、系统绿 `#34C759` / `#30D158`、系统橙 `#FF9500` / `#FF9F0A`、系统红 `#FF3B30` / `#FF453A`，阴影统一为中性黑而非蓝调。
- **默认材质是玻璃**：`c-card`（regular）、`c-cell-group`、`c-button`（default / ghost）、`c-input`、`c-nav-bar`、`c-dialog` / `c-popup` / `c-action-sheet` / `c-toast` / `c-tabs pill` 都使用同一组玻璃令牌（`--cell-glass-*` 与 `--cell-btn-glass-*`、`--cell-glass-control-*`），叠在一起时是同一块玻璃的厚度。
- **clear 玻璃**只用一档更透明的 `--cell-glass-clear-*`，适合压在照片 / 视频上（白色文字）。
- **按钮按 iOS 26 规范**：全部为胶囊，高度 52 / 44 / 36；`primary` 使用 `--cell-btn-fill-a/b` 渐变 + 顶部内高光。
- **滑块**：中性半透明轨道 `--cell-slider-track`、实心填充 `--cell-slider-fill-b`（`--cell-slider-fill-a` 预留给自定义渐变）、纯白圆钮 `--cell-slider-thumb-a`、按住时的玻璃透镜 `--cell-slider-lens-a/b`。
- **开关**：开启色用 iOS 绿 `--cell-switch-on`，可被 `active-color` 覆盖。
- **字号层级**：正文 15–17px（iOS body / headline），辅助 12–13px。

---

## 自定义主题

### 1. 换品牌色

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
  --cell-btn-fill-a: #3FB3A3;
  --cell-btn-fill-b: #0F7B6C;
  --cell-slider-fill-a: #3FB3A3;
  --cell-slider-fill-b: #0F7B6C;
}

.cell-theme-dark {
  --cell-brand: #6FE0CC;
  --cell-brand-soft: rgba(111, 224, 204, .18);
  --cell-brand-soft-line: rgba(111, 224, 204, .35);
  --cell-primary: #1F9E8C;
  --cell-tone-blue: #6FE0CC;
}
```

> WebGL 组件的着色在着色器里（`glass/dock-engine.js` 的 `THEMES`；`c-slider` 的 WebGL 模式可用 `active-color` 传十六进制色，不传时使用 iOS 蓝 `#007AFF` / 深色 `#0A84FF`）。

### 2. 调玻璃厚度

```css
page,
.cell-theme-light {
  /* 让 regular 卡片更通透 / 更乳白 */
  --cell-glass-a: rgba(255, 255, 255, .50);
  --cell-glass-b: rgba(255, 255, 255, .24);
  --cell-glass-border: rgba(255, 255, 255, .60);
}
```

### 3. 改圆角 / 密度

```css
page {
  --cell-card-radius: 20px;
  --cell-sheet-radius: 20px;
  --cell-btn-h: 40px;
  --cell-btn-h-lg: 48px;
  --cell-btn-h-sm: 32px;
}
```

### 4. 关闭 CSS 模糊（低端机）

```css
page {
  --cell-blur-frost: 0px;
  --cell-blur-nav: 0px;
}
```

WebGL 组件用属性降级：`c-tab-bar` / `c-slider` 传 `fallback` 或不传 `src`；`c-liquid-glass` 不传 `src`。

---

## 改令牌源码

`tokens.wxss` 与 `base.wxss` 都是**生成产物**，不要直接手改：

1. 修改 [`scripts/tokens.mjs`](../scripts/tokens.mjs)（颜色在 `LIGHT` / `DARK`，尺寸与动效在 `SHARED`，图标在 `ICONS`）。
2. 执行：

```bash
npm run build      # = build:tokens + sync:demo
npm run check      # 自检
node scripts/preview.mjs   # 可选：刷新文档截图
```
