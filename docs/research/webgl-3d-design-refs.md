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


---

## 追加：二次改版——从「环面」转向编辑式产品发布页

用户反馈第一版实验页「布局不好、转转的没啥用、没啥设计感」，并建议多拉几个网站看布局、建模也不必局限于现有组件。于是又从 MUUUUU.ORG 的 WebGL/3D 列表里拉取了 8 个站点源码 / 截图（本地 gitignored `scripts/.site-preview/refs2/`）：

- **Nadnova Studio**（`nadnova.com`）：极简编辑式版式——浅灰 `#ececec` 画布、贯穿页面的细十字网格线、四角微型 mono 标注、中央 3D 黑色哑光雕塑 + 红色刻度圆环、左下超大字标题；服务区是编号 01/02/03 的大行 + 标签 pills，红色仅作点缀。  
- **Farm Minerals**（`farmminerals.com`）：全画幅 3D 产品摄影 + 编辑式营销页——暗绿摄影棚里悬浮药片与圆柱底座、左上超大标题、右侧两行标语、圆角信息卡；滚动到水下场景，产品被水花包裹、背景超大描边文字；产品卡片三列（绿底白字 + 图 + 大段说明）。  
- **OTTO**（`ottoobjects.com`）：日式极简产品页——近白背景、极小号细体导航、居中 3D 花瓶（16 个 canvas / 可交互）、大量留白与细线稿。  
- **Bymonolog**（`bymonolog.com`）：纸张质感底 + 超大无衬线标题占满右侧、左侧短文案与黑色小按钮；项目列表用大图 + 右侧编号 / 标题 / 数据块。  
- **Orgnzm Studio**：巨大黑字标题（顶部）、红色整屏色块 + 超大字、黑白圆角胶囊按钮、细网格。  
- **Zap Energy**：亮黄大色块上放黑色衬线标题，下面全幅工业摄影，编辑式杂志感。  
- `switchblade-awwwards`（已暂停）、`pdgorille`（加载中白屏）未能采样。

**吸收到新版实验页的设计原则**

1. **明确的编辑网格与纸感底色**：`#efeee9` 纸感底 + 四列发丝网格线 + mono 编号 / 细线分隔（Nadnova、Bymonolog）；只用黑、纸白与电光蓝 `#1a55ff` 三种主色。
2. **用「产品发布」替代「转转的展台」**：建模换成 **Cell UI 概念手机**（`build_device.py`）：超椭球钛金属中框、圆角屏幕网格 + 锁屏 UI 贴图、灵动岛、深蓝玻璃背板 + 三摄岛；4 张 4:5 影棚渲染（hero / front / screen 特写 / back）成为整页主角。Hero 直接采用编辑式左右分栏 + 手机画框（Bymonolog 的大字 + Farm Minerals 的产品摄影）。
3. **有意义的滚动**：深色圆角故事区复刻 Ethnocare 的「粘性画面 + 步骤滚动」，左侧手机画框随滚动在三张渲染间交叉淡入（正面 → 锁屏特写 → 背面），右侧 01/02/03 步骤文案淡入；移动端退化为每步内嵌大图。
4. **图录式组件区**：`Every control, a lens.` 2+3+3 共 8 张 4:3 影棚渲染卡（Farm Minerals 产品卡 + Bymonolog 项目列表），悬停放大 / 箭头反色。
5. **可玩的蓝色色块**：整屏电光蓝 Playground（Orgnzm 色块冲击）里放真实可按 / 可拨 / 可拖的按钮、开关、滑块与读数，取代无意义的自动旋转。
6. **收尾**：黑底圆角页脚 `Let's make it liquid.` 与大字收束（Zap Energy / Orgnzm 的大字胆量）。

**新增 / 更新文件**：`scripts/blender/build_device.py`、`studio_common.py`、`assets/{studio-bg.jpg,phone-screen.jpg}`、`make_studio_bg.mjs`、`make_phone_screen.mjs`；`3d/blend/device-kit.blend`、`3d/glb/device-kit.glb`；`site/experiment/assets/device/*.webp`；`site/experiment/{index.html,experiment.css,experiment.js}` 整体重写。

**后续减法**：用户指出手机渲染自带的蓝色摄影棚背景过于抢眼，于是四张手机图全部改为透明底抠像（`build_device.py` 默认 `TRANS=1`：`film_transparent` + 隐藏地面/背景墙，保留屏幕发光、金属反射与高光）；Hero 去掉深蓝画框直接落在纸面上，故事区去掉画框让手机悬浮在深色面板上并加径向蓝色柔光，屏幕特写底部用 CSS mask 渐隐。

