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
.cell-theme-light { /* 浅色 · 蓝图日光 */ }

.cell-theme-dark { /* 深色 · 暮色：只覆盖颜色令牌，尺寸 / 动效保持共享 */ }
```

- `page` 给出默认浅色主题。
- 在页面任意祖先节点加 `class="cell-theme-dark"` 即可整体切换深色；令牌是 CSS 自定义属性，沿 DOM 树继承进组件。
- WebGL 组件（`c-tab-bar` / `c-slider` 的 WebGL 模式）的着色参数由组件属性控制（`theme` 等），不读 CSS 变量。

---

## 颜色令牌（浅色 / 深色）

### 文字与线条

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-ink-0` | `#10151C` | `#F3F8FF` |
| `--cell-ink-1` | `#667689` | `rgba(214, 232, 255, .68)` |
| `--cell-ink-2` | `#93a1b2` | `rgba(190, 212, 240, .46)` |
| `--cell-ink-3` | `#b4bfcd` | `rgba(190, 212, 240, .32)` |
| `--cell-line` | `rgba(16, 21, 28, .08)` | `rgba(165, 205, 255, .14)` |

### 品牌与语义色

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-brand` | `#1F7AEC` | `#8FC6FF` |
| `--cell-brand-soft` | `rgba(31, 122, 236, .12)` | `rgba(74, 163, 255, .18)` |
| `--cell-brand-soft-line` | `rgba(31, 122, 236, .28)` | `rgba(93, 174, 255, .35)` |
| `--cell-primary` | `#1F7AEC` | `#2B86F0` |
| `--cell-primary-pressed` | `#1866C9` | `#1F7AEC` |
| `--cell-primary-shadow` | `rgba(31, 122, 236, .22)` | `rgba(0, 6, 18, .35)` |
| `--cell-on-primary` | `#ffffff` | `#ffffff` |
| `--cell-tone-blue` | `#1F7AEC` | `#5DAEFF` |
| `--cell-tone-amber` | `#D98600` | `#FFB454` |
| `--cell-tone-green` | `#1E9E72` | `#5AD3A4` |
| `--cell-tone-blue-soft` | `rgba(31, 122, 236, .12)` | `rgba(93, 174, 255, .18)` |
| `--cell-tone-amber-soft` | `rgba(217, 134, 0, .14)` | `rgba(255, 180, 84, .18)` |
| `--cell-tone-green-soft` | `rgba(30, 158, 114, .14)` | `rgba(90, 211, 164, .18)` |
| `--cell-coral` | `#FF6B5E` | `#FF6B5E` |
| `--cell-coral-soft` | `rgba(255, 107, 94, .14)` | `rgba(255, 107, 94, .20)` |
| `--cell-green` | `#1E9E72` | `#5AD3A4` |
| `--cell-danger` | `#FF4D4F` | `#FF5C5E` |
| `--cell-danger-soft` | `rgba(255, 77, 79, .12)` | `rgba(255, 77, 79, .20)` |
| `--cell-tri-blue` | `#2F80ED` | `#4EA8F5` |
| `--cell-tri-neutral` | `#a9b7c8` | `#a9b7c8` |

