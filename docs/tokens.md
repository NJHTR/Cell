# 设计令牌（Tokens）

所有颜色、尺寸、模糊、动效集中在 `miniprogram_dist/tokens.wxss`（由 [`scripts/tokens.mjs`](../scripts/tokens.mjs) 生成），前缀统一 `--cell-`。

每个组件里的 `var(--cell-xxx, 兜底值)` 都写了浅色兜底：不引入 `tokens.wxss` 也能渲染；引入后支持主题切换与全局覆盖。

## 目录

- [主题切换机制](#主题切换机制)
- [颜色令牌（浅色 / 深色）](#颜色令牌浅色--深色)
- [尺寸与圆角令牌](#尺寸与圆角令牌)
- [模糊与动效令牌](#模糊与动效令牌)
- [自定义主题](#自定义主题)
- [改令牌源码](#改令牌源码)

---

## 主题切换机制

```css
page,
.cell-theme-light { /* 浅色 · 蓝图日光 */ }

.cell-theme-dark { /* 深色 · 暮色工地：只覆盖颜色令牌，尺寸 / 动效保持共享 */ }
```

- `page` 给出默认浅色主题。
- 在页面任意祖先节点加 `class="cell-theme-dark"` 即可整体切换深色；令牌是 CSS 自定义属性，沿 DOM 树继承进组件。
- 供扩展 / 主题使用的令牌包括 `--cell-primary-pressed`、`--cell-tone-*-soft`、`--cell-solid-*`、`--cell-ease-*` 等。

---

## 颜色令牌（浅色 / 深色）

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-ink-0` | `#10151C` | `#F3F8FF` | 主文字 |
| `--cell-ink-1` | `#667689` | `rgba(214, 232, 255, .68)` | 次要文字 |
| `--cell-ink-2` | `#93a1b2` | `rgba(190, 212, 240, .46)` | 辅助 / 占位 / 图标 |
| `--cell-ink-3` | `#b4bfcd` | `rgba(190, 212, 240, .32)` | 未选中描边（复选框 / 单选框 / 加载圈） |
| `--cell-line` | `rgba(16, 21, 28, .08)` | `rgba(165, 205, 255, .14)` | 分隔线 / 细边 |
| `--cell-brand` | `#1F7AEC` | `#8FC6FF` | 品牌强调色（文字 / 图标 / 选中态） |
| `--cell-brand-soft` | `rgba(31, 122, 236, .12)` | `rgba(74, 163, 255, .18)` | 品牌浅底 |
| `--cell-brand-soft-line` | `rgba(31, 122, 236, .28)` | `rgba(93, 174, 255, .35)` | 品牌浅底线 |
| `--cell-primary` | `#1F7AEC` | `#2B86F0` | 实心主操作底色（主按钮 / 开关开启 / 滑块 / 勾选） |
| `--cell-primary-pressed` | `#1866C9` | `#1F7AEC` | 主色按压态（供扩展组件使用） |
| `--cell-primary-shadow` | `rgba(31, 122, 236, .22)` | `rgba(0, 6, 18, .35)` | 主按钮投影 |
| `--cell-on-primary` | `#ffffff` | `#ffffff` | 主色上的文字 / 图标 |
| `--cell-tone-blue` | `#1F7AEC` | `#5DAEFF` | 语义蓝 |
| `--cell-tone-amber` | `#D98600` | `#FFB454` | 语义琥珀 |
| `--cell-tone-green` | `#1E9E72` | `#5AD3A4` | 语义绿 |
| `--cell-tone-blue-soft` | `rgba(31, 122, 236, .12)` | `rgba(93, 174, 255, .18)` | 语义蓝浅底 |
| `--cell-tone-amber-soft` | `rgba(217, 134, 0, .14)` | `rgba(255, 180, 84, .18)` | 语义琥珀浅底 |
| `--cell-tone-green-soft` | `rgba(30, 158, 114, .14)` | `rgba(90, 211, 164, .18)` | 语义绿浅底 |
| `--cell-coral` | `#FF6B5E` | `#FF6B5E` | 珊瑚红（紧急三角 / 当前周期） |
| `--cell-coral-soft` | `rgba(255, 107, 94, .14)` | `rgba(255, 107, 94, .20)` | 珊瑚浅底 |
| `--cell-green` | `#1E9E72` | `#5AD3A4` | 绿色三角 |
| `--cell-danger` | `#FF4D4F` | `#FF5C5E` | 危险 / 错误 / 红点 |
| `--cell-danger-soft` | `rgba(255, 77, 79, .12)` | `rgba(255, 77, 79, .20)` | 危险浅底 |
| `--cell-tri-blue` | `#2F80ED` | `#4EA8F5` | 默认三角（蓝朝上） |
| `--cell-tri-neutral` | `#a9b7c8` | `#a9b7c8` | 等待三角（灰蓝朝下） |
| `--cell-bg-page` | `#EEF5FE` | `#0B1E3E` | 页面背景 |
| `--cell-flat-card` | `#ffffff` | `rgba(13, 30, 56, .80)` | 卡片 / 输入条 / 气泡 / 弹层底色 |
| `--cell-flat-line` | `rgba(16, 21, 28, .06)` | `rgba(190, 215, 250, .12)` | 卡片 1px 细线 |
| `--cell-flat-sub` | `#eef2f7` | `rgba(255, 255, 255, .08)` | 浅灰填充（次要按钮 / 分段底槽 / 标签 info） |
| `--cell-flat-active` | `#ffffff` | `rgba(255, 255, 255, .16)` | 分段 / 标签页滑块 / CSS Dock 选中项 |
| `--cell-solid-bg` | `#ffffff` | `#173252` | 降级实心底色 |
| `--cell-solid-line` | `rgba(16, 40, 80, .07)` | `rgba(176, 212, 255, .16)` | 降级实心描边 |
| `--cell-input-bg` | `#f1f4f8` | `rgba(255, 255, 255, .08)` | 输入框填充底 |
| `--cell-switch-off` | `rgba(16, 21, 28, .14)` | `rgba(255, 255, 255, .20)` | 开关关闭轨道 |
| `--cell-slider-track` | `rgba(16, 21, 28, .10)` | `rgba(255, 255, 255, .16)` | 滑块 / 进度条轨道 |
| `--cell-mask` | `rgba(8, 16, 32, .45)` | `rgba(0, 0, 0, .58)` | 弹窗 / 弹出层遮罩 |
| `--cell-toast-bg` | `rgba(16, 21, 28, .88)` | `rgba(243, 248, 255, .92)` | Toast 底 |
| `--cell-toast-fg` | `#ffffff` | `#10151C` | Toast 文字 / 图标 |
| `--cell-nav-bg` | `rgba(249, 252, 255, .92)` | `rgba(11, 30, 62, .88)` | 导航栏底 |
| `--cell-thumb` | `#ffffff` | `#F3F8FF` | 开关 / 滑块圆点 |
| `--cell-thumb-shadow` | `rgba(16, 40, 80, .22)` | `rgba(0, 6, 18, .45)` | 圆点投影 |
| `--cell-shadow-card` | `0 8px 24px rgba(20, 40, 80, .08)` | `0 10px 28px rgba(0, 6, 18, .35)` | 卡片阴影 |
| `--cell-shadow-float` | `0 14px 40px rgba(20, 40, 80, .18)` | `0 16px 44px rgba(0, 6, 18, .50)` | 弹层 / 弹窗阴影 |
| `--cell-liquid-a` | `rgba(255, 255, 255, .52)` | `rgba(132, 176, 228, .28)` | CSS 液态玻璃渐变起点 |
| `--cell-liquid-b` | `rgba(255, 255, 255, .16)` | `rgba(48, 88, 140, .26)` | CSS 液态玻璃渐变中段 |
| `--cell-liquid-c` | `rgba(255, 255, 255, .30)` | `rgba(16, 38, 70, .34)` | CSS 液态玻璃渐变终点 |
| `--cell-liquid-top` | `rgba(255, 255, 255, .98)` | `rgba(255, 255, 255, .34)` | 顶部内高光 |
| `--cell-liquid-bot` | `rgba(12, 40, 80, .08)` | `rgba(110, 160, 220, .10)` | 底部内暗线 |
| `--cell-liquid-edge` | `rgba(255, 255, 255, .55)` | `rgba(186, 220, 255, .26)` | 内描边 |
| `--cell-liquid-hair` | `rgba(16, 40, 80, .05)` | `rgba(176, 212, 255, .08)` | 内细线 |
| `--cell-liquid-shadow` | `rgba(20, 40, 80, .18)` | `rgba(0, 6, 18, .42)` | 外投影 |
| `--cell-frost-a` | `rgba(255, 255, 255, .58)` | `rgba(94, 136, 190, .24)` | CSS 磨砂渐变上端 |
| `--cell-frost-b` | `rgba(255, 255, 255, .34)` | `rgba(24, 50, 88, .32)` | CSS 磨砂渐变下端 |
| `--cell-frost-top` | `rgba(255, 255, 255, .85)` | `rgba(255, 255, 255, .22)` | 磨砂顶部高光 |
| `--cell-frost-shadow` | `rgba(20, 40, 80, .12)` | `rgba(0, 6, 18, .36)` | 磨砂投影 |
| `--cell-badge-ring` | `#ffffff` | `#0e2342` | 徽标 / 角标外环 |
| `--cell-bubble-shadow` | `rgba(31, 122, 236, .22)` | `rgba(0, 6, 18, .35)` | 气泡投影 |

> 说明：`c-card glass="liquid|frost"` 与 `c-tab-bar` 的 CSS 降级版使用上述 `--cell-liquid-*` / `--cell-frost-*` 令牌；WebGL 真折射组件的着色参数不是令牌，而是组件属性（见 [液态玻璃](./glass.md)）。

---

## 尺寸与圆角令牌

| 令牌 | 值 | 所属 |
|---|---|---|
| `--cell-radius-sm` | `8px` | 小圆角（标签小尺寸 / 按钮小尺寸） |
| `--cell-radius-md` | `12px` | 按钮 / 输入框 / 弹窗按钮 |
| `--cell-radius-lg` | `16px` | 大按钮 / 大输入框 / 弹层列表 |
| `--cell-radius-xl` | `24px` | 大面板 |
| `--cell-radius-pill` | `999px` | 胶囊（供扩展使用） |
| `--cell-squircle` | `1.35` | 连续曲率圆角参数（供扩展使用） |
| `--cell-card-radius` | `16px` | 卡片圆角 |
| `--cell-sheet-radius` | `20px` | 单元格组圆角 |
| `--cell-sheet-pad-x` | `16px` | 单元格组左右内边距 |
| `--cell-nav-h` | `44px` | 导航行高度 |
| `--cell-btn-h` / `-sm` / `-lg` | `44px` / `34px` / `50px` | 按钮高度 |
| `--cell-input-h` | `44px` | 输入框高度 |
| `--cell-switch-w` / `-h` | `48px` / `28px` | 开关默认尺寸 |
| `--cell-switch-w-sm` / `-h-sm` | `40px` / `24px` | 开关小尺寸 |
| `--cell-slider-h` | `36px` | 滑块触摸区高度 |
| `--cell-slider-thumb` | `20px` | 滑块圆点直径 |
| `--cell-dialog-radius` | `24px` | 弹窗圆角 |
| `--cell-popup-radius` | `24px` | 弹出层圆角 |
| `--cell-tabbar-h` | `116rpx` | 标签栏高度（扩展备用） |

---

## 模糊与动效令牌

| 令牌 | 值 | 说明 |
|---|---|---|
| `--cell-blur-liquid` | `0px` | CSS 液态玻璃背景模糊 |
| `--cell-blur-frost` | `26px` | CSS 磨砂玻璃背景模糊 |
| `--cell-blur-nav` | `20px` | 导航栏背景模糊 |
| `--cell-saturate` | `160%` | CSS 液态玻璃饱和度 |
| `--cell-saturate-frost` | `130%` | 磨砂 / 导航栏饱和度 |
| `--cell-ease-spring` | `cubic-bezier(.34, 1.56, .64, 1)` | 弹性曲线（供扩展使用） |
| `--cell-ease-out` | `cubic-bezier(.22, .61, .36, 1)` | 缓出曲线（供扩展使用） |
| `--cell-dur` | `.26s` | 常规过渡时长（供扩展使用） |
| `--cell-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif` | 跨平台字体栈 |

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
}

.cell-theme-dark {
  --cell-brand: #6FE0CC;
  --cell-brand-soft: rgba(111, 224, 204, .18);
  --cell-brand-soft-line: rgba(111, 224, 204, .35);
  --cell-primary: #1F9E8C;
  --cell-tone-blue: #6FE0CC;
}
```

> WebGL 组件的着色在着色器里（`glass/dock-engine.js` 的 `THEMES`），不受 CSS 令牌影响；如需换色请改 `THEMES` 常量或见[扩展指南 · 扩展 WebGL 玻璃](./extending.md#扩展-webgl-玻璃)。

### 2. 改圆角 / 密度

```css
page {
  --cell-card-radius: 12px;
  --cell-radius-md: 10px;
  --cell-btn-h: 40px;
}
```

### 3. 关闭 CSS 模糊（低端机）

```css
page {
  --cell-blur-frost: 0px;
  --cell-blur-nav: 0px;
}
```

WebGL 组件的降级用属性控制：`c-tab-bar` 传 `fallback` 或干脆不传 `src`；`c-liquid-glass` 不传 `src`。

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