**减法续：去掉冗余元信息**：按「做减法」要求，移除 Hero 的 `01 / 03 — FRONT`、`LIVE UI` 角标、悬浮胶囊、`Cell UI on concept hardware · Blender / Cycles`、`40 个原子组件 · 全部零依赖`，以及故事区的 01/02/03 圆点、进度条、`01 / 03` 计数，只保留产品渲染与排版本身。

---

## 第三次迭代：滚动拆解爆炸图（创意 #1）

用户提出「有没有其他的一些想法创意」并确认「都可以加上，不冲突，先来个 1」。七个候选创意：

1. **滚动驱动的手机分层爆炸图**（已实现）：随滚动把手机拆开，每层带标注；点击任意层看隔离特写与材质说明。
2. 全页液态透镜光标（页面内容在透镜中折射放大）。
3. 会「唱歌」的玻璃（Web Audio 合成 + 玻璃振动可视化）。
4. 可交互的手机锁屏（直接操作锁屏上的小组件 / 播放器 / 通知）。
5. 玻璃配置器实验室（实时调折射 / 色散 / 厚度 / 颜色，导出参数）。
6. 液态字体（文字像液体一样融合、拉伸、回弹）。
7. X-Ray 蓝图模式（整页切换成线框 / 剖面蓝图视觉）。

**#1 拆解段的实现（`scripts/blender/build_exploded.py` + `site/experiment/index.html` 的 `#exploded`）**

- **模型分层**：复用 `build_device.build_phone()` 生成的对象，按屏幕玻璃 / 钛金属中框 / 玻璃背板 / 三摄模组四层分类。
- **拆解动画**：非相机层沿局部 Z 轴位移——屏幕 +2.35、中框 0、背板 −2.15、三摄模组 −4.85；三摄模组同时绕局部 Y 轴翻转 180°（露出三枚镜片）并放大 1.38×，最终悬浮在右下，与屏幕 / 中框 / 背板拉开距离。
- **灯光**：在已有影棚基础上加三块对镜头不可见的发射板（冷蓝主光 `FrontSoft`、暖橙 `FrontWarm`、顶光 `FrontTop`，`visible_camera=False`，仍参与反射 / 折射），保证拆开后正面的金属与玻璃仍有细节。
- **相机**：绑定 rig（`RX 58°, RY −40°, RZ −6°`，72mm），按拆解进度 t 在首尾包围盒之间插值相机中心与距离（margin 1.16），全程自动构图不裁切。
- **产出**：`N_FRAMES=40` 帧 `site/experiment/assets/exploded/frame-01..40.webp`（1200×1200 RGBA 透明），4 张隔离层特写 `layers/{screen,frame,back,camera}.webp`（1000×1000 RGBA），以及 `meta.json`（每帧四层包围盒中心投影的归一化锚点）。`PREVIEW=1` 输出 7 个时间点小样，`META_ONLY=1` 只更新 meta，`SKIP_LAYERS=1` 只重渲帧序列。
- **前端交互**（`experiment.js`）：
  - `#exploded` 高 360vh（≤980px 为 300vh），内部 sticky 舞台 `top:68px; height:calc(100vh - 68px)`；滚动进度 `p = clamp(-rect.top / (offsetHeight - vh), 0, 1)`。
  - 画布按 `Math.round(p * 39)` 就近取帧（预加载 40 帧，避免交叉淡化叠影）；`ResizeObserver` + DPR≤2 调整画布像素。
  - p > 0.62 起，四个图上标签按 `meta.json` 锚点插值定位并淡入（偏移：screen [24,−42]、frame [36,−54]、back [26,54]、camera [26,−44]），并随图层移动。
  - 点击图上标签或右侧图层列表（01 屏幕玻璃 / 02 钛金属中框 / 03 玻璃背板 / 04 三摄模组）：进入聚焦态，画布改为居中绘制隔离层特写，列表项高亮，面板滑出深色详情卡（编号 / 标题 / 说明 / 3 行规格）；Esc、关闭按钮、点击画布关闭；滚动超过 0.03 自动退出聚焦。
  - 移动端（≤760px）：隐藏图上标签与规格表，舞台与面板上下堆叠，图层列表 2 列，详情卡紧凑显示。
- **测试**：`scripts/test-site.mjs` 新增 8 项断言（拆解区元素齐全、滚动首尾帧重绘、末尾标签淡入、列表与图上标签聚焦、关闭 / Esc、meta.json 40 帧）。

**续：从「单纯展开」升级为「旋转 + 平移 + 展开 + 放大缩小」**——用户反馈单纯展开不够。于是把拆解段改为完整的镜头编排（全部在 Blender 中真实渲染，非前端 2D 变换）：

