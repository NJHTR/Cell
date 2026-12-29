# 设计令牌（Tokens）

所有颜色、尺寸、模糊、动效都集中在 `miniprogram_dist/tokens.wxss`（由 [`scripts/tokens.mjs`](../scripts/tokens.mjs) 生成），前缀统一为 `--cell-`。

每个组件里的 `var(--cell-xxx, 兜底值)` 都写了浅色兜底值：即使不引入 `tokens.wxss` 也能正常渲染；引入后才能使用主题切换与全局覆盖。

## 目录

- [主题切换机制](#主题切换机制)
- [颜色令牌（浅色 / 深色）](#颜色令牌浅色--深色)
- [尺寸令牌](#尺寸令牌)
- [模糊与渲染令牌](#模糊与渲染令牌)
- [动效与字体](#动效与字体)
- [自定义主题](#自定义主题)
- [改令牌源码](#改令牌源码)

---

## 主题切换机制

```css
page,
.cell-theme-light {
  /* 浅色 · 蓝图日光 */
}

.cell-theme-dark {
  /* 深色 · 暮色工地；覆盖浅色里的同名颜色令牌，尺寸 / 动效令牌保持不变 */
}
```

- `page` 选择器给出默认浅色主题。
- 在页面任意祖先节点加 `class="cell-theme-dark"` 即可整体切换深色。
- 令牌是 CSS 自定义属性，沿 DOM 树继承进组件内部，组件无需感知主题。

---

## 颜色令牌（浅色 / 深色）

### 文字与线条

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-ink-0` | `#10151C` | `#F3F8FF` | 主文字（标题、大数字、右侧默认文字） |
| `--cell-ink-1` | `#667689` | `rgba(214, 232, 255, .68)` | 次要文字（说明、未选中 Dock、灰色状态） |
| `--cell-ink-2` | `#93a1b2` | `rgba(190, 212, 240, .46)` | 辅助文字（meta、占位符、图标） |
| `--cell-line` | `rgba(16, 21, 28, .08)` | `rgba(165, 205, 255, .14)` | 行间分隔线 |

### 品牌与语义色

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-brand` | `#1F7AEC` | `#8FC6FF` | 品牌强调色（选中 Dock 图标文字、右侧蓝字、圆形箭头、指标蓝色） |
| `--cell-brand-soft` | `rgba(31, 122, 236, .12)` | `rgba(74, 163, 255, .18)` | 品牌浅底（指标箭头底、头像底） |
| `--cell-brand-soft-line` | `rgba(31, 122, 236, .28)` | `rgba(93, 174, 255, .35)` | 品牌浅底线（指标箭头描边） |
| `--cell-primary` | `#1F7AEC` | `#1F7AEC` | 实心主操作底色（发送按钮、用户气泡） |
| `--cell-primary-shadow` | `rgba(31, 122, 236, .22)` | `rgba(0, 6, 18, .35)` | 主操作投影（供扩展组件使用） |
| `--cell-on-primary` | `#ffffff` | `#ffffff` | 主操作上的文字/图标色 |
| `--cell-tone-blue` | `#1F7AEC` | `#5DAEFF` | 指标 / 状态蓝（待验收） |
| `--cell-tone-amber` | `#D98600` | `#FFB454` | 指标 / 状态琥珀（待整改、临近、整改中） |
| `--cell-tone-green` | `#1E9E72` | `#5AD3A4` | 指标 / 状态绿（已完成、已同步） |
| `--cell-coral` | `#FF6B5E` | `#FF6B5E` | 珊瑚红（紧急三角、当前周期） |
| `--cell-green` | `#1E9E72` | `#5AD3A4` | 绿色三角（完成 / 已归档） |
| `--cell-danger` | `#FF4D4F` | `#FF4D4F` | 红点角标底色 |
| `--cell-tri-blue` | `#2F80ED` | `#4EA8F5` | 默认三角（朝上·蓝） |
| `--cell-tri-neutral` | `#a9b7c8` | `#a9b7c8` | 朝下三角（等待·灰蓝） |

### 扁平表面（`c-sheet`、`c-cell`、`c-search-bar`、`c-composer`、`c-segmented`、`c-bubble`）

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-flat-card` | `#ffffff` | `rgba(13, 30, 56, .80)` | 扁平卡片 / 输入框 / 气泡底色 |
| `--cell-flat-line` | `rgba(16, 21, 28, .06)` | `rgba(190, 215, 250, .12)` | 卡片 1px 细线 |
| `--cell-flat-sub` | `#eef2f7` | `rgba(255, 255, 255, .08)` | 分段控制底槽 |
| `--cell-flat-active` | `#ffffff` | `rgba(255, 255, 255, .16)` | 分段控制滑块 |
| `--cell-solid-bg` | `#ffffff` | `#173252` | `fallback` 降级实心底色 |
| `--cell-solid-line` | `rgba(16, 40, 80, .07)` | `rgba(176, 212, 255, .16)` | `fallback` 降级描边 |

### 液态玻璃（`c-glass variant="liquid"`、`c-sheet variant="liquid"`）

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-liquid-a` | `rgba(255, 255, 255, .52)` | `rgba(132, 176, 228, .28)` | 渐变起点（左上） |
| `--cell-liquid-b` | `rgba(255, 255, 255, .16)` | `rgba(48, 88, 140, .26)` | 渐变中段（44%） |
| `--cell-liquid-c` | `rgba(255, 255, 255, .30)` | `rgba(16, 38, 70, .34)` | 渐变终点（右下） |
| `--cell-liquid-top` | `rgba(255, 255, 255, .98)` | `rgba(255, 255, 255, .34)` | 顶部内高光 |
| `--cell-liquid-bot` | `rgba(12, 40, 80, .08)` | `rgba(110, 160, 220, .10)` | 底部内暗线 |
| `--cell-liquid-edge` | `rgba(255, 255, 255, .55)` | `rgba(186, 220, 255, .26)` | 内描边（1px） |
| `--cell-liquid-hair` | `rgba(16, 40, 80, .05)` | `rgba(176, 212, 255, .08)` | 内细线（1.5px） |
| `--cell-liquid-shadow` | `rgba(20, 40, 80, .18)` | `rgba(0, 6, 18, .42)` | 外投影 |

### 磨砂玻璃（`c-glass variant="frost"`、`c-sheet variant="frost"`）

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-frost-a` | `rgba(255, 255, 255, .58)` | `rgba(94, 136, 190, .24)` | 渐变上端 |
| `--cell-frost-b` | `rgba(255, 255, 255, .34)` | `rgba(24, 50, 88, .32)` | 渐变下端 |
| `--cell-frost-top` | `rgba(255, 255, 255, .85)` | `rgba(255, 255, 255, .22)` | 顶部内高光 |
| `--cell-frost-shadow` | `rgba(20, 40, 80, .12)` | `rgba(0, 6, 18, .36)` | 外投影 |

### 圆形玻璃按钮（`c-nav-bar` 左侧菜单按钮）

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-btn-a` / `-b` / `-c` | 同 liquid-a/b/c | 同 liquid-a/b/c | 玻璃渐变 |
| `--cell-btn-top` | `rgba(255, 255, 255, .98)` | `rgba(255, 255, 255, .34)` | 顶部内高光 |
| `--cell-btn-bot` | `rgba(12, 40, 80, .08)` | `rgba(110, 160, 220, .10)` | 底部内暗线 |
| `--cell-btn-edge` | `rgba(255, 255, 255, .62)` | `rgba(186, 220, 255, .26)` | 内描边 |
| `--cell-btn-hair` | `rgba(16, 40, 80, .05)` | `rgba(176, 212, 255, .08)` | 内细线 |
| `--cell-btn-shadow` | `rgba(20, 40, 80, .16)` | `rgba(0, 6, 18, .42)` | 外投影 |

### 悬浮 Dock 与滑块（`c-dock`）

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-dock-bg-a` | `rgba(255, 255, 255, .56)` | `rgba(102, 142, 198, .30)` | Dock 磨砂底座渐变上端 |
| `--cell-dock-bg-b` | `rgba(255, 255, 255, .30)` | `rgba(16, 38, 70, .30)` | Dock 磨砂底座渐变下端 |
| `--cell-dock-border` | `rgba(255, 255, 255, .65)` | `rgba(190, 220, 255, .26)` | Dock 1px 边框 |
| `--cell-dock-shadow` | `rgba(20, 40, 80, .16)` | `rgba(0, 6, 18, .40)` | Dock 投影 |
| `--cell-dock-active` | `#1F7AEC` | `#A8D2FF` | 选中项图标与文字颜色 |
| `--cell-blob-a` / `-b` / `-c` | `rgba(255,255,255,.58/.20/.40)` | `rgba(150,190,240,.32) / rgba(70,110,165,.20) / rgba(40,76,128,.28)` | 滑块液态玻璃渐变（0% / 46% / 100%） |
| `--cell-blob-top` | `rgba(255, 255, 255, .95)` | `rgba(255, 255, 255, .40)` | 滑块顶部内高光 |
| `--cell-blob-bot` | `rgba(12, 40, 80, .08)` | `rgba(0, 8, 20, .25)` | 滑块底部内暗线 |
| `--cell-blob-edge` | `rgba(255, 255, 255, .65)` | `rgba(196, 226, 255, .34)` | 滑块内描边（1.2px） |
| `--cell-blob-hair` | `rgba(16, 40, 80, .05)` | `rgba(10, 26, 50, .16)` | 滑块内细线（1.6px） |
| `--cell-blob-shadow` | `rgba(20, 40, 80, .10)` | `rgba(0, 6, 18, .30)` | 滑块投影 |

### 其它

| 令牌 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--cell-badge-ring` | `#ffffff` | `#0e2342` | 红点角标外描边（与底座融为一体） |
| `--cell-bubble-shadow` | `rgba(31, 122, 236, .22)` | `rgba(0, 6, 18, .35)` | 用户气泡投影 |

> 另有 `--cell-primary-shadow`、`--cell-ease-spring`、`--cell-ease-out`、`--cell-dur` 供扩展组件使用。

---

## 尺寸令牌

| 令牌 | 值 | 所属 |
|---|---|---|
| `--cell-squircle` | `1.35` | Dock / 滑块 / Dock 项（`corner-shape: superellipse()`） |
| `--cell-dock-h` | `58px` | Dock 高度 |
| `--cell-dock-pad` | `2px` | Dock 内边距（滑块与 Dock 缝隙 2px） |
| `--cell-dock-radius` | `29px` | Dock 圆角（满半径胶囊） |
| `--cell-dock-item-h` | `54px` | Dock 项 / 滑块高度 |
| `--cell-dock-item-radius` | `27px` | Dock 项 / 滑块圆角 |
| `--cell-sheet-radius` | `28px` | 列表卡片圆角 |
| `--cell-sheet-pad-x` | `18px` | 列表卡片左右内边距 |
| `--cell-seg-h` | `38px` | 分段控制高度 |
| `--cell-seg-pad` | `3px` | 分段控制内边距 |
| `--cell-seg-radius` | `14px` | 分段控制圆角 |
| `--cell-seg-item-h` | `30px` | 分段项 / 滑块高度 |
| `--cell-seg-item-radius` | `11px` | 分段项 / 滑块圆角 |
| `--cell-search-h` | `44px` | 搜索框高度 |
| `--cell-search-radius` | `16px` | 搜索框圆角 |
| `--cell-composer-h` | `54px` | 输入条高度 |
| `--cell-composer-radius` | `27px` | 输入条圆角 |
| `--cell-bubble-radius` | `20px` | 气泡圆角 |
| `--cell-bubble-tail` | `7px` | 气泡尖角侧圆角 |
| `--cell-nav-h` | `44px` | 导航行最小高度 |
| `--cell-nav-btn` | `46px` | 导航栏圆形菜单按钮直径 |

---

## 模糊与渲染令牌

| 令牌 | 值 | 说明 |
|---|---|---|
| `--cell-blur-liquid` | `0px` | 液态玻璃的背景模糊（原型为 0，靠高光与描边表达质感） |
| `--cell-blur-frost` | `26px` | 磨砂玻璃背景模糊 |
| `--cell-blur-dock` | `18px` | Dock 磨砂底座背景模糊 |
| `--cell-saturate` | `160%` | 液态玻璃背景饱和度 |
| `--cell-saturate-frost` | `130%` | 磨砂玻璃背景饱和度 |

> `c-glass` 的 `blur` 属性可以覆盖 `--cell-blur-liquid`（传 `-1` 使用预设，传 `≥ 0` 的数值覆盖）。

---

## 动效与字体

| 令牌 | 值 | 说明 |
|---|---|---|
| `--cell-ease-spring` | `cubic-bezier(.34, 1.56, .64, 1)` | 弹性曲线（轻量回弹） |
| `--cell-ease-out` | `cubic-bezier(.22, .61, .36, 1)` | 缓出曲线 |
| `--cell-dur` | `.26s` | 常规过渡时长 |
| `--cell-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif` | 跨平台字体栈（可覆盖） |

> Dock 滑块的过渡曲线内置为 `cubic-bezier(.34, 1.4, .64, 1)`，用来模拟原型的弹簧手感。

---

## 自定义主题

### 1. 换品牌色（最常用）

在 `app.wxss` 中 `@import` 之后覆盖令牌即可（`.` 优先级不够时加 `page`）：

```css
/* app.wxss */
@import "./components/cell/tokens.wxss";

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

.cell-theme-dark {
  --cell-brand: #6FE0CC;
  --cell-brand-soft: rgba(111, 224, 204, .18);
  --cell-brand-soft-line: rgba(111, 224, 204, .35);
  --cell-dock-active: #6FE0CC;
}
```

> 建议把品牌相关的一组变量一起换掉：`brand`、`brand-soft`、`brand-soft-line`、`primary`、`tone-blue`、`tri-blue`、`dock-active`（示例中 `--cell-primary` 深色仍保持 `#1F7AEC`，如果你想深色主按钮也换色，把它一起覆盖）。

### 2. 改圆角 / 密度

```css
page {
  --cell-sheet-radius: 24px;
  --cell-dock-h: 54px;
  --cell-dock-item-h: 50px;
  --cell-dock-radius: 27px;
  --cell-dock-item-radius: 25px;
  --cell-squircle: 1.2;
}
```

> 改 Dock 高度时记得同步 `dock-pad`、`dock-radius`、`dock-item-h`、`dock-item-radius`：圆角 = 高度一半（满圆胶囊），滑块高度 = Dock 高度 - 2 × 内边距。

### 3. 关闭玻璃 / 降级

- 单个组件：`c-glass`、`c-sheet` 传 `fallback`。
- 全局：`app.wxss` 覆盖 `--cell-blur-*: 0px` 并降低渐变透明度；或直接把 `--cell-liquid-*`、`--cell-frost-*` 改成实色让它看起来像普通卡片。

### 4. 调整模糊强度

```css
page {
  --cell-blur-frost: 18px;
  --cell-blur-dock: 14px;
}
```

---

## 改令牌源码

仓库里的 `tokens.wxss` 与 `base.wxss` 都是**生成产物**，不要直接手改：

1. 修改 [`scripts/tokens.mjs`](../scripts/tokens.mjs)（颜色在 `LIGHT` / `DARK`，尺寸与动效在 `SHARED`，图标在 `ICONS`）。
2. 执行：

```bash
npm run build      # = build:tokens + sync:demo
npm run check      # 自检：令牌引用、WXML 配对、JS 语法等
node scripts/preview.mjs   # 可选：刷新文档截图（需要 Playwright）
```
