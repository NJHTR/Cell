# 源码级研究：liquid-glass-react（@ttqtt/liquid-glass-react 0.0.2）

> 研究对象：<https://github.com/Tsdsj/liquid-glass-react>（MIT）· 在线站 <https://tsdsj.github.io/liquid-glass-react/>
> 本地克隆：`D:/xm/refs/liquid-glass-react`（2026-12-30 拉取，shallow clone）。本文逐文件通读源码后整理，用于 Cell UI 的设计与工程吸收，不搬运其代码与素材。

## 1. 定位与两层层级（整套系统的地基）

README 写明 66 个组件分两层：

| 层 | 组件 | 材质 |
|---|---|---|
| 内容层（实色） | Text / Card / List / OutlineView / MaterialView / Divider / Kbd / DisclosureGroup / GroupBox | 实色分组背景或标准材质（ultraThin/thin/regular/thick，只模糊+着色，不折射、无高光边） |
| 操作层（Liquid Glass） | GlassButton / SegmentedControl / Switch / Slider / Stepper / Toolbar / TabBar / Sidebar / NavigationBar / Tabs / Popover / Menu / Sheet / Alert / ActionSheet / Dialog / Toast / Banner / Panel / CommandPalette | 真实玻璃：折射 + 发丝边 + 干净内部 |

三条硬规则（`docs/design-system.md`）：

1. **玻璃不进内容层**；唯一例外是内容层里的「瞬时控件」：滑块旋钮 / 开关拇指只在被操作时抬升为玻璃，静止时是普通白色旋钮。
2. **不要玻璃叠玻璃**：`SharedSurface` context 把容器内的小玻璃标成 `renderer="shared"`（不建自己的 backdrop，只改填充/透明度/描边）；工具栏用 `ToolbarGroup` 共享同一块玻璃。
3. **克制使用**：风格——不是大小——标记主操作，一屏最多一个 `glassProminent`（开发模式会 `warnOnce` 检查）。

## 2. 四层架构与目录

```text
src/tokens/index.ts      类型、材质参数表、密度、动效时长、文字样式、层级带
src/core/                geometry（SDF + 位移图）、browser（Canvas→PNG data URL + LRU 缓存 + 能力检测）、
                         cache（BoundedCache 24 条 / 8MiB 估算）、spring（阻尼弹簧积分器）、concentric（同心圆角）
src/styles/tokens.css    676 行 CSS 变量（浅/深/增强对比度 + 动态字号 + 桌面度量 + 命中区）
src/styles/components.css 2021 行组件样式（lg- 命名空间）
src/react/system/        provider、material(useGlassSurface)、surface、backdrop、fusion、pull、focus、
                         overflow、shortcut、leave、warn、strings、icon、size-class 等 17 个模块
src/react/{content,controls,fields,navigation,overlays,layout}/  66 个组件
site/                   React 文档站（Vite）：AlpineScene 矢量场景、Demo/DemoCard/KnobPanel、catalog 数据
tests/                  core 单元（82）· SSR（7）· 浏览器 462 + 15 + 18（跨引擎）
```

## 3. 设计令牌（`tokens.css` + `tokens/index.ts`）