| 时间 t | 整机姿态 | 相机 | 图层 |
|---|---|---|---|
| 0 → 0.08 | Ry −24°→−27°、Rx 64°、Rz 10°，手机大特写 | 放大（margin 1.11→1.075） | 合拢，屏幕正对镜头 |
| 0.08 → 0.4 | 自转并压低：Ry →−39°、Rx →58°、Rz →3°，整机向左下平移 | 拉远（margin → 1.20） | 屏幕先分离并开始倾斜，背板随后 |
| 0.4 → 0.62 | 继续转到 Ry ≈−47°、Rz ≈−4° | 拉到最远（margin 1.26） | 屏幕/中框/背板完全分开；三摄模组翻转、放大并下沉到右下 |
| 0.62 → 1.0 | 收尾转到 Ry −60°、Rx 52°、Rz −8° | 推近（margin 1.21 → 1.06） | 各层保持倾斜摆开，三摄模组朝向镜头 |

- 关键实现：`set_pose()` 用关键帧曲线 `key(t, keys)` + `span(t,a,b)` 驱动整机矩阵与各层局部位移/旋转；相机改为 `frame_camera_orbit()`（沿 Z 轴按方位角环绕 + 仰角变化），`fit_bounds(objs, elev, azim)` 按当前姿态的包围盒投影求相机距离，再乘关键帧 margin 实现「放大 → 拉远 → 推近」而全程不裁切；锚点改为每层网格包围盒中心投影，天然跟随旋转与缩放。
- 标签偏移同步微调：screen (26,−46)、frame (42,−56)、back (46,58)、camera (30,−48)，`EX_N = 40`。
- 缓存：`experiment.css/js` 版本升到 `?v=4`。


---

## 第四次迭代：一台手机贯穿全页（滚动接力）

用户提出：「第一页不是有一个手机吗，能不能结合起来，像是一个手机贯穿始终一样——往下滑，第一页的手机刚刚好落到其他页面重叠，然后继续第二页原本的动作」。于是把 Hero / Overview / On Device / Exploded 串成同一台手机的连续旅程（桌面端 ≥981px，移动端与 reduced-motion 回退到原布局）：

- **新的连续序列**（`scripts/blender/build_journey.py`）：30 帧透明底 4:5 序列（1024×1280）从 Hero 同机位起步，依次为 Hero → 正面 3/4 → 推近锁屏特写 → 绕 Y 轴 170° 翻转到背面，13 个姿态参数分段 smoothstep 插值；输出 `site/experiment/assets/journey/frame-01..30.webp`。锁屏特写阶段在画布上用 `destination-out` 线性渐变做底部渐隐（替代旧 CSS mask）。
- **常驻手机舞台**（`#jp` + `#jp-canvas`，`position: fixed; z-index: 40; pointer-events: none`）：所有状态都是 `scrollY` 的纯函数，滚动可逆。以 `offsetTop` 链求各段停靠位文档坐标（注意 sticky 元素自身的 offsetTop/实时 rect 会随吸顶移动，故 story 停靠锚点用非 sticky 的 `.story__grid` 计算 `yDock = top - 94`）；每帧用实时 `getBoundingClientRect` 插值矩形：
  - **Zone A（Hero → 概览停靠）**：`ycHero → ycPark` 之间按 72% 行程从 Hero 原位插值到 Overview 右列 `#jp-park`（4:5，宽 260–380px），旋转 2° → −3°。Overview 文案重组为左列（大标题 + 双栏说明/规格）+ 右列停靠位。
  - **Zone B（停靠 → On Device 落位）**：`ycPark → yDock` 从停靠位插值到 `.story__stack`（sticky top 94px，500×625），同时播放序列 1→11（Hero 姿态 → 正面）；`data-tone` 切到 dark 换暗底投影。
  - **Zone C（On Device 滚动）**：按三个步骤中心位置驱动序列帧 11 / 20 / 30；步骤 3 为真实 3D 翻转。
  - **Zone D（On Device → Exploded 飞行交接）**：`yEx - 0.82vh → yEx` 从故事槽位插值到 `.exploded__stage` 方形舞台，同时绕垂直轴翻转（`scaleX = |cos(πs)|`，侧立瞬间从背面切到拆解 `frame-01`），落位与 `#ex-canvas` 的 frame-01 完全重合；飞行期间给 `.exploded` 加 `.is-awaiting` 隐藏原位画布与光晕，抵达即移除并交接，继续原有 40 帧拆解交互。
- **布局改动**：Hero `.phone-frame` 在 journey 模式下隐藏原位图仅留占位矩形；`.story__stack` 隐藏三张旧图保留槽位与蓝色柔光；Overview 新增右列 `#jp-park`（≤980px 隐藏）；CSS 新增 `.jp` / `.jp__canvas` 与 `body.journey-on` 规则；资源版本 `?v=5`。
- **测试**：`scripts/test-site.mjs` 增至 140 项（新增：Hero 由常驻画布接管、journey 帧可加载、故事步骤 02/03 切到特写与背面帧、离开故事区飞行翻转、抵达拆解舞台交接原位画布、移动端回退不启用）。


