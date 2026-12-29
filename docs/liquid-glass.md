# 液态玻璃原理与降级

Cell UI 的视觉来自「液态玻璃 × 磨砂玻璃」原型（v17）。这篇文档说明玻璃材质由哪些层构成、在微信小程序里哪些能做 / 哪些做了近似、以及性能上的取舍——方便你在自己的项目里判断该怎么用、怎么扩展。

## 目录

- [原型里的液态玻璃](#原型里的液态玻璃)
- [小程序里怎么近似](#小程序里怎么近似)
- [为什么只有两处用玻璃](#为什么只有两处用玻璃)
- [Dock 的双层结构](#dock-的双层结构)
- [连续曲率圆角（squircle）](#连续曲率圆角squircle)
- [图标为什么用 CSS mask](#图标为什么用-css-mask)
- [降级策略](#降级策略)
- [性能建议](#性能建议)

---

## 原型里的液态玻璃

浏览器原型（Chrome / Edge）的液态玻璃是四层叠加，最核心的一层是**真实折射**：

| 层 | 做法 | 作用 |
|---|---|---|
| 1. 背景采样 | `backdrop-filter: url(#svg滤镜) blur(0) saturate(160%)` | 用 SVG `feDisplacementMap` 沿圆角边缘做位移，产生「透镜放大 / 弯折」 |
| 2. 玻璃染色 | `linear-gradient(155deg, a 0%, b 44%, c 100%)` | 半透明三段渐变，让玻璃有体积感 |
| 3. 高光边 | 4 层 `box-shadow: inset`（顶部 2px 高光、底部 3px 暗线、1px 边、1.5px 细线） | 模拟玻璃厚度与折光边缘 |
| 4. 外投影 | `0 12px 26px rgba(...)` | 把玻璃「托」起来 |

其中第 1 层的 `backdrop-filter: url(#滤镜)` 目前只有 Chromium 系浏览器支持，而且需要 JS 动态生成位移图。

---

## 小程序里怎么近似

微信小程序 WXSS **不支持 `backdrop-filter: url()`**（无法挂 SVG 滤镜），所以 Cell UI 在小程序端保留 2、3、4 层，用背景模糊近似第 1 层：

```css
/* 液态玻璃（c-glass variant="liquid" / c-sheet variant="liquid" / 导航栏圆按钮） */
background: linear-gradient(155deg,
  var(--cell-liquid-a) 0%,
  var(--cell-liquid-b) 44%,
  var(--cell-liquid-c) 100%);
box-shadow:
  inset 0 2px 1px -1px var(--cell-liquid-top),   /* 顶部高光 */
  inset 0 -3px 6px var(--cell-liquid-bot),        /* 底部暗线 */
  inset 0 0 0 1px var(--cell-liquid-edge),        /* 内描边 */
  inset 0 0 0 1.5px var(--cell-liquid-hair),      /* 内细线 */
  0 12px 26px var(--cell-liquid-shadow);          /* 外投影 */
backdrop-filter: blur(var(--cell-blur-liquid)) saturate(var(--cell-saturate));
```

磨砂玻璃（`frost`）则是「大模糊 + 乳白渐变」：

```css
background: linear-gradient(180deg, var(--cell-frost-a), var(--cell-frost-b));
box-shadow:
  inset 0 1px 0 var(--cell-frost-top),
  0 16px 38px var(--cell-frost-shadow);
backdrop-filter: blur(var(--cell-blur-frost)) saturate(var(--cell-saturate-frost));
```

在实际设备上：

- **iOS WebView / 较新的 Android XWeb**：`backdrop-filter`（含 `-webkit-` 前缀）生效，玻璃会真实模糊下方内容。
- **不支持 `backdrop-filter` 的环境**：模糊不生效，但渐变 + 高光边 + 内阴影 + 外投影仍在，观感是「半透明光面卡片」，层次不会塌。
- 背景越有层次（网格、渐变、照片），玻璃越明显；纯白底上永远是淡淡的。这也是预设背景 `.bg-blueprint` / `.bg-dusk` 存在的原因。

---

## 为什么只有两处用玻璃

原型的结论是：**满屏毛玻璃既贵又糊**。所以：

| 元素 | 材质 | 原因 |
|---|---|---|
| 悬浮 Dock | 磨砂底座 + 液态玻璃滑块 | 需要浮在滚动内容上，必须与下方内容分层 |
| 导航栏左侧菜单按钮 | 液态玻璃 | 页面的视觉锚点，尺寸小，性能开销可忽略 |
| 列表卡片 `c-sheet` | **扁平**（白底 + 1px 线，无阴影无模糊） | 内容为王，白底对比度最高，也没有滚动掉帧风险 |
| 输入条、搜索框、分段控制、气泡 | **扁平** | 同上；扁平和玻璃形成对比，玻璃才显得精致 |

如果你需要更多玻璃面板，用 `c-glass variant="frost"` 或 `variant="liquid"` 即可，但建议单屏内不超过 2–3 个玻璃元素。

---

## Dock 的双层结构

`c-dock` 是原型 v17 最花心思的部分，结构是「磨砂底座 + 液态玻璃滑块」两层：

```
┌─────────────────────────────────────────────┐  ← 磨砂底座（frost）
│  ╭─────────╮                                │     高 58 / 内边距 2 / 圆角 29
│  │ 滑块 54 │   记录     工作台    资料    我 │     18px 模糊 + 乳白渐变 + 白边 + 投影
│  │ 圆角 27 │                                │
│  ╰─────────╯                                │
└─────────────────────────────────────────────┘
```

- **底座**：`height: 58px; padding: 2px; border-radius: 29px;`（满圆胶囊），`backdrop-filter: blur(18px) saturate(135%)`，顶部更白、底部更透的乳白渐变，1px 半透明白边（深色主题为淡蓝边），`0 14px 34px` 柔和投影。
- **滑块**：`height: 54px; border-radius: 27px; top: 2px;`，与底座只剩 2px 缝隙，看起来像嵌在底座里的一部分；自身是液态玻璃渐变 + 4 层内阴影，没有额外的 `backdrop-filter`。
- **定位**：组件在 `attached / ready` 以及 `value` / `items` 变化后，用 `this.createSelectorQuery()` 测量 Dock 与每个 `.cell-dock__item` 的位置和宽度，给滑块写入 `width` 与 `transform: translateX(...)`；滑块用 CSS `transition`（`transform .34s cubic-bezier(.34,1.4,.64,1)`、`width .26s`）完成弹性滑动，比 JS 逐帧动画更省电。
- **角标**：`top: 3px; right: 15px`，16px 高红点 + 1.5px 与底座同色的描边环（`--cell-badge-ring`），数字超过 99 显示 `99+`。
- **初始帧**：滑块默认 `opacity: 0`，首次测量完成才显示，避免从最左侧「滑入」的闪烁。

`c-segmented` 的分段滑块用的是同一套测量逻辑（白色滑块 + 弹性过渡）。

---

## 连续曲率圆角（squircle）

v15 起原型给 Dock、滑块和 Dock 项加了 `corner-shape: superellipse(1.35)`：比普通圆弧更早开始弯曲、更圆润的「苹果风」连续曲率圆角。

- 支持的 Chromium 内核会渲染 squircle；
- 不支持的 WebView 直接忽略该属性，`border-radius` 的胶囊圆角照常生效；
- 这是纯渐进增强，不需要写 `@supports` 回退（原型里写了 `@supports` 只是为了把半径从 27/29 调得更圆一点）。

想改成普通圆角或更方的形状，改 `--cell-squircle` 即可（如 `1` 接近椭圆、`2` 更接近矩形）。

---

## 图标为什么用 CSS mask

组件库内置了 11 个单线图标（24 网格、圆头端点、1.8px 描边风格），全部在 `base.wxss` 里生成：

```css
.cell-ic {
  background-color: currentColor;          /* 颜色 = 文字颜色 */
  -webkit-mask: url("data:image/svg+xml,...") center / contain no-repeat;
  mask: url("data:image/svg+xml,...") center / contain no-repeat;
}
```

好处：

1. **颜色自动跟随** `currentColor`——选中、语义色、明暗主题全部不用准备第二套图标。
2. **零资源文件**——不占包体、不用管 `image` 组件的 `mode`。
3. 用户可以按需覆盖：把 `--cell-*` 或图标类换成自己的图标集，见[扩展指南 · 自定义图标](./extending.md#自定义图标)。

图标列表：`menu`、`caret`、`chev`、`search`、`cam`、`arrow-up`、`shield`、`alert`、`check-circle`、`close`、`cal`。

---

## 降级策略

三层降级，按需选用：

1. **自动降级**：`backdrop-filter` 不支持时自动退化为半透明渐变，无需配置。
2. **主动降级**：`c-glass`、`c-sheet` 的 `fallback` 属性 → 实心表面（`--cell-solid-bg` + 1px 边 + 柔和投影），把模糊的计算成本降到 0。适合低端机、长列表、需要滚动流畅度的场景。
3. **全局降级**：在 `app.wxss` 覆盖模糊令牌为 `0px`：

```css
page {
  --cell-blur-frost: 0px;
  --cell-blur-dock: 0px;
  --cell-blur-liquid: 0px;
}
```

> 微信有 `wx.getDevicePerformance()` / 机型分级等能力，可以按设备信息给页面根节点加一个 `is-low-end` 类，再在 `app.wxss` 里统一关闭模糊。

---

## 性能建议

- 单屏玻璃元素 ≤ 3 个，优先用 `flat` 卡片。
- `backdrop-filter` 对**滚动列表**开销最大：列表项永远用扁平卡片，不要把 `c-sheet` 设成 `frost`。
- Dock 固定在底部，只覆盖一小条区域，可以放心使用玻璃。
- 避免在玻璃元素上再叠加 `transform` 动画（滑块自身的 `translateX` 除外，它是合成层动画）。
- 低端机 / 电量敏感场景使用 `fallback` 或全局关闭模糊。