### 玻璃与表面材质

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-bg-page` | `#EEF5FE` | `#0B1E3E` |
| `--cell-flat-card` | `#ffffff` | `rgba(13, 30, 56, .80)` |
| `--cell-flat-line` | `rgba(16, 21, 28, .06)` | `rgba(190, 215, 250, .12)` |
| `--cell-flat-sub` | `#eef2f7` | `rgba(255, 255, 255, .08)` |
| `--cell-flat-active` | `#ffffff` | `rgba(255, 255, 255, .16)` |
| `--cell-solid-bg` | `#ffffff` | `#173252` |
| `--cell-solid-line` | `rgba(16, 40, 80, .07)` | `rgba(176, 212, 255, .16)` |
| `--cell-input-bg` | `rgba(255, 255, 255, .58)` | `rgba(255, 255, 255, .10)` |
| `--cell-input-border` | `rgba(255, 255, 255, .72)` | `rgba(255, 255, 255, .16)` |
| `--cell-switch-off` | `rgba(120, 120, 128, .20)` | `rgba(255, 255, 255, .20)` |
| `--cell-switch-on` | `#34C759` | `#30D158` |
| `--cell-seg-well` | `rgba(0, 0, 0, .06)` | `rgba(0, 0, 0, .22)` |
| `--cell-seg-lens-bg` | `#ffffff` | `rgba(255, 255, 255, .20)` |
| `--cell-seg-lens-border` | `rgba(0, 0, 0, .05)` | `rgba(255, 255, 255, .22)` |
| `--cell-seg-lens-shadow` | `0 1px 2px rgba(0, 0, 0, .14), 0 4px 10px rgba(0, 0, 0, .10), inset 0 1px 0 rgba(255, 255, 255, .9)` | `0 1px 2px rgba(0, 0, 0, .32), 0 4px 12px rgba(0, 0, 0, .28)` |
| `--cell-seg-lens-shadow-held` | `0 2px 5px rgba(0, 0, 0, .18), 0 10px 22px rgba(0, 0, 0, .16), inset 0 1px 0 rgba(255, 255, 255, .95)` | `0 2px 6px rgba(0, 0, 0, .4), 0 10px 24px rgba(0, 0, 0, .36)` |
| `--cell-slider-track` | `rgba(120, 120, 128, .20)` | `rgba(255, 255, 255, .20)` |
| `--cell-slider-rail-line` | `rgba(255, 255, 255, .40)` | `rgba(255, 255, 255, .28)` |
| `--cell-slider-fill-a` | `#2E9BFF` | `#3FA0FF` |
| `--cell-slider-fill-b` | `#007AFF` | `#0A84FF` |
| `--cell-slider-thumb-a` | `#ffffff` | `#FFFFFF` |
| `--cell-slider-thumb-b` | `#ffffff` | `#FFFFFF` |
| `--cell-slider-lens-a` | `rgba(255, 255, 255, .36)` | `rgba(255, 255, 255, .24)` |
| `--cell-slider-lens-b` | `rgba(255, 255, 255, .16)` | `rgba(255, 255, 255, .10)` |
| `--cell-btn-glass-a` | `rgba(255, 255, 255, .72)` | `rgba(74, 110, 166, .58)` |
| `--cell-btn-glass-b` | `rgba(255, 255, 255, .44)` | `rgba(34, 62, 106, .46)` |
| `--cell-btn-fill-a` | `#4BA3FF` | `#3B9BFF` |
| `--cell-btn-fill-b` | `#0F7BEF` | `#1F7AEC` |
| `--cell-btn-danger-a` | `#FF6B62` | `#FF6B62` |
| `--cell-btn-danger-b` | `#EF3B36` | `#E2352F` |
| `--cell-glass-a` | `rgba(255, 255, 255, .62)` | `rgba(56, 86, 136, .52)` |
| `--cell-glass-b` | `rgba(255, 255, 255, .36)` | `rgba(20, 40, 76, .38)` |
| `--cell-glass-border` | `rgba(255, 255, 255, .74)` | `rgba(190, 220, 255, .26)` |
| `--cell-glass-highlight` | `rgba(255, 255, 255, .95)` | `rgba(255, 255, 255, .32)` |
| `--cell-glass-rim-bot` | `rgba(16, 40, 80, .10)` | `rgba(0, 6, 18, .30)` |
| `--cell-glass-shadow` | `0 12px 32px rgba(31, 56, 102, .14), 0 2px 6px rgba(31, 56, 102, .06)` | `0 14px 36px rgba(0, 4, 14, .48), 0 2px 8px rgba(0, 4, 14, .3)` |
| `--cell-glass-clear-a` | `rgba(255, 255, 255, .26)` | `rgba(70, 110, 170, .28)` |
| `--cell-glass-clear-b` | `rgba(255, 255, 255, .08)` | `rgba(24, 48, 88, .14)` |
| `--cell-glass-control-a` | `rgba(255, 255, 255, .74)` | `rgba(62, 96, 150, .62)` |
| `--cell-glass-control-b` | `rgba(255, 255, 255, .50)` | `rgba(28, 52, 92, .50)` |
| `--cell-mask` | `rgba(10, 16, 28, .32)` | `rgba(0, 0, 0, .52)` |
| `--cell-toast-bg` | `rgba(28, 34, 46, .62)` | `rgba(238, 245, 255, .72)` |
| `--cell-toast-fg` | `#ffffff` | `#10151C` |
| `--cell-nav-bg` | `rgba(247, 250, 255, .64)` | `rgba(10, 24, 48, .62)` |
| `--cell-thumb` | `#ffffff` | `#F3F8FF` |
| `--cell-thumb-shadow` | `rgba(16, 40, 80, .22)` | `rgba(0, 6, 18, .45)` |
| `--cell-shadow-card` | `0 8px 24px rgba(20, 40, 80, .08)` | `0 10px 28px rgba(0, 6, 18, .35)` |
| `--cell-shadow-float` | `0 24px 64px rgba(15, 30, 60, .28), 0 4px 16px rgba(15, 30, 60, .12)` | `0 26px 70px rgba(0, 4, 14, .60), 0 4px 18px rgba(0, 4, 14, .35)` |

### 传统 CSS 玻璃令牌（兼容保留）

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-liquid-a` | `rgba(255, 255, 255, .52)` | `rgba(132, 176, 228, .28)` |
| `--cell-liquid-b` | `rgba(255, 255, 255, .16)` | `rgba(48, 88, 140, .26)` |
| `--cell-liquid-c` | `rgba(255, 255, 255, .30)` | `rgba(16, 38, 70, .34)` |
| `--cell-liquid-top` | `rgba(255, 255, 255, .98)` | `rgba(255, 255, 255, .34)` |
| `--cell-liquid-bot` | `rgba(12, 40, 80, .08)` | `rgba(110, 160, 220, .10)` |
| `--cell-liquid-edge` | `rgba(255, 255, 255, .55)` | `rgba(186, 220, 255, .26)` |
| `--cell-liquid-hair` | `rgba(16, 40, 80, .05)` | `rgba(176, 212, 255, .08)` |
| `--cell-liquid-shadow` | `rgba(20, 40, 80, .18)` | `rgba(0, 6, 18, .42)` |
| `--cell-frost-a` | `rgba(255, 255, 255, .58)` | `rgba(94, 136, 190, .24)` |
| `--cell-frost-b` | `rgba(255, 255, 255, .34)` | `rgba(24, 50, 88, .32)` |
| `--cell-frost-top` | `rgba(255, 255, 255, .85)` | `rgba(255, 255, 255, .22)` |
| `--cell-frost-shadow` | `rgba(20, 40, 80, .12)` | `rgba(0, 6, 18, .36)` |

### 其它

| 令牌 | 浅色 | 深色 |
|---|---|---|
| `--cell-badge-ring` | `#ffffff` | `#0e2342` |
| `--cell-bubble-shadow` | `rgba(31, 122, 236, .22)` | `rgba(0, 6, 18, .35)` |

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
| `--cell-card-radius` | `24px` |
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
| `--cell-dialog-radius` | `28px` |
| `--cell-popup-radius` | `28px` |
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