---

## 第五次迭代：滚动流畅度优化 + 文案减法

- **性能诊断与修复**：① 手机舞台画布改为固定 1200×1200 元素、只用 `transform: translate3d → rotate → scale → translate(-600,-600)` 定位（纯合成，不改 width/height），移除两个大半径 CSS `drop-shadow`，投影改在画布内用径向渐变绘制；② `onScrollFrame` 先集中读所有矩形再统一写样式，消除强制同步回流；③ 拆解 40 帧 + 4 层特写 + meta 改为接近拆解区懒加载，所有帧 `img.decode()` 预解码；④ 拆解画布用 `exDrawnKey` 只在帧号/聚焦/尺寸变化时重绘，标签改用 transform 定位并去掉 backdrop-filter；⑤ 手机经过顶栏时 `body.journey-cover` 关闭顶栏 backdrop-filter。
- **文案减法**：压缩全页长段落为短句（Hero/Overview/故事三步/拆解/图录/Playground/页脚）。
- 测试 140 项全部通过（journey Hero 断言改为检查 1200px 固定画布 + 无 CSS filter + transform 缩放）。


---

## 第六次迭代：设备家族章节（按真实尺寸图建模的设备进入实验页）

- 将按 Apple 官方尺寸图建模的四台设备接入实验页：新增 `04 — FAMILY / 设备家族` 深色圆角面板（`Measured, not imagined.`），左侧舞台 + 右侧 4 台设备切换 + 规格表 + 正面/背面切换；iPhone 18 Pro Max（163.43 × 77.98 × 8.75 mm）、iPhone Duo（84.10 × 117.80 × 11.30 mm）、MacBook Pro 16（352.93 × 244.23 mm）、Apple Watch 46 mm（40.58 × 46.84 mm）。
- 设计取舍：没有把贯穿全页的概念手机直接替换成真机（需重渲 Hero / 30 帧 On Device / 40 帧拆解约 80 帧，且会丢掉四台设备的多样性），而是让概念手机叙事与真实尺寸设备家族并存——先虚构产品体验，再给真实尺度参照。
- 其余章节顺延为 05 Components / 06 Playground / 07 Footer，导航加「家族」，资源版本 `?v=7`；测试 144 项通过。


---

## 第七次迭代：把重心拉回组件——交互式组件陈列

用户反馈「看这个网站不知道在干啥；可以弄我们的组件，好好设计组件，有多个展示也行」：

- 移除 04 FAMILY（真实设备家族）在页面主流程中的位置（渲染图与建模脚本保留在 `site/experiment/assets/devices/`、`scripts/blender/build_apple_devices.py`），由新的 **`04 — LIBRARY / 组件陈列`**（`40 controls, every state.`）替代，明确网站主旨 = Cell UI 液态玻璃组件库。
- 9 张组件卡同时展示多种形态与状态并全部可交互：Button 8 形态、Switch 5 形态、Slider 3 条可拖、Segmented 大小两套、Search（清空 + ⌘K）、Stepper + 复选 / 单选、Progress 条 + 圆环、Tab Bar 4 项、Tag & Badge / 头像叠放。
- 原组件图录更名 `05 — 3D / 影棚形态`；导航：概览 / 设备 / 拆解 / 组件 / 3D / 试玩；资源版本 `?v=8`；测试 148 项通过。


---

## 第八次迭代：贯穿手机改用真实尺寸的 iPhone 18 Pro Max 模型

用户指出首屏贯穿全页的手机「样子不太对」，要求按 Apple Dimensional Drawings 重新建模：

- `build_device.build_phone()` 委托 `build_apple_devices.build_iphone18()`（真实毫米尺寸，S=0.025 BU/mm），替换掉早期超椭球概念手机；`build_device.py` 仍负责 4 张 1280×1600 影棚透明图与 blend/glb 导出。
- `build_journey.py` 姿态/机位不需改动，直接用新模型重渲 30 帧；`build_exploded.py` 更新图层名单（FrontGlass/Screen/Island、Body/按键/接口、BackGlass、相机台阶与镜头）、旋转支点与相机台阶运动，重渲 40 帧 + 4 张隔离层特写 + meta.json（新锚点：screen 末帧 (0.192,0.625)、frame (0.552,0.522)、back (0.840,0.426)、camera (0.893,0.443)）。
- 页面文案改为 6.9″，资源版本 `?v=9`，图片 URL 带 `?v=9`；测试 148 项通过。