- **主题按元素声明**：Provider 在每个表面写 `data-lg-theme="light|dark"`（不用 `color-scheme`/`light-dark()`，以便浅色页面里放深色工具栏）。
- **系统色 12 色** × 浅/深/**增强对比度**三套取值（媒体查询与 `data-lg-contrast` 两份声明逐字一致，由 `stylesheet.test.mjs` 静态断言）；gray1–6；语义标签 `--lg-label(-secondary/-tertiary/-quaternary)`、`--lg-separator`、`--lg-fill`(1–4)、`--lg-bg`(1–3)/`--lg-bg-grouped`。
- **强调色的三个角色拆开**：
  - `--lg-accent` 是品牌色，只用于**图形**（焦点环、滑块填充、单选点、进度条，门槛 3:1）；
  - `--lg-accent-fill = color-mix(in srgb, var(--lg-accent) 82%, #000)` 是白字压在上面的**底色**（实测 3.52:1 → 4.98:1）；`--lg-red-fill` 同理；
  - `--lg-ink-toward` / `--lg-ink-amount` 是「把系统色当文字」的**配方**（`color-mix(...)` 在使用处混合，才能跟随组件自身的 `tint`）。
- **iOS 文本样式表**：11 档（largeTitle 34/41/+.012em → caption2 11/13/+.006em），字号/行高/字距成套定义；`--lg-text-scale` 单一倍率实现 Dynamic Type（xs .824 → ax5 3.118）；11px 是可读下限；`letter-spacing: normal` 用于 `:lang(zh/ja/ko)`（负字距是拉丁文设计）。
- **密度与两套度量**：`densityTokens` comfortable 44 / compact 36（桌面经 `(pointer: fine) and (min-width: 768px)` 降为 36 / 32；`platform` 可双向覆盖）；**度量全由 CSS 决定**（写进 `--lg-height-*`），JS 只做参考，避免 SSR 水合重排。命中区下限随指针：触摸 44（HIG），指针 24（WCAG 2.2），`--lg-hit-width` 仅粗指针横向扩展。
- **形状三类**：固定半径 xs6/s10/m14/l20/xl26/xxl34、sheet38、window24；胶囊 = 高度/2；**同心 = 容器圆角 − 内边距**（`concentricRadius()` + `--lg-radius-container` / `--lg-concentric-inset`，`Concentric` 组件在 CSS 里计算，超过最大值会「掐角」、过小「喇叭口」）。
- **动效**：press 90ms / release 220ms / layout 280ms / spring 520ms / overlay 360ms / exit 220ms（`EXIT_MS` 与 `--lg-duration-exit` 由测试断言相等）；三条由阻尼振子采样的 `linear()` 弹簧曲线（spring / soft / bouncy）；`@property` 注册 `--lg-light-angle`、`--lg-shift-*`、`--lg-stretch-*`、`--lg-slot-*` 等以便过渡；尺寸类在 768px 切 `--lg-margin` 16→20。

## 4. 材质引擎（`useGlassSurface` + core）

### 4.1 尺寸 × 材质的光学参数（`materialTokens`）

| | regular.small | regular.large | clear.small | clear.large |
|---|---|---|---|---|
| blur | 14 | 40 | 1.5 | 6 |
| saturation | 1.15 | 1.3 | 1.08 | 1.12 |
| refraction(scale, ≤64) | 18 | 26 | 32 | 40 |
| edge（折射影响带） | 16 | 22 | 18 | 24 |

- **小玻璃随背景明暗翻转**（`size="small"` 且 `tone` 已知时外观取 tone）；**大玻璃不翻转**（否则内容滚过侧栏/Sheet 时整块面板闪动），且更厚（浅 .86 / 深 .90 不透明度）、阴影更深。**`clear` 在 `tone="mixed"`（未声明）自动降级为 `regular`**，`clear` 压在亮背景（tone=light）时叠加 35% 黑色暗化层。
- **背景色调由调用方声明而非采样**：`GlassBackdrop tone="light|dark|mixed"` / `backdropTone`，context 向下继承；不做 DOM 截屏或跨源像素读取。

### 4.2 SVG 位移折射管线（Chromium 真折射）

```text
尺寸 + 圆角 + edge → 圆角矩形 SDF（roundedRectDistance）
→ 内侧 edge 带内取法线差分（±0.25px）→ weight = (1 - (-d/edge))² 平方衰减
→ R = 127.5 + nx*weight*127.5, G = 127.5 + ny*weight*127.5（中心 128/128 中性）
→ 限制分辨率（balanced 256 / high 512，总像素 ≤131072，宽高 ≤16384）
→ Canvas putImageData → toDataURL('image/png') → LRU 缓存（24 条 / 8MiB 预算，key=宽:高:圆角:edge:分辨率）
→ ResizeObserver → rAF 合并更新 → 仅在尺寸/几何变化时重生成
→ SVG <filter filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    feOffset(SourceGraphic) → feImage(位移图) → feDisplacementMap(in=softened, in2=geometry,
      xChannelSelector=R, yChannelSelector=G, scale=refraction)
→ CSS: backdrop-filter: blur(spec.blur/2) url("#id") saturate() contrast(1.05)
   （模糊放在 CSS 链的第一个函数：不认 url() 的引擎仍得到真磨砂而非透明洞）
→ 装饰层 span.lg-decoration > .lg-backdrop + .lg-tint + .lg-rim + .lg-glow；前景内容在 .lg-content（不被滤镜扭曲）
```

- **色散 `chroma`**：三条通道分别位移（CHROMA_SPREAD = 1.09 / 1 / 0.91），各用 `feColorMatrix` 取单通道后 `feBlend screen` 合回，成本约 3 倍，只给少量 hero 控件。
- **按下透镜加深**：`scale` 用弹簧从 strength 驱动到 `min(64, strength*1.6+6)`，只改 `scale` 属性，不重建位移图；键盘 Enter/Space 同样触发 `data-pressed`。
- **动态光照（无 JS 逐帧样式）**：`pointermove` 合并到 rAF 写 `--lg-light-x/y` 与 `--lg-light-angle`（注意 atan2 跨 360° 时用连续 turns 计数，避免高光「绕圈」）；`.lg-rim` 用 `conic-gradient(from angle, rim-hi, rim-lo 34%, rim-lo 66%, rim-hi)` 以 `mask-composite: xor` 只露出 1px 边框——高光是「一段会绕轮廓行进的光」，不是顶部渐变；`.lg-glow` 是径向指针光斑；`::after` 是按压闪光；`data-lit` 控制出入场。
- **能力检测陷阱**：`CSS.supports('backdrop-filter','url(#x)')` 在 Chromium/WebKit/Gecko 均为 true，所以语法检测不能证明渲染正确；默认 `auto → CSS`，`enableSvgAuto` 才升级 SVG；SSR/首帧输出可读 CSS，测量后增强。

### 4.3 交互物理

- **`pull.ts`（拖拽/拉伸编排）**：pointerdown 后移动超过 4px 才进入拖拽（`threshold`），低于阈值时不写任何属性、不打断正在跑的过渡、点击仍是点击；`takeOver` 瞬间先读一次元素中心再加 `data-pulling`（该属性把 transform 移出 transition 列表）再读一次，把差值 `ex/ey` 作为「识别器吃掉的位移」在后续帧按 50ms 常数追回，避免起手跳变；`band()` 在 `range` 内 1:1、出界用 `d*limit/(limit+|d|)` 橡皮筋；速度与阻力喂给形变 `CAP=.26`，`saturate(t)=t/(1+t)`；`--lg-stretch-gain` 触摸 1 / 指针 0.55；每帧 rAF 读写分离。
- **`fusion.tsx`（液滴融合）**：共享表面下用 aria-hidden 的 3 个 blob + SVG `feGaussianBlur 7 + feColorMatrix alpha slope 22 intercept -9`（goo）在选中项被拖向邻居时让两者长出桥接；`EDGE=1.6`（alpha 阈值等效 0.23×blur 的内缩）、`REACH=11 GATE=40 LEAN=4 SWELL=.04`；选中透镜模式（下拉切换）还画「上一格的塌缩拖尾」；goo 层与元素自身 CSS 用 `--lg-fusion-fade` 交叉淡出 200ms 交接；减少动效/降低透明度/增强对比/强制颜色时整层不渲染、循环不启动。
- **`segmented.tsx` / `tabs.tsx` / `tab-bar.tsx`**：`useSelectionLens` 测选中项 offsetLeft/Top/Width/Height 写 `--lg-slot-x/y` 与宽高（首次放置先关 transition → 强制布局 → 恢复）；`usePull` 把透镜当拖拽目标：只有按住「当前选中项」才能拖走（按未选中项是点击），`range=trackSpan()`（不出轨道），拖动中 `elementAt()` 取指针下的分段并**实时切换选中**；`lensOrigin()` 用包围盒中心减去当前 `--lg-shift-*` 得到槽位中心。
- **`switch.tsx`**：`usePull` 拖拇指与轨道，`grab` 区域为整个 label；拖动阈值 6px；松手按方向决定开关并抑制随后的合成 click；轨道随拖动微微位移（`--lg-shift-x * .12`）；`range` 为剩余行程，出界橡皮筋。
- **`slider.tsx`**：真实 `<input type="range">` 负责键盘/表单/aria-valuetext；视觉层 `.lg-slider-track`（6px，fill 用 `scaleX(--lg-progress)`）+ `.lg-slider-lens`（26px 白色旋钮，静止无玻璃）；按住/聚焦时 `--lg-scale:1.22`、背景透明露出内部 `.lg-decoration` 玻璃层并点亮 glow；轨道在按下时 `scaleY(1.35)`；shared 表面旋钮保持白底（没有自己的玻璃层）；支持 marks（`>20` 步自动不画并开发告警）。
- **`stepper.tsx`**：按住 400ms 后每 90ms 连发（用 ref 读最新值避免闭包陈旧），到边界自动停；Shift ×10；`<output aria-live="off">`。
- **`page-control.tsx`**：拖拽沿胶囊按几何比例取页（不命中测试小点）；键盘方向键/Home/End；点的中心距 ≥24px 以满足 WCAG 2.2 间距豁免。
- **`sheet.tsx`**：detent medium(.5)/large(.94)；整块面板可拖（不仅是抓手），但**滚动内容在顶部且方向朝可去之处**才 claim（`claim(dy)`）；6px slop 后才认作纵向；`--lg-sheet-offset` 百分比，松手最近 detent 弹簧（stiffness 260 damping 26），低于最小 detent×0.6 关闭；≥.9 全高时变不透明并贴边（`data-full`）；桌面平台（`resolvedPlatform==='desktop'`）切成居中卡片形态，从上方落入。
- **`navigation-stack.tsx` / `split-view.tsx`**：compact(<768px) 时 SplitView 折叠成 NavigationStack；push/pop 焦点移到新 `<main>`；返回按钮写上一页标题（`aria-label="Back to 上一页"`）；`clip` 而非 `hidden` 裁剪位移动画；分栏宽度可用分隔线拖（Shift 40 / 方向 8 / Home/End / 双击复位），拖时无过渡、显隐切换才过渡（`useToggling`），`max` 被实际可用宽度收紧。

## 5. 浮层与无障碍

- **原生顶层机制**：Popover / Menu / ActionSheet / Tooltip 用 `popover="auto|manual"`（ContextMenu 用 manual 避免 pointerup 自关）；Dialog / Alert / Sheet / CommandPalette 用 `<dialog>.showModal()`；不引入 React Portal，组件留在原树。
- **锚点定位 `anchor.tsx`**：`usePopover` 在 `showPopover()` **之前**预测 `data-placement`（`@starting-style` 在元素从 display:none 变可见的那一刻读取，之后再写太晚）；`position()` 算左右避让、上下翻转、把触发器中心投影到面板得到 `--lg-origin-x/y`（从触发控件里长出来）；ResizeObserver + scroll capture + resize 合并到 rAF；菜单打开聚焦「当前选中的 menuitemradio」或首个可用项，`focusOnOpen` 先标 `data-lg-autofocus`（抑制被程序聚焦的字段的焦点环，直到第一次 Tab/blur）。
- **`modal.ts` `useModalDialog`**：记住触发前焦点 → showModal → 标记自动聚焦 → 引用计数锁 body 滚动 → 关闭时 close、解锁、把焦点还给 trigger。
- **菜单键盘模型 `menuKeyboard`**：上下循环、Home/End、type-ahead（700ms 窗口，从当前项之后绕回）、Escape 关闭回焦、Tab 关闭；`MenuBar` 打开后指针横移或方向键「一次走一个菜单」且过滤合成 pointermove；Option 就地替换菜单项为 alternate（keydown/keyup/blur 同步 altKey）。
- **CommandPalette**：combobox + listbox + `aria-activedescendant` 虚拟焦点（焦点永不离开输入框）；两个 `useShortcut`（外部开、scope 内关）；`filter` 默认每个词都要命中 label/group/detail/keywords；`pointerdown preventDefault` 保留焦点；Tab 原地不动防焦点掉到 body；不存历史。
- **ToastProvider**：`useLeave` 让退场先播 220ms（`data-leaving`、`forwards`），所有退出路径统一；Escape 关最新；悬停/聚焦暂停计时；上限 3 条；`action` 撤销按钮让可逆操作绕过确认框；色调由图标+颜色双载体。
- **可访问性**：`prefers-reduced-motion` / `prefers-reduced-transparency` / `prefers-contrast: more` / `forced-colors` 都有 CSS 规则，并由 Provider 把显式设置同步到 `<html>` 的 `data-lg-motion/transparency/contrast`（只最外层写，卸载恢复而不是清空）；`GlassStrings` 文案表（三级优先：组件 prop > strings > 英文默认）解决读屏专属标签；开发模式 `warnOnce` 检查：玻璃叠玻璃、clear 无 tone、一屏两个主操作、tint 对比度（解析 rgb/color(srgb) 与合成背景量 WCAG）、图标文字混用工具栏组、菜单项过少、滑块 marks 过密、RadioGroup >5 等。

## 6. 文档站（site/）

- `site/src/scene.tsx`：**手写 SVG 阿尔卑斯湖山场景**（山脊、倒影 `scale(1,-.92)` + `feTurbulence/feDisplacementMap` 波纹滤镜、松树带、湖面高光条）——既做演示媒体背景，也让折射「有边可弯」。
- `Demo`：每个示例有 `backdrop: plain|media|both`（只有浮层与玻璃控件可在照片上切换）；页级 `DemoSettings` 统一控制「纯色/图片背景」与「浅色/深色外观」，并用 `GlassBackdrop tone` 告诉玻璃背后明暗。
- `DemoCard`：标题/说明 → 舞台 →（可调示例）`KnobPanel`（用库自己的 Form/FormRow/GlassSwitch/Picker/GlassStepper/Slider/TextField 搭成，调整后「恢复示例原样」）→「显示代码/收起代码」折叠代码块；**代码块由当前 knob 值实时生成**（`code: string | (knobs) => string`），保证「看到的 = 代码写的」。
- 页面结构：`ComponentPage` 左侧内容 + 右侧 sticky「本页内容」outline（IntersectionObserver 高亮）；顶部「何时使用」卡片、可复制 import 行；底部相关组件、源码/问题链接；窄屏 outline 变成自身 GlassMenu；⌘K 搜索命令面板可搜组件/属性/示例。
- 校验：`scripts/check-props.mjs` 用 TypeScript checker 把每个 `*Props` 接口与 catalog 手写属性表逐项比对，缺一即 **构建失败**；并强制每页 ≥3 示例、恰好 1 个可调、浮层组至少 1 个可切照片背景、related 不死链。
- 对比度：`scripts/measure-contrast.mjs` 隐藏字形 → 截图 → 页面内解码 PNG 取中位/5%–95% 亮度，从**合成后的像素**量文字对比度（三引擎最差 7.83:1）。

## 7. 工程与测试纪律

- `pnpm check` = typecheck → build → core 单元（82）→ SSR（7，导入 dist/）→ build:site → 品牌 Chrome（462）→ dev 模式告警（15）→ WebKit/Firefox 退化（18）。
- 核心单测覆盖 SDF 方向/中性值、非法输入拒绝、贴图预算、LRU 字节记账、弹簧收敛/过冲/大 dt 钳制、同心圆角边界，以及样式表静态规则（hover 必须带 `@media (hover:hover)`、颜色必须来自 token、禁止 `will-change`、两份增强对比度调色板逐字一致、`EXIT_MS` 与 token 相等）。
- 浏览器测试大量使用「量像素/量几何」而非查类名：命中区用 `elementFromPoint` 四角探测；焦点环看截图里有没有那个颜色；拖拽看 `getAnimations()` 是否被打断；减少动效看是否真的无动画；隐藏折叠内容用 `checkVisibility()`/可聚焦性而非样式。
- `docs/known-limitations.md` 与 `reports/verification.md` 明确列出未验证项（读屏真机、触控真机、低端 GPU、Windows 等），不把 rAF 间隔当 GPU 性能。

## 8. Cell UI 的吸收映射

### v0.5.0 已落地（本次）

| 吸收点 | 在 Cell UI 的落点 |
|---|---|
| 可拖动分段控件（1:1 跟手、跨段即选中、弹性吸附） | 新组件 `c-segmented`（微信小程序触摸实现，等分轨道 % 定位透镜，无测量依赖） |
| 开关可拖动甩动 + 按压横向拉长 | `c-switch`：触摸拖动跟手、两端 4px 橡皮筋、松手按位置决定状态并抑制合成 click |
| 步进器按住连发 | `c-stepper`：420ms 后每 90ms 一步，到边界自动停 |
| 减少动效系统偏好 | `base.wxss` 增加 `@media (prefers-reduced-motion: reduce)` 全局关闭过渡/动画 |
| 选中透镜 / 内凹轨道 token | 新增 `--cell-seg-well` / `--cell-seg-lens-*`（浅/深两套） |
| 文档站演示外观 + 纯色/图片背景切换 | `site/` 组件页顶部「演示外观 浅色/深色」「演示背景 纯色/图片」全局切换，作用于全部预览舞台 |
| 本页目录 outline + 滚动高亮 | `site/` 组件页右侧 sticky「本页内容」+ IntersectionObserver |
| ⌘K / Ctrl+K 命令面板 | `site/` 站内搜索：组件 / 示例 / 属性，键盘上下/回车/Esc，跳转并定位锚点 |
| 代码块复制 + 属性表来源 | `site/` 代码块「复制」按钮 |
| 测试与文档纪律 | `scripts/test-site.mjs` 增补分段、外观/背景、outline、命令面板、复制等用例 |

### 下一步（未在本批实现，按价值排序）

1. **材质分层与 tone 声明**：给 Cell 组件引入 `size="small|large"`、`material="regular|clear"`、`tone="light|dark|mixed"`（小玻璃随背景翻转、大玻璃不翻转；未声明时 clear 降级 regular），并把 Card / Table / List 设为内容层（可选 `glass` 兼容旧行为）。
2. **真实边缘折射（Web 展示站）**：把 `core/geometry.ts` 的 SDF 位移图流程移植为 `site/refraction.js`，Chromium 上为预览玻璃加 `backdrop-filter: blur(...) url(#id) saturate(...)`，其他引擎自然退化。
3. **液滴融合与透镜拖尾**：小程序端无 SVG filter，可在 WebGL 引擎（Dock / Segmented）着色器里做 metaball 融合；展示站可用 goo SVG 层复刻。
4. **Sheet detent 拖动 / 抽屉手势**：`c-drawer` / `c-popup` 支持拖拽关闭与多档高度。
5. **ScrollEdge / Toolbar 组 / PageControl / Kbd / Banner / CommandPalette（小程序版）** 等剩余组件族。
6. **无障碍与工程闸门**：小程序字段 `aria-*` 补全、列表组件读屏语义、token 来源静态检查、对比度从渲染像素测量脚本。

> 许可提示：liquid-glass-react 为 MIT；其设计参数与交互思路可借鉴，若直接复制源码需保留 MIT 版权与许可声明，且不得使用 Apple 字体 / SF Symbols / 壁纸素材（Cell 当前素材均为自绘/自备）。
