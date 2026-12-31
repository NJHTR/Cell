# 三份 WebGL / CSS 3D 参考站点拆解笔记

日期：2026-12-31
用途：为 Cell UI「实验场 01」独立实验页（`site/experiment/`）做设计研究。参考站的 HTML / CSS / JS 下载在本地 `scripts/.site-preview/refs/`（已 gitignore，仅作研究，不随仓库分发），页面截图在同目录 `shot-*.png`。实验页的文案、视觉、3D 资产全部为 Cell UI 原创，不复制参考站品牌、图片与代码。

---

## 1. MUUUUU.ORG — WebGL 与 3D 分类页（设计案例索引）
`https://muuuuu.org/zh/category/interaction/webgl-3d`

- 性质：WordPress 主题 `muuuuuuorg` 的编辑式案例画廊，本分类收录 634 个 WebGL / 3D 网站；列表本身几乎不用 WebGL，靠排版与内容组织取胜。
- 版式：`#f1f2f4` 浅灰画布 + 左侧固定 `#2a5e72` 深青竖轨（竖排「浏览合集」）+ 细虚线分隔；主内容最大宽 `110rem`；4 列等宽卡片（`--col: 4`、`--gap: 2.5rem`），缩略图 16:10 圆角 5px；标题 + 日期 + 作者/制作公司下划线链接；留白很大（标题区上方近 200px）。
- 悬停预览（`muuuuuu-hover-preview-pilot/card.js`）：鼠标进入卡片前 24ms 开始在卡片内插入 muted / playsInline 的 `<video>`，播放录屏；指针移动时先预加载指针周围 160px 范围内相邻卡片的视频；滚动后延迟 100ms 才重新启动；检测 `(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)` 与 `navigator.connection`（save-data / 2g / 3g）自动降级；`IntersectionObserver` 离开视口即停。整个脚本 7.6KB，无依赖。
- 案例列表里的当前趋势（缩略图可见）：超大字号主标题（Luke Baffait、Maksym、Mr.BLACK）、产品 3D 模型居中压在巨字上（Ethnocare）、高饱和 CG / 流体渲染（Monex、FREEDOM）、银灰渐变产品特写（Farm Minerals）、强对比色块（Zap Energy、Brand Festival 2026）、满屏 3D 场景（MontBlanc、Design to envision）。
- 页面 JS 另有 `script.js`（229KB，主题交互/懒加载/筛选）与 `style.css`（106KB，utility 排版类）。可借鉴的是**信息层级与留白**，不是具体样式。

## 2. Ethnocare — 3D 产品叙事
`https://ethnocare.ca/`

- 技术栈：Shopify 主题 + 自研 bundle `app.js`（约 1.1MB）。内含 Three.js（`WebGLRenderer` / `WebGL1Renderer` / `GLTFLoader` / `MeshPhysicalMaterial` / `VideoTexture` / `ShaderMaterial`）、GSAP + `ScrollTrigger`、`SplitText`、Locomotive Scroll（内部跑 Lenis，`lenisOptions: { wheelMultiplier: 1.6 }`，`history.scrollRestoration = 'manual'`）。`data-scroll-*` 属性驱动滚动进度（`data-scroll-module-progress`、`data-scroll-event-progress`、`data-scroll-call`）。
- 首屏：`.c-hero.-overlay` + `.c-hero_sticky` 粘性舞台；巨型全宽标题 `OVERLAY™` 在底层，3D 产品居中悬浮压在字上；顶部细导航（ETHNOCARE / Overlay / Underlay / Accessories / About / Academy / Support & Reimbursement / Menu）；右下角常驻白色圆角 Discover 卡片。黑 `#000` + 白 + 深蓝 `#020B44` 三色。
- 滚动叙事：`c-images-sequence`（`progressSequenceVideo / Enter / Leave` 事件）用 Canvas 做滚动逐帧图像序列：按 `IMAGES_BY_FOLD` 分批加载、预取、`requestAnimationFrame` 限帧 60fps、主题分层、步骤提示 `[data-step]`；同时用 Three.js + GLB + 物理材质做可交互产品渲染。
- 章节：巨大的 `STEP 01`（无衬线超粗）占左半屏，右侧一张略倾斜的圆角照片卡（白底、轻微旋转 + 大阴影），图下小字说明；底部胶囊 Tab（Transtibial / Transfemoral）；后续大数字（No.1、18.1% 等）+ 大标题、细分隔线、极少装饰。
- 字体：HelveticaNowDisplay（Regular/Bold）+ PPMonumentExtended-Bold；大标题紧字距、行高压到 .85 左右；小字用短句、大量黑色留白。
- 可借鉴：**黑底巨字 + 3D 产品居中**的强反差首屏；**编号章节 + 倾斜产品卡**的节奏；把一组技术参数（IOR / ROUGHNESS）做成等宽小字规格表。

