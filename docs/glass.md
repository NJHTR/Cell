# 液态玻璃（WebGL）

Cell UI 的液态玻璃不是 CSS 毛玻璃近似，而是**微信小程序 WebGL 画布上的实时着色器**：移植并通用化了 `webgl-glass` 实验 v10 的片元着色器与弹簧物理，并参考 iOS 26 Liquid Glass 的滑块 / 卡片 / 弹窗形态，封装为可复用的引擎与三个组件：

- [`c-liquid-glass`](#c-liquid-glass-液态玻璃容器)：任意圆角矩形玻璃面板（边缘折射 + 色散 + 高光边 + 投影），可选**可拖动凸透镜**；
- [`c-tab-bar`](#c-tab-bar-底部标签栏)：底部标签栏形态的液态玻璃 Dock（磨砂底座 + 选中项液态透镜 + 按压 / 拖动 / 松手回弹）；
- [`c-slider`](#c-slider-液态玻璃滑块)：液态玻璃滑块（中性半透明轨道 + 实心强调色填充 + 静止纯白圆钮，按住 / 拖动时弹起为透明玻璃透镜，折射轨道与背景）。

| 常态 | 按住 Dock 选中项（升起液态透镜） | 按住滑块拖动（透镜形态） |
|---|---|---|
| ![液态玻璃常态](./images/preview-glass.png) | ![液态玻璃按压](./images/preview-glass-press.png) | ![液态玻璃滑块](./images/preview-glass-slider.png) |

> 三张图都是 `scripts/preview.mjs` 在无头浏览器里**直接运行 `miniprogram_dist/glass/*.js`** 渲染的，和小程序端是同一份着色器代码。

## 目录

- [为什么需要背景图纹理](#为什么需要背景图纹理)
- [引擎结构](#引擎结构)
- [c-liquid-glass 液态玻璃容器](#c-liquid-glass-液态玻璃容器)
- [c-slider 液态玻璃滑块](#c-slider-液态玻璃滑块)
- [c-tab-bar 底部标签栏（WebGL Dock）](#c-tab-bar-底部标签栏webgl-dock)
- [降级策略](#降级策略)
- [性能与兼容](#性能与兼容)
- [自定义着色参数](#自定义着色参数)

---

## 为什么需要背景图纹理

WebGL 画布是独立图层，**无法读取下层 WXML 渲染出来的画面**。因此玻璃的折射 / 模糊都来自采样一张背景图纹理 `src`：

- 页面用 `<image src="/assets/bg-scene.jpg" mode="scaleToFill">` 铺满屏幕作为背景；
- 组件用 `src="/assets/bg-scene.jpg"` 把同一张图上传为纹理；
- 着色器用 `pos / screen` 把屏幕坐标映射到纹理 uv（与 `scaleToFill` 的拉伸方式一致），玻璃区域就像真的覆盖在背景上一样折射它。

要求与建议：

| 要求 | 说明 |
|---|---|
| `src` 与页面背景图一致 | 否则玻璃内外画面对不上 |
| `mode="scaleToFill"` | 着色器按整屏拉伸采样 |
| 背景图 `position: fixed` 铺满屏幕 | 玻璃通常固定悬浮在屏幕上 |
| 页面 `"disableScroll": true` | 避免滚动后组件屏幕坐标变化导致采样偏移 |
| 背景图带高频细节 | 纯色 / 柔和渐变上几乎看不出折射；示例场景（`demo/assets/bg-scene.jpg`，由 `scripts/build-scene.mjs` 生成：蓝调雪山湖泊、密集冷杉林线、湖面波纹与前景芦苇）专门为折射准备 |
| 背景图尺寸取 2 的幂 | WebGL1 只有 2 的幂纹理才能生成 mipmap；示例为 1024×2048。非 2 的幂图片（如 750×1500）引擎会自动退回 `LINEAR` 过滤，不会黑屏但清晰度略低 |

没有 `src` 或 WebGL 不可用时组件自动降级为 CSS 磨砂（见[降级策略](#降级策略)），不会白屏。

---

## 引擎结构

```
miniprogram_dist/glass/
├── core.js            # 着色器编译、纹理加载（2 的幂走 mipmap，非 2 的幂退回 LINEAR）、弹簧积分 stepSpring、窗口信息
├── icons.js           # Canvas 2D 图标：迷你 SVG path 解析器（M/L/H/V/C/S/Q/T/Z）+ 内置图标集
├── material.js        # 统一材质（单一事实来源）：三个引擎共用的 GLSL 着色函数与数值（glassGrade / glassBody / glassHairline / glassInnerRing / glassGlow / glassLensSpec）
├── dock-engine.js     # DockRenderer：Dock 片元着色器 + v10 交互物理 + 离屏 UI 纹理
├── surface-engine.js  # SurfaceRenderer：玻璃面板 / 可拖动透镜片元着色器 + 透镜弹簧
└── slider-engine.js   # SliderRenderer：中性轨道 + 实心填充 + 纯白圆钮，按住弹起为透明玻璃透镜（抓起拖动 / 弹簧滑行）
```

### 0. 统一材质（`material.js`）

三个 WebGL 引擎共用同一套材质参数与 GLSL 函数（`glass/material.js`），保证同一张背景上看起来是同一种玻璃：

| 材质 | 规则（Surface / Slider / Dock 完全一致） |
|---|---|
| 色彩分级 `glassGrade` | 饱和 ×1.30、对比 ×1.06（透过玻璃看到的场景） |
| 玻璃体 `glassBody` | 2% 光学提亮 + 淡冷白染色 `rgb(0.955,0.976,1.0)`（面板 `tintAlpha`，透镜固定 0.02） |
| 发丝高光边 `glassHairline / glassLensHairline` | 面板 1.35px（受光弧白 α0.60 / 背面暗 α0.32）；透镜 1.5px（α0.66 / 0.30）；统一由光源方向 `(-0.382,-0.924)` 驱动（随手指 / 滑块位置轻微偏移） |
| 内圈阴影 `glassInnerRing / glassLensInnerRing` | `1 − 0.15·exp(−inset/3.2px)`（透镜 0.14 / 3.0px） |
| 径向光池 `glassGlow` | `(1−t)^2.3 × 0.12` |
| 液滴高光点 `glassLensSpec` | 左上 (-0.34,-0.40)，σ 0.34，α 0.06 + 0.08×按压 |
| 折射 | 倒角带权重 `s = t²`、向中心采样（凸透镜）、色散 ±0.09、透镜倒角带 0.55×半径、放大 1.14× |
| 按压透镜 | 面板折射 ×(1+0.55×press)、透镜折射 ×(1+0.50×press) |

CSS 侧（`c-card` / `c-button` / `c-tabs` pill / `c-segmented` / 输入 / 弹层等）统一走令牌：淡染色平铺（不再用乳白渐变）、细边 + 柔和投影、`backdrop-filter: blur(...) saturate(135%) contrast(106%)`。

### 1. SurfaceRenderer（`c-liquid-glass`）

片元着色器（`surface-engine.js` 的 `FRAG`）逐像素完成：

1. **SDF 圆角矩形**：`sdRoundBox` 求像素到圆角矩形的有向距离，`gradBox` 求边缘法线；
2. **边缘折射**：倒角带宽 `min(短边 × 0.62, 28px)`，权重 `s = t²`（越贴边弯折越强），按法线方向把采样点向中心推 `refraction` 像素；按下时 `u_refract` 由弹簧加深到 1.55×（press-time lensing），松手回落；
3. **色散**：R / G / B 三通道采样位置沿法线错开 `±0.09 × s × refraction`，边缘出现明显彩边；
4. **背景模糊**：12 次多点采样（中心、十字、对角）模拟高斯模糊，半径 = `blur` 像素；采样结果做饱和 +30% / 对比 +6% 提升，像透过液体看到的颜色；
5. **干净的玻璃体 + 一条游走发丝边**（「光是被弯折的，不是画上去的」）：只有 1.5% 光学提亮 + `tintAlpha` 淡染色 + 一圈很淡的内折射阴影（`0.15 × exp(-inset / 3.2)`，等效 `inset 0 0 14px -11px rgba(0,0,0,.3)`），**不做大面积倒角渐变 / 乳白糊面**；边缘只保留 1.35px 发丝高光：受光弧白色（α≈0.60）、背面暗色（α≈0.32），由 `u_light` 驱动像 conic 渐变一样绕轮廓滑动；手指 / 透镜处叠加径向光池 `u_glow`（2.3 次幂衰减，峰值 +0.12）；
6. **液滴透镜**（`lens` 开启时）：`lp / lensZoom` 缩放采样（放大）+ 0.55 × 半径倒角折射 / 强色散 + 内圈柔影 + 发丝高光边（受光弧亮、背面暗）+ 顶部柔和液滴高光点；**速度拉伸形变** `u_lensStretch`：沿速度方向 ×(1+s)、垂直方向 ×(1−0.45s)（最大 s = 0.22），快速拖动时拉成水滴拖尾，停下收回；按下时按弹簧胀大 8%、投影抬高、折射加深；透镜在玻璃上的投影同时压暗面板内部（0.22×）并溢出到面板外；
7. **投影 + 预乘 alpha 合成**：面板投影大而散（向下 7px、衰减 7px），画布清空为全透明，只输出玻璃区域像素。

交互：`touchstart` 时透镜**立即跳到手指位置**并按带回弹的弹簧胀大（`response 0.36 / damping 0.58`），面板光源方向转向手指；`touchmove` 以略带回弹的弹簧跟随（`response 0.26 / damping 0.74`，有液体惯性），并根据速度产生拉伸形变；`touchend` 后回弹、折射回落并回到左上默认光源，透镜停留在落点。`placeLens(x, y)` 可在不触发按压的情况下摆放透镜。

### 2. DockRenderer（`c-tab-bar`）

片元着色器（`dock-engine.js` 的 `FRAG`）与 SurfaceRenderer 使用同一套液态玻璃语言（v0.6.3）：**干净的玻璃体 + 一条游走的发丝高光边 + 液滴物理**。

- `dockGlassAt`（底座）：`grade()` 饱和 +28% / 对比 +6% 的背景模糊 + 少量 `frostTint` 染色 + 淡内圈阴影（`0.13 × exp(-inset / 2.6k)`）+ 1.15k 发丝高光边（受光弧白 α≈0.58、背面暗 α≈0.34，随 `u_lightX` 滑动）——去掉旧版的顶部扫光、底部暗边与乳白糊面；
- `applyFlat`（未按下的选中胶囊）与透镜：同样只有干净玻璃 + 发丝高光边 + 内圈柔影，透镜另加顶部柔和液滴高光点；
- 按压加深折射：`u_strength × (1 + 0.50 × lift)`（与面板 / 滑块的按压透镜一致）；透镜折射方向为凸透镜（向中心采样），与 Surface / Slider 相同；
- 液滴投影 `lensHalo`：同时压暗 Dock 基座（0.22×）并溢出到面板外，升起时叠加 2.3 次幂径向光池（峰值 0.12 × lift）。

片元着色器绘制四层，全部由 uniform 驱动：

| uniform | 作用 |
|---|---|
| `u_bg` / `u_ui` | 背景纹理（mipmap）与离屏 UI 纹理（图标 + 标签的透明度蒙版） |
| `u_dock` | Dock 圆角矩形（屏幕坐标） |
| `u_blob` | 液态透镜矩形（位置 / 宽高随弹簧变化） |
| `u_flat` | 未按下时的扁平选中胶囊 |
| `u_up` | 0 → 1：扁平胶囊 → 液态透镜（升起进度） |
| `u_lift` | 升起高度（0..1，放大 1 + 0.14 × lift，折射 ×(1 + 0.50 × lift) 按压加深） |
| `u_strength` / `u_slotW` / `u_dockPad` / `u_active` | 折射强度、槽宽、内边距、当前选中项 |
| `u_lightX` / `u_speed` | 高光随透镜位置 / 速度偏移、亮度随速度变化 |
| `u_uiIdle` / `u_uiActive` / `u_frostTint` / `u_milk` / `u_flatTint` / `u_flatMix` | 主题着色（light / dark） |

**运动状态机**（`DockRenderer` + `core.stepSpring`，数值来自 `bilalgursen/liquid-glass`）：

| 阶段 | 行为 |
|---|---|
| 常态 | 干净玻璃底座（饱和提亮 + 淡染色 + 游走发丝高光边）+ 选中项位置的扁平胶囊（`u_up = 0`，不显示折射） |
| 按下 | 选中项「升起」为液滴透镜：`lift` 弹簧到 1（16px 放大、折射加深 1.35×、投影抬高、径向光池亮起）、`clear` 到 1（折射开启）、Dock 受压回弹（`hold` 弹簧） |
| 拖动 | 透镜弹簧跟随指针（`follow` 曲线），速度越快越被拉长压扁成水滴拖尾（`flex` 弹簧）；发丝高光边与光源（`u_lightX`）随位置和速度滑动 |
| 松手 | 吸附到最近的标签，滑行到位并至少停留 0.22s 后落回扁平胶囊；`change` 事件在选中项改变时触发 |

**UI 纹理**：图标用 `icons.js` 的迷你 SVG path 解析器画到离屏 2D 画布（`wx.createOffscreenCanvas({ type: '2d' })`），标签用 `fillText`；整张离屏画布上传为 `u_ui` 纹理。着色器读取其 alpha 通道作为蒙版，按 `u_active` 在 `u_uiIdle` / `u_uiActive` 之间插值着色——所以图标与文字是「画在玻璃里」的，会被透镜一起放大折射。

---

## c-liquid-glass 液态玻璃容器

```xml
<view class="glass-page">
  <image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />
  <view class="glass-card">
    <c-liquid-glass
      src="/assets/bg-scene.jpg"
      height="220px"
      radius="{{26}}"
      blur="{{5}}"
      refraction="{{34}}"
      tint-alpha="{{0.03}}"
      lens="{{true}}"
      lens-size="{{86}}"
      lens-zoom="{{1.14}}"
      bind:ready="onGlassReady"
      bind:error="onGlassError"
    >
      <view class="glass-card__inner">
        <view class="glass-card__title">Liquid Glass</view>
        <view class="glass-card__desc">玻璃面板真实折射背景；拖动凸透镜可放大并弯曲下方的雪山、冷杉林与湖面波纹。</view>
      </view>
    </c-liquid-glass>
  </view>
</view>
```

```css
.glass-page { position: relative; width: 100vw; height: 100vh; overflow: hidden; }
.glass-bg { position: fixed; left: 0; top: 0; width: 100vw; height: 100vh; z-index: 0; }
.glass-card { position: relative; z-index: 2; margin: 20px; }
.glass-card__inner { height: 100%; box-sizing: border-box; padding: 20px; }
```

```json
{
  "navigationStyle": "custom",
  "disableScroll": true,
  "usingComponents": {
    "c-liquid-glass": "/components/cell/c-liquid-glass/index"
  }
}
```

### 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `src` | `String` | `''` | **背景图地址**（与页面全屏背景图一致）。为空时显示 CSS 磨砂降级 |
| `radius` | `Number` | `24` | 玻璃圆角（px） |
| `blur` | `Number` | `4` | 背景模糊采样半径（px）；示例传 `5` 得到柔润的凝胶感 |
| `refraction` | `Number` | `24` | 边缘折射强度（px），越大边缘弯曲与彩边越明显；示例传 `34` |
| `tintAlpha` | `Number` | `0.04` | 淡染色强度（0-1），越大玻璃越偏实 |
| `lens` | `Boolean` | `false` | 开启可拖动凸透镜（按下即跳到手指处，松手停留） |
| `lensSize` | `Number` | `96` | 透镜直径（px） |
| `lensZoom` | `Number` | `1.14` | 透镜放大倍率 |
| `height` | `String` | `''` | 容器高度（如 `"220px"`）；不传则撑满父容器（父级需有明确高度） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `ready` | — | WebGL 初始化完成、首帧已绘制 |
| `error` | `{ message }` | WebGL 不可用 / 着色器编译失败 / 背景图加载失败（此时组件已切到 CSS 降级，可据此提示） |

### 插槽

| 插槽 | 说明 |
|---|---|
| 默认插槽 | 覆盖在玻璃上的内容（WXML 正常渲染在 WebGL 画布上方，**不会被透镜折射**） |

### 外部类

`custom-class` 作用于 `.cell-liquid-glass` 根节点。

---

## c-slider 液态玻璃滑块

`c-slider` 在传入 `src` 时切换到 WebGL 液态玻璃模式（未传 `src` 或 WebGL 不可用时为 CSS 玻璃滑块，见[表单组件 · c-slider](./components/form.md#c-slider-滑块)）：

- **轨道**：6px 高中性半透明胶囊（背景向中性灰提 20% / 深色提白 24%，无描边无高光），填充段为实心强调色（默认 iOS 蓝 `#007AFF` / 深色 `#0A84FF`）；
- **旋钮**：静止时是 26px 纯白圆 + 柔和投影；**按住 / 拖动时弹起为 32px 的透明玻璃透镜**——以自身中心放大背景（`zoom = 1 + 0.12 · lift`），2×2 柔焦 + 按压加深的边缘折射（3.5px → 5.2px）+ 色散 ±0.11 + 轻微冷白玻璃体 10% + 内圈柔影 + 柔和液滴高光点 + 发丝高光边（受光弧亮、背面暗），松手后叠加径向光池；拖动时旋钮沿水平方向按速度拉伸成水滴形（宽 ×(1+s)、高 ×(1−0.5s)，最大 s = 0.24），轨道与填充在透镜内被一起弯折放大；
- **交互**：按在滑块 ±24px 内抓起并相对拖动（不跳变）；点轨道其他位置滑块弹簧滑过去；松手落回纯白圆钮并触发 `change`。

```xml
<view class="glass-slider">
  <view class="glass-slider__head">
    <text class="glass-slider__label">亮度 · {{brightness}}%</text>
    <text class="glass-slider__sub">WebGL 液态玻璃滑块 · 按住拖动</text>
  </view>
  <c-slider
    src="/assets/bg-scene.jpg"
    value="{{brightness}}"
    min="0"
    max="100"
    step="5"
    theme="dark"
    bind:input="onBrightnessInput"
    bind:change="onBrightnessChange"
  />
</view>
```

(完整属性见 [c-slider 文档](./components/form.md#c-slider-滑块)：`src` / `fallback` / `theme` / `activeColor` 等。)

![WebGL 液态玻璃滑块](./images/preview-glass-slider.png)

### 着色实现要点（`slider-engine.js`）

| 阶段 | 做法 |
|---|---|
| 轨道 | `railColor(pos)`：采样背景 → 向中性灰（浅色）/ 白色（深色）混合 20% / 24% → 填充段按 `u_fill` 换为实心 `u_accent`（`active-color` 解析为 RGB，默认 `#007AFF` / 深色 `#0A84FF`），无描边无高光 |
| 透镜 | `sceneAt(pos)` = 背景 + 轨道（轨道内返回 `railColor`）；透镜内以 `zoomed = center + (frag - center) / zoom` 采样（2×2 柔焦 2px + 沿边缘法线推 `-n · s · 5.2 · lift`，s = t²），R/G/B 错位色散；叠加冷白玻璃体 10%、内圈柔影、柔和液滴高光点、发丝高光边（受光弧白 / 背面暗）+ 轻微底部柔影；静止纯白圆与透镜态按 `u_lift` 混合；合成后再叠加 2.3 次幂径向光池（0.12 × lift）；`u_thumb` 宽高可不等，拖动时速度拉伸成水滴形 |
| 形状动画 | 旋钮直径在 26→32 间随 `active` 弹簧插值（`response 0.32 / damping 0.68`，带轻微回弹）；位置为 `response 0.24 / damping 0.86` 的跟随弹簧 |
| 触摸 | 组件把 canvas 相对坐标传入；按住点距滑块 ≤24px 时记录抓取偏移，之后的位移相对计算，避免跳变 |

---

## c-tab-bar 底部标签栏（WebGL Dock）

```xml
<!-- 页面全屏背景图 -->
<image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />

<c-tab-bar
  src="/assets/bg-scene.jpg"
  theme="dark"
  items="{{[
    { key: 'home', label: '首页', icon: 'home' },
    { key: 'chat', label: '消息', icon: 'chat', badge: 3 },
    { key: 'doc', label: '记录', icon: 'doc' },
    { key: 'book', label: '资料', icon: 'book' },
    { key: 'user', label: '我', icon: 'user' }
  ]}}"
  value="{{active}}"
  theme="light"
  bind:change="onTabChange"
  bind:ready="onTabReady"
  bind:error="onTabError"
/>
```

```js
Page({
  data: { active: 'home' },
  onTabChange(e) {
    // e.detail = { key, index, item }
    this.setData({ active: e.detail.key });
  },
});
```

不传 `src` 时自动使用 CSS 磨砂降级版（无需背景图）：

```xml
<c-tab-bar items="{{items}}" value="{{active}}" bind:change="onTabChange" />
```

### 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `Array` | `[]` | 标签项，见下表；数量任意（2–6 项效果最佳） |
| `value` | `String` | `''` | 当前选中项 `key`（受控） |
| `fixed` | `Boolean` | `true` | 固定在页面底部（含安全区适配）；`false` 为普通文档流（高 196rpx） |
| `src` | `String` | `''` | **背景图地址**；不传 / 为空 → CSS 降级版 |
| `fallback` | `Boolean` | `false` | 强制使用 CSS 降级版（低端机 / 不需要 WebGL 时） |
| `theme` | `String` | `'light'` | WebGL 着色主题：`light` \| `dark` |
| `zIndex` | `Number` | `100` | 层级 |

### item 结构

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `key` | `String` | 建议 | 唯一标识，不传用下标 |
| `label` | `String` | 否 | 标签文字 |
| `icon` | `String` | 否 | 内置图标名（两种模式通用）：`home` `chat` `doc` `book` `user` `bell` `star` `heart` `grid` `search` `settings` `check` `plus` `mail` `cal` `clock` `shield` `alert` `cam` `trash` `edit` `lock` `download` `upload` `refresh` `more` `image` `share` `sparkle` |
| `iconImage` | `String` | 否 | 自定义单色图片（透明底，按 alpha 着色）；传入后优先于 `icon`（WebGL 模式下为异步入纹理） |
| `iconImageActive` | `String` | 否 | 选中态图片（仅 CSS 降级模式使用；WebGL 模式由着色器统一着色） |
| `badge` | `Number \| String` | 否 | 角标；`> 99` 显示 `99+`（WebGL 模式下由 WXML 浮层绘制，支持任意项） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ key, index, item }` | 松手吸附到新标签时触发（CSS 降级模式下点击即触发） |
| `ready` | — | WebGL 首帧绘制完成 |
| `error` | `{ message }` | WebGL 失败（已自动降级为 CSS 版） |

### 交互说明

- **点击**：轻点（按下 → 抬起）会升起透镜再落回同一项，不触发 `change`；拖到另一项再松手才切换并触发 `change`。
- **拖动**：按住任意项左右拖动，透镜跟手并被速度拉伸；拖出 Dock 两端时自动吸附到边缘标签。
- **外部切换**：页面修改 `value` 时，扁平胶囊平滑滑到目标项（不触发透镜升起）。
- **定位**：WebGL 模式画布为 726rpx × 196rpx（含外扩留白），位于底部 `4rpx + 安全区` 上方，实际 Dock 在画布内缩后与屏幕左右各留 16px、距底 22px，与 CSS 降级版位置一致。

---

## 降级策略

```
有 src 且未 fallback 且 WebGL 可用 ──► WebGL 液态玻璃（真折射）
        │ 初始化失败 / 背景图加载失败 / WebGL 不可用
        ▼
CSS 磨砂玻璃（backdrop-filter + 渐变 + 高光边）
```

- 触发降级时组件抛出 `error` 事件（`detail.message` 为原因），同时在组件内部切换为 CSS 外观，**不会白屏**。
- `c-tab-bar` 的 CSS 版：58px 高磨砂胶囊 + 白色选中胶囊 + 红色角标，交互（点击切换）完整可用。
- `c-slider` 的 CSS 版：中性半透明轨道 + 实心强调色填充 + 纯白圆钮（按住时以 CSS 膨胀为玻璃透镜并加粗轨道）。
- `c-liquid-glass` 的 CSS 版：26px 模糊磨砂面板，`radius` 生效，插槽内容正常显示。
- `c-card` / `c-cell-group` / `c-button` 等常规组件的玻璃均为 CSS 材质（`--cell-glass-*`），不需要背景图，深浅主题与暗色自动跟随令牌。

低端机 / 电量敏感场景建议：`c-tab-bar` 传 `fallback`；`c-liquid-glass` 不传 `src` 或直接改用 `c-card`。

---

## 性能与兼容

- 画布分辨率：Dock 用 `pixelRatio × 1.5`，玻璃面板用 `pixelRatio × 1.25`，保证清晰度的同时控制填充率。
- WebGL 只在状态变化时绘制（弹簧未收敛前 16ms 一帧，收敛后停表），静止时零 GPU 占用。
- 玻璃面板片元着色器每个像素最多 12 次背景采样（面板 + 透镜各自一组），建议单个玻璃面板不超过 2–3 个 / 屏。
- 兼容：微信基础库建议 ≥ 2.20（canvas 2d 节点、`wx.createOffscreenCanvas`）；WebGL 在 iOS / Android 微信 WebView 均可用。若设备返回 `getContext('webgl') === null`，自动降级。
- 已知限制：背景采样基于屏幕坐标，页面滚动后玻璃位置与背景会错位（请 `disableScroll` 或固定背景图）；同一页面多个 WebGL 画布各自持有上下文（微信限制同时活跃的 WebGL 上下文数量，通常 ≤ 4 个，避免滥用）。

---

## 自定义着色参数

- **c-liquid-glass**：`blur`、`refraction`、`tintAlpha`、`lensSize`、`lensZoom` 直接映射为着色器 uniform，按需调整即可；需要新的玻璃形状 / 效果时改 `glass/surface-engine.js` 的 `FRAG`。
- **c-tab-bar**：折射强度在 `dock-engine.js` 的 `_draw()` 中：`gl.uniform1f(this.u.strength, 4.8 * (1 + 0.10 * lift) * (d.height / 58))`；主题色在 `THEMES` 常量里；运动曲线在 `MOTION` 常量与 `_weigh()` 里。
- **c-slider**：`active-color` 会解析为十六进制 RGB 传入 `u_accent`；尺寸常量在 `slider-engine.js` 顶部（`PAD_X`、`TRACK_H`、`THUMB_REST`、`THUMB_ACTIVE_W/H`），透镜放大 / 折射系数在 `FRAG` 的 `zoom`、`off` 两行。
- 更多扩展方式见[扩展指南](./extending.md)。