## 3. BOY redesign — 横滨银行 IT 招聘站（纯 CSS 3D 环形）
`https://redesign.boy.co.jp/`

- 不依赖 WebGL：核心是 `common/css/css3d.css`（5KB）+ `common/js/css3d.js`（2.2KB）+ Lenis 平滑滚动 + jQuery `lib.js` / `common.js`。
- 首屏：白底 + 巨型黑色无衬线 `REDESIGN BANKING`（紧字距、几乎满宽），下方浅蓝渐变大圆角容器；中央手机 + 一圈**圆柱形照片墙**：8 个 `.css3d-circle__item` 用 `rotateZ(45° × n)` 围成圆环；每张图 `.css3d-circle__img` 经 `rotateX(90deg) rotateY(180deg - angle/2)` 立在圆环面上；每张图内部再嵌套 5 层 div（`left: 95%`、`rotateY(angle/5.6)`、`transform-origin: center left`）把平面切成 21% 宽的弧形条，拼出真实圆柱曲面；两端用 border-radius 收边。
- 动画（`css3d.js`）：`_circleRotation` 按帧累加（`duration = dt * 0.012`，`rotate` 0→360° 循环）持续旋转环面；滚动时 `rotateX` 从 -110° 收到 -90°（越滚越平视）；手机 `rotateY` 150°→450°、`scale` 1.1→0.9、`left` 位移；`#city` 另有一个 3D 旋转地图（`rotateX(235deg) rotateY(-180deg) rotateZ(...)` + pin 反向旋转）保证文字始终朝向相机。
- 首屏下方：`.css3d-layer` 用 `nth-of-type` 的 `translateZ`（`--css3d-layer-margin: 1.2px` 逐层递增）做出**按深度分层的图片**，配合滚动视差产生立体感；多张浅蓝渐变、44px 大圆角的卡片像纸一样叠压（负 margin 叠层），每张卡片配浮起的 3D 设备图（MacBook / 手机）与巨大数字 `No.1`、`18.1%`、`24%`、`100%`。
- 视觉语言：白 + 浅蓝 `#e8f1fd` 渐变、深蓝按钮 `#005bac`、超大无衬线标题、圆角卡片 + 柔和阴影、极简图标线稿；Lenis 提供惯性滚动，滚动速度感由 CSS3D 位移放大。
- 可借鉴：**不用 WebGL 也能做出 3D 环面**；圆环 + 中心主体的构图；厚圆角浅色系叠层卡片；超大字头的字号胆量。

---

## 实验页的对应设计（site/experiment/）

| 参考点 | 实验页落地 |
|---|---|
| BOY：CSS 3D 圆环 | Hero `.ring-stage`：8 张切掉透明边的 3D 部件渲染卡绕 Y 轴排成圆环，`perspective: 1300px` + `preserve-3d`，卡片始终朝向相机（billboard）；自动慢转 + 拖动惯性 + 方向键 + 滚动联动（滚动多转 110°）；按正面程度做景深透明度，背面只剩虚影 |
| Ethnocare：巨字 + 3D 主体 | 双层 `LIQUID / GLASS™` 巨字 + Instrument Serif 斜体手写句 `see through everything`；中央 `hero-kit.webp` 浮在环面前方；黑底 `#05070c` + 蓝光 + 胶片噪点 |
| Ethnocare / BOY：编号章节与圆角卡片 | 「01 — ANATOMY / 剖面」三章：巨号描边数字 01/02/03 + 倾斜圆角产品卡（浅蓝 / 暖白 / 淡紫渐变 + 同心环底纹）+ 规格表；卡内嵌真实可点的迷你按钮、玻璃开关、可拖动滑块；卡片与数字随滚动做反向视差 |
| MUUUUU：编辑式索引 | 「02 — INDEX / 索引」左侧深蓝竖向粘性轨 `组件索引 · INDEX`，`#e9ecf1` 灰底 + 4 列 16:11 圆角缩略图、8 张精选卡、分类胶囊筛选、悬停 LIVE 标记与纯 CSS 微场景预览（按钮上浮、搜索框聚焦光标、开关滑动、滑块推进、进度条生长、弹窗上浮、Dock 指示器滑动、透镜放大） |
| 参考站共有的收尾 | 描边大字 Marquee + 黑底圆角叠压页脚 `CELL·UI`、链接与参考说明 |

独立页不改变主站首页（v0.9.2）的任何渲染；字体 Inter Tight 与 Instrument Serif 为 SIL OFL 开源字体，自托管在 `site/experiment/fonts/`；首版 3D 图片来自 `site/assets/3d/*.webp`（按透明像素包围盒裁剪后放在 `site/experiment/assets/`）；该版本被反馈偏丑后已整体替换为下文重做的 `studio-kit` 影棚渲染（`site/experiment/assets/studio/`）。


---

## 追加：3D 资产重做（影棚级建模与渲染）

首版实验页沿用了旧的简单图元渲染，被指出「丑、需要好好建模」，于是重做了 Blender 管线：

- **建模**（`scripts/blender/studio_common.py` + `build_studio_kit.py`）：用**超椭球（superquadric）鹅卵石体**取代低段数倒角盒子——`superquad(a,b,c,e1,e2)` 通过两个指数控制方圆与厚度圆弧，得到连续光滑的果冻体玻璃壳；配合磨砂玻璃内嵌胶囊、3D 浮雕文字（Segoe UI Bold → mesh，「Continue」）、曲边四角星（厚倒角）、放大镜（圆环 + 手柄）、Dock 小图标与铬制星标、球形陶瓷旋钮、蓝色玻璃填充与刻度点。
- **材质**：Principled BSDF（Transmission 1.0、IOR 1.48–1.50、Coat 0.9、Thin Film 110–180nm）+ Volume Absorption 体积吸收（清玻淡蓝、蓝玻深蓝、青玻青绿）；磨砂标签用高粗糙度 + 约 40% 透射 + 微自发光；陶瓷旋钮高光清漆；镀铬小星标。
- **影棚**：
  - 80×80 深色高光地面（Metallic 0.55 / Roughness 0.22）铺满画面并倒映物体；镜头俯视 27–34° 时地面无缝充当背景，避免地平线接缝。
  - 渐变背景墙 `scripts/blender/assets/studio-bg.jpg`（1600×1000 手绘蓝 / 紫 / 暖橙光斑 + 颗粒 + 暗角）**对镜头隐藏**，只参与地面反射与玻璃折射——既保留深邃渐变，又不会出现硬边光斑；放在 y=40 的远处，保证俯视广角下所有地面反射光线都能采样到。
  - 条形柔光箱（左侧主条 / 顶部条 / 右侧补光条）+ 冷暖轮廓条灯 + 低强度大圆盘柔光：玻璃大面上的反射由「整块白椭圆」变为细长高光线条；配合圆盘柔光只留柔和渐变。隐藏的彩色光板用 Light Path 对镜头与反射隐藏，仅参与透射折射。
  - 色彩管理改用 **Khronos PBR Neutral**（保留饱和色、不过度压暗高光），景深 f/4 + Compositor Fog Glow 泛光。
- **产出**：`switch / button / slider / lens / emblem / panel / dock / search` 8 个单件 + `hero` 组合（1760×1320，224 samples），保存在 `site/experiment/assets/studio/*.webp`；同时保存 `3d/blend/studio-kit.blend` 与 `3d/glb/studio-kit.glb`。
- **页面重构**：Hero 环面卡从透明小图改为全幅影棚照片卡（底部渐变压暗 + 白字标签），中央主视觉改为圆角影棚画框；剖面章节卡改为深色产品卡 + 底部可交互控件（白色按钮 / 玻璃开关 / 滑块）；索引里的液态玻璃卡直接使用透镜影棚图。
