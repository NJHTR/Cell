# 更新日志

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 新增独立实验页 `site/experiment/`（实验场 01）：编辑式产品发布页 + 概念手机 3D 建模

拉取并拆解了更多参考站（首轮：MUUUUU.ORG、Ethnocare、BOY redesign；二轮：Nadnova Studio、Farm Minerals、Bymonolog、OTTO、Orgnzm、Zap Energy；研究笔记见 `docs/research/webgl-3d-design-refs.md`，原始源码只保存在本地 gitignore 的 `scripts/.site-preview/refs*`），在不改动主站首页（v0.9.2）的前提下把独立实验页 `/experiment/` 整体重做为「概念设备发布站」：

- **编辑式版式**：纸感底 `#efeee9` + 四列细网格线 + 顶部固定纸感导航；超大字重 Inter Tight 搭配 Instrument Serif 斜体与 Geist Mono 编号；电光蓝 `#1a55ff` 跑马灯与 Playground 色块；深色圆角故事区与页脚叠层。彻底移除之前「转转的」CSS 3D 环形展台。
- **新 3D 建模：Cell UI 概念手机**（`scripts/blender/build_device.py`）：超椭球扁平钛金属中框、圆角平面屏幕网格（带 UV 映射 `phone-screen.jpg` 发光贴图 + 玻璃清漆反射）、灵动岛、深蓝玻璃背板、三摄玻璃岛 + 金属镜环 + 镜头芯、闪光灯 / LiDAR、四枚侧键；输出 `site/experiment/assets/device/{phone-hero,phone-front,phone-screen,phone-back}.webp`（1280×1600）并保存 `3d/blend/device-kit.blend`、`3d/glb/device-kit.glb`；锁屏 UI 由 `scripts/blender/make_phone_screen.mjs` 生成（时钟、天气 / 音乐小组件、播放器、日程与圆环电量）。
- **减法：手机透明抠像**：四张手机渲染改为 RGBA 透明底（`film_transparent` + 隐藏地面 / 背景墙，保留屏幕发光与金属反射）；Hero 去掉深蓝画框，手机直接落在纸面并带柔和投影与轻微浮动；设备滚动叙事去掉画框与底板，正面 / 背面悬浮在深色面板上并加蓝色径向柔光，屏幕特写底部渐隐；移动端同样使用透明抠像。
- **页面结构**：
  - Hero：左侧超大标题 `Liquid glass, in hand.` + 中文导语与双按钮；右侧 4:5 手机主视觉（透明抠像、倾斜 2°、蓝光晕、柔和投影与轻微浮动）；底部四列数据条。
  - 01 Overview：`A design system you can see through.` 大标题 + 左侧说明与规格表、右列预留给停靠的手机。
  - 02 On Device / 滚动叙事：深色圆角大面板内左侧粘性透明手机，由 30 帧连续序列驱动——正面 → 推近锁屏特写（底部渐隐）→ 绕轴翻转到背面，同时切换步骤文案；移动端改为每步内嵌大图。
  - 03 Exploded / 拆解：**滚动驱动的手机动态爆炸图（旋转 + 平移 + 展开 + 镜头推拉）**——360vh 滚动轨道 + 粘性舞台，画面由 40 张逐帧渲染组成（`frame-01..40.webp`，1200×1200 RGBA，就近取帧无叠影）：开场手机大特写贴近镜头并略微放大，随后整机自转、侧倾并平移，相机同时环绕；屏幕玻璃、钛金属中框、玻璃背板依次沿 Z 轴拉开并各自倾斜，三摄模组翻转 180° 放大悬浮到右下，镜头先拉远展示全貌，末段再推近定格；进度 > 62% 时四个图上标签按 `meta.json` 锚点淡入并跟随移动；点击图上标签或右侧图层列表，画布改为展示该层隔离特写（`layers/<key>.webp`，1000×1000 RGBA）并滑出深色详情卡（材质 / 规格，聚焦时替换图层列表，面板限高防溢出），Esc、关闭按钮、点击画布或继续滚动关闭；移动端隐藏图上标签，舞台与面板上下堆叠。
  - 04 Components：`Every control, a lens.` 编辑式图录（2 大 + 3 + 3 共 8 张影棚渲染卡），悬停放大 + 箭头反转，全部链接主站文档。
  - 05 Playground：电光蓝色块内真实可交互的玻璃按钮（按下态 + 读数）、开关（ON/OFF）、滑块（拖动 / 键盘 + 读数）。
  - 06 Footer：黑底圆角页脚 `Let's make it liquid.` 与链接、版式参考说明。
  - 顶部导航：概览 / 设备 / 拆解 / 组件 / 试玩 + GitHub + 返回主站。
- **贯穿全页的手机（桌面端滚动接力）**：同一台手机像演员一样从 Hero 一直演到拆解——`position: fixed` 的独立画布 `#jp` 按滚动进度读取各段「停靠位」实时矩形做 FLIP 式位移 / 缩放 / 旋转插值：
  - Hero → Overview：离开首屏后手机滑向概览右列的停靠位（同时 Hero 原位图隐藏、布局保留），停靠后带 −3° 倾斜；概览文案改排为左列双栏 + 右列手机位。
  - Overview → On Device：深色面板升起时手机飞入面板左侧粘性槽位，同时播放连续序列帧 1→11（Hero 姿态旋转到正面），落位即无缝接上 On Device；进入深色面板后投影切换为暗底投影。
  - On Device 滚动：按三个步骤中心位置驱动 30 帧序列（t=0.33 正面、0.67 锁屏特写、1.0 背面，步骤 3 为真实绕 Y 轴翻转而非叠化）；锁屏特写阶段画布底部做 `destination-out` 渐隐避免硬裁切。
  - On Device → Exploded：离开故事区时手机从深色面板飞出，飞向拆解舞台途中做水平翻转（scaleX cos 翻转并在侧立瞬间从背面切换到拆解第 1 帧），落位时与 `#ex-canvas` 的 frame-01 完全重合后交接给原位画布（飞行期间 `.exploded.is-awaiting` 隐藏原位画布避免重影）。
  - 回退：≤980px 或 `prefers-reduced-motion` 时不启用（不加 `body.journey-on`），恢复 Hero 原位图、故事三步图片与移动端步骤内嵌图；滚动方向可逆，所有状态都是 scrollY 的纯函数。
- **减法：去掉冗余元信息**：移除 Hero 的 `01 / 03 — FRONT` 编号、`LIVE UI` 角标、悬浮胶囊、`Cell UI on concept hardware · Blender / Cycles` 说明、`40 个原子组件 · 全部零依赖` 数据条，以及故事区的 01/02/03 圆点、进度条、`01 / 03` 计数等，只保留产品与排版本身。
- **影棚级 3D 组件重做**（`scripts/blender/studio_common.py` + `build_studio_kit.py`）：超椭球果冻玻璃壳、磨砂内嵌、3D 浮雕文字「Continue」、曲边四角星、放大镜、Dock 图标与铬制星标，8 个单件 + Hero 组合；Principled 透射 + Volume Absorption + Thin Film；深色高光地面倒影、对镜头隐藏的渐变背景墙（`studio-bg.jpg`）、条形柔光箱、Khronos PBR Neutral、景深与 Fog Glow。输出 `site/experiment/assets/studio/*.webp` 与 `3d/blend/studio-kit.blend`、`3d/glb/studio-kit.glb`。
- **On Device 连续序列管线**（`scripts/blender/build_journey.py`）：复用 `build_device.build_phone()`，在透明底 1024×1280（4:5）下从 Hero 同机位（rx 66/ry −24/rz −5、target z 0.92、4.2×5.7 取景）起步，关键姿态依次为 Hero → 正面（ry −14、3.6×5.4）→ 锁屏特写（目标升至屏幕上部、2.55×3.3、86mm、f/4）→ 背面（ry 158、rz 4、4.1×5.6），对 13 个姿态参数做分段平滑插值渲染 30 帧 `site/experiment/assets/journey/frame-01..30.webp`（RGBA 透明）；`PREVIEW=1` 输出 7 个时间点小样。
- **爆炸图渲染管线**（`scripts/blender/build_exploded.py`）：复用 `build_device.build_phone()`，按屏幕 / 中框 / 背板 / 三摄四层分组；关键帧编排曲线控制整机姿态（Rx 64°→52°、Ry −24°→−60°、Rz 10°→−8°、整机平移 (0.25,0.25,1.2)→(−0.25,−0.05,0.25)）、相机环绕（仰角 28°→31°、方位角 +10°→−4°）与缩放（margin 1.11 → 1.075 放大 → 1.26 拉远 → 1.06 推近）；四层各有展开时间窗与局部位移 / 局部旋转（屏幕 (−0.60,0.35,+2.60) 并 Ry 18°/Rx −12°/Rz −5°，背板 (+0.75,−0.45,−2.35) 并 Ry −20°/Rx 10°/Rz 6°，中框微转 4°，三摄模组 (0.52,−1.62,−4.35) 翻转 180°、Rz −22°、放大 1.46×）；三块对镜头不可见的前置柔光板（冷蓝主光、暖橙、顶光）补亮正面上；每帧相机按当前姿态包围盒与关键帧 margin 自动构图；输出 40 帧 `frame-01..40.webp`、4 张隔离层特写 `layers/{screen,frame,back,camera}.webp` 与记录每帧图层包围盒中心投影锚点的 `meta.json`。支持 `PREVIEW=1` 小样（t=0/0.08/0.2/0.4/0.6/0.8/1）、`META_ONLY=1` 仅重算元数据、`SKIP_LAYERS=1` 只重渲帧序列。
- **流畅度优化（滚动链路）**：
  - 常驻手机画布固定为 1200×1200 的合成层，定位改为纯 `transform: translate3d(cx,cy) rotate() scale(w/1200,h/1200) translate(-600,-600)`，不再每帧改 `width/height`；移除画布上的 CSS `drop-shadow` 滤镜，纸面投影改为在画布内绘制一层径向渐变阴影（暗底无阴影），顶栏毛玻璃在手机经过其下方时（`body.journey-cover`）暂时关闭。
  - 滚动帧「集中读取 → 统一写入」：`onScrollFrame` 先一次性读取 story / 步骤 / 拆解 / 4 个停靠位矩形，再写 class / 标签 / 画布，避免强制同步回流；`updateExploded(rect)`、`updateJourney(reads)` 复用已读矩形。
  - 拆解 40 帧 + 4 张图层特写 + `meta.json` 改为接近拆解区时才懒加载，全部图片 `img.decode()` 预解码；拆解画布只在帧号 / 聚焦层 / 画布尺寸变化时重绘（`exDrawnKey` 缓存）；拆解标签改用 `transform` 定位并去掉 `backdrop-filter`。
- **文案减法**：精简 Hero 导语、Overview 两段说明、On Device 三步说明、Exploded 导语与四层描述、组件图录 8 张卡片说明、Playground 说明与页脚说明，只保留一句短文案；标题与结构标签不变。
- **缓存**：`experiment.css` / `experiment.js` 的资源版本升至 `?v=6`（此前 `?v=2` 被浏览器缓存导致新 HTML 配旧脚本、拆解画布空白），并在 HTML 注释提醒每次改动后递增。
- **资源**：`site/experiment/{index.html,experiment.css,experiment.js,assets/{device,studio,exploded,journey}/,fonts/}`；自托管 Inter Tight（可变字重）与 Instrument Serif（SIL OFL）；组件库与主站首页无改动。
- **测试**：`scripts/test-site.mjs` 148 项全部通过（实验页断言：手机主视觉加载、贯穿画布在 Hero 接管、连续序列帧加载、故事步骤 02/03 切到特写与背面帧、飞向拆解舞台翻转、抵达后交接原位画布、拆解区画布 / 4 个图层列表与标签、滚动驱动首尾帧重绘、末尾标签淡入、点击列表与图上标签打开隔离特写详情卡、关闭 / Esc、`meta.json` 40 帧元数据、组件陈列 9 卡 / 8 按钮 / 5 开关 / 3 滑块、开关切换、滑块拖动与标签同步、分段切换、标签栏切换、步进器、复选框、搜索清空、移动端回退、Playground 按钮 / 开关 / 滑块联动、组件卡链接等；测试服务器对目录返回 index.html 并补齐 `.woff2` / `.webp` MIME）。

### 按 Apple 官方尺寸图建模真实设备（iPhone 18 Pro Max / iPhone Duo / MacBook Pro 16 / Apple Watch Series 12 46mm）

用 Apple 开发者网站的配件尺寸图（4 份 PDF：iPhone 18 Pro Max、iPhone Duo、MacBook Pro 16-inch、Apple Watch Series 12 46mm）按真实毫米尺寸重建 3D 模型（1 mm = 0.025 BU），拆解记录见 [docs/research/apple-dimensional-drawings.md](./docs/research/apple-dimensional-drawings.md)：

- **脚本**：`scripts/blender/build_apple_devices.py`（`PREVIEW=1` 小样，`ONLY=iphone|duo|macbook|watch` 单独渲染）；通用 `slab()` 圆角厚板、`lens()` 镜头、`curved_strap()` 表带扫掠、`shoot()` 影棚自动构图。
- **建模**：iPhone 18 Pro Max（163.43×77.98×8.75 mm，活跃屏 156.31×72.86、边宽 2.56、台阶 2.78 + 镜片 2.11、全宽相机台阶三摄、相机控制键）；iPhone Duo 折叠态（84.10×117.80×11.30、外屏 77.17×112.28、双摄横岛、φ6.07 开孔、铰链脊）；MacBook Pro 16（352.93×244.23、厚 15.05/17.61、脚垫 φ21.20、键盘 / 触控板 / 接口 / 刘海）；Apple Watch 46mm（表壳 40.58×46.84、玻璃 38.60×44.84、活跃区 32.45×36.69、厚度 9.85/12.33、齿纹表冠 + 橙色环、传感器圆顶 + 8 点、运动表带）。
- **贴图**：新增 `make_duo_screen.mjs`、`make_laptop_screen.mjs`、`make_watch_face.mjs`。
- **产出**：`site/experiment/assets/devices/{iphone-18-pro-max-front,iphone-18-pro-max-back,iphone-duo-front,iphone-duo-back,macbook-pro-16,watch-46-front,watch-46-back}.webp`（RGBA 透明底；未包含 Apple 标志）。
- **实验页新章节 `04 — FAMILY / 设备家族`**：深色圆角面板（`Measured, not imagined.`）内左侧深色舞台 + 蓝色柔光展示 7 张透明底渲染，右侧 4 行设备切换列表（iPhone 18 Pro Max / iPhone Duo / MacBook Pro 16 / Apple Watch 46 mm）与三行规格（尺寸 / 屏幕 / 看点），舞台底部「正面 / 背面」胶囊切换（MacBook 单图模式自动隐藏）；切换时图片交叉淡入 + 缩放，规格同步更新；移动端上下堆叠。`site/experiment/` 其余章节顺延为 05 组件 / 06 试玩 / 07 页脚，导航新增「家族」，资源版本升至 `?v=7`；页脚注明尺寸来源且不含 Apple 标志。（后按用户反馈「看网站不知道在干啥」将该章节替换为交互式组件陈列，见下条；设备家族渲染图保留在 `site/experiment/assets/devices/`。）
- **实验页新章节 `04 — LIBRARY / 组件陈列`（替换 FAMILY 章节）**：把网站重心拉回 Cell UI 的组件本身——`40 controls, every state.` 下 9 张组件卡、多种形态同时展示且全部真实可交互：
  - Button（主 / 玻璃次 / 文字 / 危险 / 图标 / 禁用 / Small / Large，8 形态，点击回弹）；Switch（大 / 小 × 开 / 关 + 禁用，5 个，可切换 + 回弹旋钮）；Slider（亮度 32 / 音量 62 / 进度 86 三条，可拖动与方向键调整，按住弹起玻璃旋钮）；Segmented（大号 3 项 / 小号 4 项，可切换）；Search（已填 + 清空按钮 + ⌘K 标签，输入实时同步）；Stepper + Checkbox + Radio（步进器可加减、复选可取消、单选可换）；Progress（三条彩色进度条 + 圆环进度 86%）；Tab Bar（4 个带图标的标签，可点击切换 + 计数胶囊）；Tag & Badge（五色标签、头像叠放 +5、数字徽标、状态点）。
  - 旧组件图录改为 `05 — 3D / 影棚形态`（保留 8 张影棚渲染卡并链接主站文档）；Playground / 页脚顺延为 06 / 07；导航改为 概览 / 设备 / 拆解 / 组件 / 3D / 试玩；资源版本 `?v=8`；实验页文案明确「全部真实可交互，不是截图」。

### 贯穿全页的概念手机改为按 Apple 官方尺寸图建模的 iPhone 18 Pro Max

用户反馈首屏贯穿全页的手机「样子不太对」，要求按 Apple Dimensional Drawings 重新建模：

- `build_device.py` 的 `build_phone()` 改为委托 `build_apple_devices.build_iphone18()`：真实尺寸 163.43 × 77.98 × 8.75 mm（1 mm = 0.025 BU），钛金属中框 + 黑色前玻璃 + 6.9″ 活跃屏（156.31 × 72.86、边宽 2.56）+ 灵动岛 + 深蓝背玻璃 + 全宽相机台阶（凸出 2.78，镜片再凸出 2.11）三摄 / 闪光灯 / LiDAR + 四侧键 + 相机控制键 + USB-C / 扬声器 / 麦克风；背面仍不放 Apple 标志。
- `build_exploded.py` 图层映射、旋转支点（屏幕 z=0.10 / 背板 z=−0.10 / 相机台阶中心 (0, 1.455, −0.14)）与相机台阶运动（`CAM_OFF=(1.30, −1.50, −2.15)`、翻转 180° + Rz −12°、放大 1.16×）按新模型重调；拆解四层仍为屏幕玻璃 / 钛金属中框 / 玻璃背板 / 三摄模组。
- 重渲染全部主视觉资产：`assets/device/{phone-hero,phone-front,phone-screen,phone-back}.webp`（1280×1600）、`assets/journey/frame-01..30.webp`、`assets/exploded/frame-01..40.webp` + `layers/*.webp` + `meta.json`（新锚点同步到 `EX_FALLBACK`）；`3d/blend/device-kit.blend` 与 `3d/glb/device-kit.glb` 同步更新。
- 页面文案 6.1″ → 6.9″（Hero 导语 / 故事规格 / 拆解描述），资源版本升至 `?v=9` 并给手机 / 序列帧 URL 加 `?v=9` 防旧图缓存；测试 148 项全部通过。

## [0.9.2] - 2026-12-31

### 新增 Blender 3D 建模管线：液态玻璃品牌资产 + Hero / CTA 主视觉

安装了便携版 Blender 4.5.18 LTS（Cycles / OptiX GPU 渲染），用 Python 脚本程序化建模并导出可复用 3D 资产：

- **建模脚本**（`scripts/blender/`）：
  - `common.py`：材质（玻璃 / 磨砂 / 强调蓝玻璃 / 微发光陶瓷）、渐变色摄影棚 World、五点面光源、相机、圆角盒 / 胶囊 / 四角星建模、GLB / OBJ / STL / BLEND 导出与 WebP 渲染封装。
  - `build_emblem.py`：品牌徽标——圆角玻璃方块（Cube + 16 段 Bevel）+ 凸起曲边四角星（贝塞尔采样挤出）。
  - `build_glass_kit.py`：玻璃按钮 / 开关 / 滑块 / 透镜 / 面板五件套 + 组合场景 + 深色展示横幅。
  - `scripts/render-3d.mjs` + `npm run render:3d`：一键重新生成全部模型与渲染图（`BLENDER_BIN` 可指定路径）。
- **独立 3D 资产**（`3d/`）：`cell-emblem`、`glass-button`、`glass-switch`、`glass-slider`、`glass-lens`、`glass-panel`、`glass-kit` 的 GLB / OBJ / STL 与 Blender 源文件，附 `3d/README.md` 资产清单与生成说明。
- **站点主视觉**（`site/assets/3d/`，透明 WebP）：
  - 首页 Hero：ASCII 流体场改为纯流体底纹，中央悬浮 3D 液态玻璃组合 `hero-kit.webp`（带缓慢浮动动画与蓝色柔光），深色主题自动加强投影。
  - 底部 CTA：标题上方加入 3D 徽标 `cta-emblem.webp`。
  - 另附单件透明渲染图 `glass-*.webp` 与深色展示图 `docs/images/3d-kit-dark.webp`；README 增加 3D 资产章节。
- 回归测试 114 → 116 项（新增 Hero 3D 主视觉加载与 CTA 3D 徽标断言），全部通过。

## [0.9.1] - 2026-12-31

### 重新设计 Bento 四幅线稿插画：图形语义清晰、标签可读、深浅主题正确

- **40 个原子组件**：改为三张叠放的真实控件卡——`按钮 · c-button`（主/次/圆形按钮）、`输入 · c-input`（搜索图标 + 光标 + 开关）、`滑块 · c-slider · 步进器`（滑块 / − 3 ＋ 步进器 / 复选 / 单选 / 标签），一眼能看出是组件积木。
- **形态穷举，源码同步**：左侧「预览」面板（主要/次要/文字/危险分段控件 + 舞台内按钮 + 开关），中间「同步」箭头与循环图标，右侧「源码」编辑器直接展示真实 WXML 代码（`<c-button type="primary" size="small" round>`），不再是抽象线条。
- **WebGL 液态玻璃引擎**：玻璃面板内画出山与湖面 + 放大折射的透镜（颜色双环、高光），下方滑块与 Dock 胶囊，四角用虚线引出中英双语标注：`面板 · SurfaceRenderer`、`滑块 · SliderRenderer`、`导航 · DockRenderer`、`材质 · material.js`。
- **零依赖令牌系统**：`tokens.mjs` → `119 个 CSS 变量`（color / radius / blur / motion）→ 分叉到「浅色主题」与「深色主题」两张迷你预览卡；两张卡改为固定语义色（白底深按钮 / 深底浅按钮），不再随页面深色主题反转。
- 插画区放大（内边距 1.25rem → .75rem），标注统一提高到 7.6–7.8px 与更高对比度；模糊光晕层移除全部 `<text>`，避免读屏/复制时出现两份重复标签。
- 回归测试 113 → 114 项，全部通过。

## [0.9.0] - 2026-12-30

### 首页源码级复刻 goodcrew.ai4c.cn：GoodCrew 设计系统 + ASCII 流体首屏

下载并逐文件拆解了 goodcrew.ai4c.cn 的发布产物（HTML、PortalPage JS/CSS chunk、字体与图片资源，保存在 `scripts/.site-preview/goodcrew-src/`，不入库），按源码复刻其设计系统与交互，文案、品牌与 SVG 线稿插画为 Cell UI 原创：

- **设计令牌**：`site/landing.css` 完整复刻 `.site-page` 的浅 / 深两套语义令牌（`--background-base`、`--surface-*`、`--border-*`、`--foreground-*`、`--accent-*`、`--media-scrim` 等 50+ 变量）：浅色 `#f4f5f7` 画布 / `#14161a` 反色 / `#2563eb` 强调色，深色 `#111215` / `#181a20` / `#60a5fa`；组件文档页的 `--site-*` 令牌同步对齐。
- **字体排版**：自托管开源字体 Manrope（400/500/600）与 Geist Mono（用于 ASCII 画布），沿用 GoodCrew 的 Variable 字重 470 / 520 / 560、紧字距（标题 -0.045em ~ -0.055em）、`text-wrap: balance`、18px/28px 正文说明与 `clamp()` 响应式字号。
- **吸附变形导航**：`position: sticky` 高 68px 透明导航，滚动超过 8px 后以 `cubic-bezier(.22,1,.36,1)` 收缩为 1024px 宽的悬浮胶囊（高 52px、圆角 9999px、`backdrop-filter: blur(64px)`、94% surface 背景 + 1px 透明描边），品牌 | 组件文档 | 主题切换 | 黑色胶囊 CTA。
- **首屏 ASCII 流体画布**：按 GoodCrew 算法重写 `site/landing.js`：
  - 14 级字形阶梯 `@#S08Xx+=-;:.' `，5 行强调色字形图集（`--accent-subtle` → `--accent-foreground`），10×11 网格 + 抖动；
  - 三层 3D value-noise 流体底纹 + 网格边缘渐隐 + 呼吸透明度；
  - 采样 Cell UI 品牌星标（`assets/hero-mark.svg`）生成 body / outline 双层遮罩，按 rest → reveal → hold → conceal 状态机做径向波扫描显隐；
  - 指针移动沿轨迹每 12px 采样、650ms 高斯衰减涟漪；支持 DPR≤2、ResizeObserver、IntersectionObserver 暂停、`prefers-reduced-motion` 静态帧与主题切换重取色。
- **生命周期交互区**：左侧 4 个可切换 Tab（令牌 / 组件 / 形态 / 引擎）带图标、`grid-template-rows 0fr→1fr` 展开描述、箭头与键盘导航、5s 自动轮播（悬停 / 聚焦暂停），右侧 40rem×30rem 圆角媒体卡（浅 / 深两套演示截图随主题切换，进入动画 0.32s）。
- **Bento 生产力卡片**：36% / 64% 交错两行（窄-宽 / 宽-窄）、24rem 高、1px 边框、1.5rem 圆角；4 幅原创线稿 SVG 插画（组件栈 / 预览↔源码 / 玻璃层 / 令牌管线），复刻「清晰图 + 10px 模糊光晕 + 径向蒙版 + surface 边缘晕染」三层叠加技法。
- **业务结果大舞台**：128/65 圆角舞台（自绘浅 / 深渐变 + ASCII 暗纹背景 SVG）+ 三个切换 Tab（选中态白卡内描边），前景截图随主题切换并带 0.36s 位移淡入与径向蒙版。
- **底部 CTA ASCII 涟漪**：按 GoodCrew 涟漪算法重写：环形分布随机字形点阵、双波峰（间隔 0.48）径向扩散、每帧外推 3.8px、边缘渐隐，叠加 `backdrop-filter: blur(3px)` 环形描边。
- **首页骨架**：首页由 `.gc-page` 接管整屏（隐藏文档顶栏 / 侧栏 / 页脚），进入组件文档页自动退回文档布局；主题切换复用站点 `cell-site-theme`；首页无横向溢出，390 / 768 / 1440 宽度均验证。
- 新增首页截图资源 `site/assets/landing/*.jpg`（本站页面浅 / 深截图共 14 张）与字体 `site/assets/fonts/*.woff2`，自绘 `assets/hero-mark.svg` 与两套舞台背景 SVG。
- 回归测试更新为 113 项（首页 landing 接管、ASCII 画布尺寸、生命周期 / 业务结果切换、导航吸附变形、主题切换、文档页组件骨架等），全部通过。

## [0.8.1] - 2026-12-30

### 修复：搜索框 Ctrl/⌘K 溢出、进度条与滚动条重做；展示站继续组件化

- **搜索框快捷键**：顶栏 `Ctrl K / ⌘K` 由手写 `<kbd>`（负 margin 定位在 Windows 下会探出搜索框 11px）改为嵌在搜索框内的 `c-tag` 小标签（绝对定位 + 输入框预留右侧空间），不再溢出。
- **进度条 `c-progress`（Apple 风格）**：去掉旧的白描边、内阴影、渐变与高光，改为中性圆角轨道 + 纯色系统色填充（`--cell-primary` / 绿 / 橙 / 红，自定义色直接覆盖）；轨道补 `box-sizing: border-box` 与 `min-width: 0`，修复描边导致的外扩。
- **滚动条**：站点全局改为 Apple 风格细滚动条（4px 可见圆角滑块、透明轨道、无箭头、深浅主题自动换色），统一覆盖页面滚动条、代码块横向滚动、API 表格、侧边栏与文本域，替换原先各处 8px 粗灰条。
- **展示站去掉手写组件样式，改用 Cell UI 组件**：
  - 20 处演示里的手写 `.demo-box` 玻璃盒全部改为 `c-card`（`glass="none"`，新增 `H.box` 构建器）。
  - Card 工具条 `.tool-btn` → `c-button` 圆形图标按钮；示例统计图标 `.stat-icon` → `c-avatar`。
  - Badge 演示容器 `.badge-box` → `c-button` 圆形按钮；WXML 示例同步。
  - Dialog 自定义内容 `.dialog-rich` → `c-cell-group` + `c-cell`；Alert 操作 `.alert-action` → `c-button`（ghost small plain）。
  - NavBar 右侧插槽 `.nav-right-icon` → `c-button`（ghost small circle）。
  - LiquidGlass 降级演示 `.glass-fallback` → 组件自身的 `c-liquid-glass__fallback` 结构（新增 `H.liquidGlass`）。
  - Segmented 演示不再手写组件 DOM，改由 `H.segmentedEl` 生成。
  - 引擎指南面包屑 `.crumb` → `c-breadcrumb`；玻璃手机内标签 → `H.tag`；品牌图标 → `H.ic`。
  - 旧紫/蓝强调色（`#7C5CFF`、`#1F7AEC` 等）统一换成 Apple 系统色（`#AF52DE`、`#0071E3`、`#34C759`、`#FF9500`、`#FF3B30`）。
- 文档同步：`docs/components/feedback.md` 示例改用 `c-cell-group` / `c-button` 并移除业务文案；`docs/components/data.md` 进度条示例颜色更新。
- 回归测试 92 → 104 项，全部通过。

## [0.8.0] - 2026-12-30

### 视觉体验重构：Apple / macOS 中性视觉语言（参考 GoodCrew 的克制留白与黑白灰层次）

- **设计令牌整体切换到 Apple 中性色 + 系统色**（`scripts/tokens.mjs`）：浅色画布 `#F5F5F7` / 纯白卡片 / `#1D1D1F` 近黑文字 / 发丝线 `rgba(60,60,67,.10)`；深色从深蓝海军蓝改为纯黑 `#000000` + 深灰卡片 `#1C1C1E` + `#F5F5F7` 文字；品牌 / 主色 / 语义色统一为 Apple 系统蓝 `#0071E3`（深色 `#0A84FF`）、系统绿 `#34C759/#30D158`、系统橙 `#FF9500/#FF9F0A`、系统红 `#FF3B30/#FF453A`；所有阴影改为中性黑，去掉蓝调；卡片圆角 24 → 20px，对话框 / 弹层圆角 28 → 26px。
- **组件层**：`c-progress` 成功 / 警告 / 异常渐变改为系统绿 / 橙 / 红；`c-card`、`c-code-block`、`c-input`、`c-code-input`、`c-search-bar`、`c-select`、`c-segmented` 里残留的蓝调内阴影改为中性黑；WebGL 玻璃着色器染色（`glass/material.js`、`dock-engine.js`）去掉蓝偏改为中性白。
- **展示站**：
  - 去掉整页蓝紫渐晕，改为 GoodCrew 式纯色灰画布 `#F5F5F7`（深色纯黑）；顶栏改为毛玻璃 + 发丝线；品牌标由蓝紫渐变改为黑底白星方形标；favicon 同步。
  - 首页 Hero 标题去掉蓝紫渐变文字，改为近黑粗体（`-0.045em` 紧字距）；主 CTA 与顶栏 GitHub 改为黑色胶囊按钮（深色自动反转为白底黑字，呼应 GoodCrew）；副按钮为白底细边胶囊。
  - 统一 Apple 式留白与字重：分区间距 54 → 64px、标题 26px/700、文档标题 700 字重；演示卡片改白底 + 发丝线 + 柔和中性阴影；预览舞台浅色 `#F5F5F7` / 深色 `#0e0e10` 并加极淡内阴影；命令面板遮罩与阴影中性化；演示内的尾部导航 / 头像 / 统计图标渐变同步为系统蓝，去掉暖色紫渐变。
- **示例小程序与文档**：`demo/app.wxss` 壁纸改为 Apple 中性灰（深色纯黑 + 极淡深灰光晕）；`demo/pages/{data,navigation}` 的硬编码旧渐变同步更新；`docs/tokens.md` 令牌表与 `getting-started.md` / `extending.md` 示例同步新色值；重新生成 `docs/images/preview-*.png` 文档截图。
- 测试 92/92 通过。

## [0.7.5] - 2026-12-30

### 预览舞台重做：像 Element Plus 一样用中性平面舞台，适配所有组件

- 移除组件页的「演示外观 / 演示背景」设置条（以及本地记忆的旧设置）：预览不再单独切深色 / 图片，统一跟随站点深浅主题，杜绝浅色站点出现深蓝黑底预览的问题。
- 预览舞台从蓝紫渐变改为中性平面：浅色主题 `#f8fafc`、深色主题 `#0a1526`，1px 细边 + 14px 圆角 + 24px 内边距，组件本身成为视觉主体；`is-phone` 弹层舞台同样使用中性底。
- 只有滑块 / 液态玻璃 / 底部导航的真实 WebGL 演示保留自带场景背景（`is-plain` 全幅舞台），不再需要用户手动切换背景。
- 回归测试更新：断言无演示设置条、预览舞台无渐变且在浅 / 深主题下分别呈中性浅色 / 深色，92 项全部通过。

## [0.7.4] - 2026-12-30

### 展示站继续做减法：去掉装饰性标签、说明与多余的视觉重量

- 首页去掉标题上方的胶囊标签；精简重复出现四次的「吃自己的狗粮」文案，只在特性区保留一处说明。
- 「开始使用」底部的蓝色提示条改为一行纯文字文档链接；页脚 3 个胶囊按钮改为普通文字链接。
- 组件页头部去掉与面包屑重复的分类标签；演示设置条去掉右侧的长说明文字。
- 演示卡片不再覆盖大投影与自定义圆角，直接用 `c-card` 默认的平面卡片样式。

## [0.7.3] - 2026-12-30

### 展示站做减法：去掉多余卡片与黑色代码块

- 首页「开始使用」步骤卡里的代码块不再套深色皮肤（黑底 + 白色等宽字），改回 `c-code-block` 默认的浅色外观，长行继续自动换行。
- 首页右侧手机不再包在一张玻璃卡片里，直接悬浮在背景上；演示统计数字（40 / 48 / 3 / 2）去掉 4 张统计卡，改为纯排版数字行。
- 「为什么是 Cell UI」特性区去掉 6 个卡片包装，只保留图标 + 标题 + 说明；「组件总览」分类卡与「开始使用」步骤卡改为平面白卡（无玻璃投影），仅保留细边框与悬停描边。
- 组件页演示设置条（演示外观 / 演示背景）不再套卡片，仅作为 Segmented 行内控件排在演示区上方；同步更新回归测试，93 项全部通过。

## [0.7.2] - 2026-12-30

### 修复：卡片内边距被覆盖导致文字贴边 / 被裁

- `site/site.css` 里早先为组件化卡片的 `.cell-card__body` 加的 `padding: 0 !important` 覆盖了 `H.cardEl({ padding })` 写入的内边距，导致首页特性卡、分类卡、开始步骤卡、统计卡与演示设置条的文字全部贴到卡片边缘、底部文字被裁。已移除这些覆盖，恢复各卡片 10–18px 内边距。
- 首页「开始使用」步骤卡中的代码块长行改为自动换行（与演示源码 / 指南文章一致），不再横向截断。
- `scripts/test-site.mjs` 增加回归断言（卡片内边距 ≥12px、首页无横向溢出、演示源码 `pre-wrap`），测试 90 → 93 项。

## [0.7.1] - 2026-12-30

### 统一液态玻璃材质：三个引擎不再是各写各的

- 新增 `glass/material.js`：材质参数与 GLSL 着色函数集中为单一事实来源，`surface-engine` / `slider-engine` / `dock-engine` 都注入同一段代码：`glassGrade`（饱和 ×1.30 / 对比 ×1.06）、`glassBody` / `glassLensBody`（2% 提亮 + 淡冷白染色）、`glassHairline` / `glassLensHairline`（受光弧白 / 背面暗的游走发丝边）、`glassInnerRing` / `glassLensInnerRing`、`glassGlow`（(1−t)^2.3 × 0.12）、`glassLensSpec`。
- 对齐此前不一致的地方：Dock 改用与面板相同的淡色调与发丝边（去掉乳白 / 深蓝染色与旧的大范围倒角高光）、透镜折射方向改为凸透镜（向中心采样，与 Surface / Slider 一致）、透镜放大 1.14×、倒角带 0.55×半径、按压折射 ×(1+0.50×lift)；Slider 透镜纳入统一色彩分级（此前不进 grade）。
- 折射强度按透镜半径对齐：Dock 透镜 4.8 → 7.0（约 0.44×半径），与面板 / 滑块比例一致；`c-liquid-glass` 与渲染器默认 `lensZoom` 统一为 1.14。
- CSS 侧材质统一：`tokens.mjs` 的 `--cell-glass-*`、`--cell-glass-control-*`、`--cell-btn-glass-*`、`--cell-input-*`、`--cell-frost-*` 改为平铺淡染色 + 细边 + 柔和投影（去掉乳白渐变与硬高光），21 个组件 WXSS 的 `backdrop-filter` 统一为 `saturate(135%) contrast(106%)`。

### 展示站：修复内容裁剪 / 遮挡与缓存错配

- 代码块：演示源码与指南文章中的长行改为自动换行（`pre-wrap` + `overflow-wrap: anywhere`），组件演示与首页步骤卡保留横向滚动并显示细滚动条；所有弹性 / 网格容器补 `min-width: 0`，修复代码块撑破卡片导致右侧被裁掉的问题。
- 演示选项（Segmented）在窄屏不再被挤压截断；API 表格横向滚动区域补可见滚动条与触摸惯性。
- `build-site.mjs` 自动给 `site/index.html` 的本地 CSS / JS 加上 `?v=版本号`，避免 GitHub Pages 缓存导致新旧样式 / 脚本混用（例如旧 CSS 配新组件 DOM）而出现布局错乱、内容被遮挡。
- `c-segmented` 轨道改为等宽网格（`inline-grid` + `grid-auto-columns: 1fr`）：按「最宽标签 × 选项数」取自然宽度，分段文字不再被 flex-basis:0 挤压省略（展示站演示选项、预览内分段控件与小程序同步受益）。
- 修复直接刷新组件页时演示设置条 / 本页目录不初始化的问题：`app.js` 记录最近一次页面信息，`features.js` 在监听注册后补做一次页面初始化。

## [0.7.0] - 2026-12-30

**吃自己的狗粮：展示站 https://njhtr.github.io/Cell/ 整站改由 Cell UI 组件搭建**。搭建过程中发现组件库缺少的 3 个组件已补齐（37 → 40 个）。

### 新增组件（3 个）

- **`c-menu` 垂直菜单**（导航）：分组标题（`group`）+ 菜单项（图标 / 标题 / 说明 / 角标 / 标签 / 附加文本 / 禁用），受控 `value` 高亮，`change` / 空状态 / `small` 尺寸。
- **`c-breadcrumb` 面包屑**（导航）：图标、分隔符、禁用项、`small`，最后一项为当前页，`select` 事件。
- **`c-code-block` 代码块**（数据展示）：文件图标 + 文件名 + 语言标签 + 复制按钮（写入剪贴板、短暂「已复制」、`copy` 事件）+ 横向滚动等宽代码区。
- 新增 3 个内置图标：`sun`、`moon`、`copy`（图标 45 → 48）；分类计数：数据展示 6 → 7、导航 3 → 5，总计 40。

### 展示站（site/）改用自家组件搭建

- **顶栏**：`c-button`（移动端菜单 / 主题切换 `moon`↔`sun` / GitHub 链接）+ `c-tag`（版本号）+ `c-tabs`（pill 导航）+ `c-search-bar`（readonly 搜索触发 + kbd 提示）。
- **侧边栏**：`c-menu`（6 个分组 + 组件项，选中态品牌高亮）。
- **首页**：`c-card`（数据卡 / 特性卡 / 分类卡 / 开始步骤卡 / 手机演示舞台）、`c-tag`、`c-button`（链接形态）、`c-code-block`（开始步骤代码）、`c-alert`（提示）。
- **组件页**：`c-breadcrumb`（路径）、`c-tag` + `c-button`（元信息）、`c-card`（演示卡片）、`c-segmented`（全部形态选项 + 预览 / 源码切换 + 演示设置条）、`c-code-block`（源码面板，替换原深色代码块）、`c-table`（API 表格）、`c-menu`（本页目录小尺寸）、`c-button`（上一页 / 下一页）。
- **命令面板**：`c-search-bar` + `c-menu`（结果项带类型标签 / 说明）+ `c-tag`（Esc）。
- **指南文章**：渲染后自动升级静态 HTML——`note-box` → `c-alert`，`pre` → `c-code-block`，`table` → `c-table`。
- 重写 `site/site.css`：删除原侧栏链接、胶囊按钮、假分段控件、自绘演示卡片 / 代码块 / 命令面板 / 目录等 ~900 行站点自造组件样式，仅保留页面骨架、排版、预览舞台与 WebGL 手机演示布局。
- 展示站测试更新为组件选择器并扩充至 **90 项**（新增 40 组件计数、顶栏 / 侧栏 / 演示卡片 / 命令面板组件化断言、`c-menu` / `c-breadcrumb` / `c-code-block` 演示页交互）。

### 示例小程序 / 文档

- 示例小程序：首页计数 40 组件 / 48 图标；导航页新增 Menu、Breadcrumb 演示；数据展示页新增 CodeBlock 演示；注册新组件。
- 文档：README（计数与新增组件行）、`docs/components/README.md`、`docs/components/navigation.md`（`c-menu` / `c-breadcrumb`）、`docs/components/data.md`（`c-code-block`）、`basic.md` / `getting-started.md`；`scripts/preview.mjs` 补充菜单 / 面包屑 / 代码块预览并重新生成截图。

## [0.6.3] - 2026-12-30

把 v0.6.2 的液态玻璃语言（干净玻璃体 + 游走发丝高光边 + 径向光池 + 按压加深折射 + 速度拉伸）应用到**底部导航 Dock（`c-tab-bar`）**与**滑块（`c-slider`）**。

### 底部导航 Dock（`glass/dock-engine.js` + `c-tab-bar`）

- **干净玻璃底座**：`dockGlassAt` 去掉顶部扫光、底部暗边、乳白糊面与多条硬高光线，改为 `grade()` 饱和 +28% / 对比 +6% 的背景模糊 + 少量 `frostTint` 染色 + 淡内圈阴影 + 1.15k 发丝高光边（受光弧白 / 背面暗，随 `u_lightX` 滑动）；主题 `milk` 降至 0.12 / 0.10。
- **选中胶囊与液滴透镜**：`applyFlat` 与透镜同样只保留干净玻璃 + 发丝高光边 + 内圈柔影，透镜加顶部柔和液滴高光点；按压加深折射 `u_strength × (1 + 0.35 × lift)`。
- **液滴投影与光池**：`lensHalo` 同时压暗 Dock 基座（0.22×）并溢出到面板外，升起时叠加 2.3 次幂径向光池；保留 v10 的弹簧跟随与速度拉伸（`flex`）。

### 滑块（`glass/slider-engine.js` + `c-slider` CSS / 预览）

- **WebGL 透镜**：颜色语言对齐面板——冷白玻璃体 10%、内圈柔影、柔和液滴高光点、发丝高光边、轻微底部柔影；折射边带 `s = t²`、按压加深（3.5px → 5.2px）、色散 ±0.11、放大 1.12×；投影改为大而散；合成后叠加径向光池（0.12 × active）。
- **CSS 滑块**：拖动透镜去掉 `inset 0 0 0 1px` 硬环，改为柔和内阴影 + 外发光晕；新增速度拉伸——触摸移动时按速度写入 `transform: scaleX(1+s) scaleY(1−0.5s)`（s 最大 0.22，停住 / 松手弹簧回弹，rAF 节流 setData）。
- 展示站 CSS 预览同步实现速度拉伸。

### 文档

- 更新 `docs/glass.md`（Dock 材质说明、状态表、滑块着色表）、`docs/components/form.md`、`docs/components/navigation.md`、README、展示站 `data-nav.js` / `data-glass.js`；示例主题统一 `theme="dark"`。

## [0.6.2] - 2026-12-30

v0.6.1 的「液态厚边」倒角渐变 + 硬亮边 / 暗线读起来像硬塑料。这一版回到 liquid-glass-react 的材质原则——**「光是被弯折的，不是画上去的」**——把玻璃做软、做活。

### 玻璃体：去掉所有画上去的倒角，只留干净玻璃 + 一条发丝边

- 删除 6.5px 倒角唇、背光侧暗唇、底边反光线、二次柔光线、底部内阴影等大片渐变与硬线。
- 玻璃体只保留：1.5% 光学提亮 + `tintAlpha` 淡染色 + 一圈很淡的内折射阴影（`0.15 × exp(-inset / 3.2)`，等效 `inset 0 0 14px -11px rgba(0,0,0,.3)`）。
- 边缘只保留 1.35px **游走发丝高光边**：受光弧白色（α≈0.60）、背面暗色（α≈0.32），由 `u_light` 驱动绕轮廓滑动（对应 conic 渐变 rim），不再有硬描边。
- 折射倒角带 28px、色散 ±9%、饱和 +30% / 对比 +6%；面板投影改为大而散的柔和阴影。

### 液体交互

- **按压加深折射（press-time lensing）**：按住时面板 `refraction × 1.55`、透镜 `lensRefract × 1.5`，松手弹簧回落。
- **速度拉伸形变**：透镜跟随弹簧略带回弹（`response 0.26 / damping 0.74`），快速拖动时沿速度方向拉长 ×(1+s)、垂直压扁 ×(1−0.45s)（最大 s = 0.22），停下收回——水滴拖尾。
- **液滴投影**：透镜在玻璃上的投影同时压暗面板内部（0.22×）并溢出到面板外，按下抬得更高；透镜按弹簧胀大 8%（`response 0.36 / damping 0.58`，带回弹）。
- **径向光池**：手指 / 透镜处的柔光改为 2.3 次幂衰减的宽光池（静置 0.35、按下 1.0）。
- **滑块 WebGL 旋钮**：同样加水平速度拉伸（宽 ×(1+s)、高 ×(1−0.5s)，最大 0.24）；透镜改为轻微冷白 + 柔和顶部反光 + 发丝高光边 + 底部柔影，去掉硬环。

## [0.6.1] - 2026-12-30

对照 liquid-glass-react 的实拍玻璃与「液态」质感，给面板补上**液态厚边**与**可见的边缘折射**。

### SurfaceRenderer（`surface-engine.js`）重写片元着色器

- **更强的边缘折射**：倒角带权重由 smoothstep 改为 `s = t²`（宽 `min(短边 × 0.6, 26px)`，越贴边弯折越强）；色散系数 0.045 → 0.085（R/G/B 采样沿法线错开，边缘彩边清晰可见）；模糊结果饱和 +28% / 对比 +5%；示例参数改为 `blur 5 / refraction 34 / tintAlpha 0.03`。
- **液态厚边（倒角体积）**：外圈 1.3px 发丝线（受光侧亮白、背光侧压暗成暗线）；6.5px 圆润倒角唇——受光侧向内渐变的果冻高光 + 距边 3.8px 的二次柔光，背光侧内阴影 + 距边 2.4px 的一圈反光（玻璃底边托住液滴的微光）；底部内阴影。
- **液体交互**：新增 `u_light`（光源方向，默认左上；按下时平滑转向手指）与 `u_glow`（手指 / 透镜附近的液膜柔光）；新增按压弹簧，按住透镜时弹性胀大 9%、投影抬得更高，抬起回弹（`touchEnd` 已接入组件 / 展示站）；新增 `placeLens(x, y)` 用于无按压摆放透镜；透镜圆心限制在玻璃内约 1/4 半径处。
- **液滴透镜**：倒角带 0.52 × 半径 + 强色散；外圈高光 + 5.5px 倒角厚唇 + 背光侧内反射 + 顶部高光点（按压时更亮）+ 底部内阴影。

### 其他

- **演示场景**（`scripts/build-scene.mjs`）：新增月亮与光晕、卡片上缘两角的确定性高对比云带、左右边缘的雪顶高峰、更白的雪帽与更亮的林线雾带——让边缘折射、色散与透镜放大都有清晰目标。
- **滑块 WebGL 透镜**：缩放 1.08、折射 3.5px、2×2 柔焦 2px、冷白玻璃体 28%，拖动时的玻璃珠更柔和。
- 文档 / 展示站示例参数与文案同步（`blur 5 / refraction 34 / lens-size 86 / lens-zoom 1.14`）。

## [0.6.0] - 2026-12-30

对照 [liquid-glass-react](https://github.com/Tsdsj/liquid-glass-react) 的滑块与玻璃实拍效果，重做 `c-slider` 的 CSS / WebGL 两套视觉，并升级液态玻璃材质与演示场景。

### 滑块重做（CSS + WebGL 同一套语言）

- **轨道**：8px 乳白玻璃胶囊 → **6px 中性半透明胶囊**，左右各内缩 13px，去掉描边、内阴影与 backdrop 模糊；填充由蓝色渐变改为**实心强调色**（默认 iOS 蓝 `#007AFF`，深色 `#0A84FF`，`active-color` 可覆盖）。
- **旋钮**：28px 白渐变胶囊 → **26px 纯白圆 + 双层柔和投影**，静止时安静不抢戏。
- **按住 / 拖动**：46×34 白色透镜胶囊 → **32px 透明玻璃透镜**（`backdrop-filter: blur(8px) saturate(170%)` + 径向高光 + 内阴影 + 投影抬升），轨道同步 `scaleY(1.35)`，带轻微回弹（`response 0.32 / damping 0.68`）。
- **WebGL 滑块（`slider-engine.js`）**：中性轨道 + 实心填充；旋钮 26→32px 圆形弹簧插值，透镜内 2×2 柔焦 + 缩放 1.10 + 边缘折射 4px + 色散 + 顶部弧形反光 + 方向性高光边 / 内圈柔光 / 底部内阴影；抓取半径 13px 对齐轨道内缩。
- **几何修正**：旋钮 `left: calc(13px + (100% - 26px) × ratio)`，0% / 100% 不再越出轨道；`_cssStart` / `_applyX`、展示站预览滑块与 `preview.mjs` 坐标映射同步更新。

### 液态玻璃材质升级

- **更清透的玻璃体（`surface-engine.js`）**：去掉顶部 12px 柔光与 5% 乳白糊面；折射倒角带收紧到 `min(短边 × 0.6, 24px)`，边缘几像素内即可看到弯折；模糊结果增加饱和 +24% / 对比 +5%；改为 1.5px **发丝高光边**（左上亮、右下压暗 28%）+ 底部内阴影。
- **透镜**：倒角带 0.58 × 半径，外圈高光 + 内圈柔光 + 更清晰的底部内阴影，暗背景上也清晰可辨；`lensRefract` 默认 16 → 20。
- **默认参数**：`c-liquid-glass` / `SurfaceRenderer` 默认值改为 `blur 4`、`refraction 24`、`tintAlpha 0.04`、`lensZoom 1.16`（示例面板传 `blur 3`、`refraction 30`、`tintAlpha 0.03`）；示例与展示站 Dock / 滑块使用 `theme="dark"`，文字改为白色 + 阴影，玻璃卡片底部加极轻压暗层托住文字。
- **新演示场景**：`demo/assets/bg-scene.jpg`（1024×2048 竖版）替换原柔和天空图，由新增的 `scripts/build-scene.mjs` 原创矢量生成——蓝调时刻雪山湖泊：星空、三层雪山与雪帽、密集冷杉林线、倒影、日光碎光柱、细密波纹、前景礁石与芦苇，高频细节让折射 / 色散 / 透镜放大清晰可见。
- **纹理健壮性（`glass/core.js`）**：WebGL1 仅 2 的幂纹理可生成 mipmap；非 2 的幂背景图（如 750×1500）此前会采样全黑，现自动退回 `LINEAR` 过滤并跳过 mipmap。
- **展示站**：手机舞台指针坐标改为按当前布局实时换算（修复页面滚动后透镜落点偏移）；`site/site.css` 等处的背景引用、文案与实时引擎参数同步更新。

### 令牌与文档

- 更新滑块令牌：`--cell-slider-track`、`--cell-slider-rail-line`、`--cell-slider-fill-a/b`、`--cell-slider-thumb-a/b`、`--cell-slider-lens-a/b` 与 `--cell-slider-thumb`（26px）；令牌总数保持 119。
- 更新 `docs/glass.md`、`docs/components/form.md`、`docs/tokens.md`、`README.md` 与展示站文案；重新生成 `docs/images/preview-glass*.png` 等截图；展示站测试保持 74/74 通过。

## [0.5.0] - 2026-12-30

吸收 [liquid-glass-react](https://github.com/Tsdsj/liquid-glass-react)（MIT）的控件交互、系统偏好与文档站体验；完整源码级研究见 [docs/research/liquid-glass-react-study.md](./docs/research/liquid-glass-react-study.md)。

### 新增组件（1 个，总数 36 → 37）

- **`c-segmented` 分段控件**：2–5 个互斥选项的玻璃胶囊 + 内凹轨道 + 选中透镜；按住当前选中项左右拖动 1:1 跟手，跨段实时选中，松手弹性吸附；也可直接点击；支持 `small` 尺寸、图标、`disabled`。
- 新增令牌：`--cell-seg-well`、`--cell-seg-lens-bg`、`--cell-seg-lens-border`、`--cell-seg-lens-shadow`、`--cell-seg-lens-shadow-held`（浅 / 深两套）。

### 交互升级（吸收自 liquid-glass-react）

- **`c-switch` 可拖动甩动**：触摸拖动滑块 1:1 跟手、两端 4px 橡皮筋、拖动时滑块横向拉长，松手按当前位置决定开 / 关并抑制随后的 tap。
- **`c-stepper` 按住连发**：长按 − / + 约 420ms 后每 90ms 走一步，到达边界自动停止，松手后抑制重复触发。
- **减少动效偏好**：`base.wxss` 增加 `@media (prefers-reduced-motion: reduce)`，统一关闭组件过渡与动画。

### 展示站（site/）吸收

- **演示设置条**：组件页顶部新增「演示外观（跟随站点 / 浅色 / 深色）」与「演示背景（纯色 / 图片）」全局切换，作用于本页全部预览舞台，用于检验玻璃在深浅主题与图片背景上的表现（偏好写入 localStorage）。
- **本页目录**：≥1280px 时右侧显示 sticky「本页内容」outline，IntersectionObserver 滚动高亮，点击平滑跳转。
- **⌘K / Ctrl K 命令面板**：搜索全部组件、示例与 Props / Events，键盘 ↑↓ / Enter / Esc 操作，跳转后自动定位到对应演示或 API 锚点。
- **代码块复制**：每个 WXML / JS 代码块提供「复制」按钮与「已复制」反馈。
- **预览内交互同步**：展示站预览里的分段控件支持拖动透镜、开关支持甩动、步进器支持按住连发。
- 展示站冒烟测试扩展至 74 项（分段点击/拖动、演示设置、本页目录、命令面板、复制）。

### 文档

- 新增 `docs/research/liquid-glass-react-study.md`：逐文件研究笔记 + Cell UI 吸收映射与下一步路线。
- 更新 README / docs/components / 表单文档（`c-segmented`、`c-switch` 拖动、`c-stepper` 连发）、组件计数 37。


## [0.4.0] - 2026-12-30

通用化 + 组件扩充 + 在线展示站：示例小程序改为纯组件形态展厅（去除全部具体业务内容），补齐表格、抽屉、提示条与输入框家族，并新增 GitHub Pages 交互文档（形态切换 ↔ 源码联动 + 实时 WebGL 演示）。

### 新增组件（8 个，总数 28 → 36）

- **`c-textarea` 文本域**：多行输入、字数统计（`show-count`）、自动高度（`auto-height`）、最大长度（`-1` 不限）、禁用 / 只读。
- **`c-code-input` 验证码输入**：分格玻璃格 + 透明原生输入框，任意 `length`、`mask` 掩码、`number` / `text` 类型、`auto-focus`，输满触发 `complete`。
- **`c-search-bar` 搜索栏**：胶囊玻璃搜索框、`clearable`、`show-cancel`、`readonly` 跳转形态。
- **`c-stepper` 步进器**：玻璃胶囊 `− 值 +`，`min` / `max` / `step`，边界 `overlimit` 事件。
- **`c-select` 选择器**：玻璃输入框触发器 + 底部选项面板，支持字符串 / 对象选项、禁用项、标题，选中自动收起。
- **`c-table` 表格**：`columns` + `data` 数据驱动，`flex` 权重 / `width` / `align` / `ellipsis`，斑马纹、小尺寸、外边框开关、可点击行（`rowclick`）、空状态。
- **`c-drawer` 侧边抽屉**：`left` / `right` 滑出玻璃面板，标题 / 关闭按钮、可滚动内容区、`title` / `footer` 插槽。
- **`c-alert` 提示条**：`primary` / `success` / `warning` / `danger` 四种语义，`closable`、`icon` 覆盖、默认插槽操作。

### 通用化示例

- 示例小程序改为**组件形态展厅**：首页改为组件库概览（分类索引 + 统计），各分类页直接罗列组件形态；移除所有具体业务 / 场景文案与示例数据，改为通用内容（存储概览、待办列表、城市 / 套餐选择等）。
- 表单页新增 Textarea、CodeInput、SearchBar、Stepper、Select 演示；数据展示页新增 Table 演示；反馈页新增 Alert、Drawer 演示；首页分类与图标更新为 36 个组件。
- 文档与示例同步去除场景化文案；`docs/components/*.md` 补齐 8 个新组件文档。

### 新增：展示站（GitHub Pages）

- 新增 `site/` 静态站点：[https://njhtr.github.io/Cell/](https://njhtr.github.io/Cell/)
  - 宣传首页：产品特性、分类总览、三步快速开始，以及**在浏览器中实时运行的真实 WebGL 液态玻璃引擎**（拖动透镜 / 滑块 / Dock）。
  - 交互式组件文档：33 个文档页覆盖全部 36 个组件；每个演示可切换类型 / 尺寸 / 状态等选项，**预览与 WXML / JS 源码同步更新**，支持「预览 / 源码」切换；附 Props / Events / Slots / Methods API 表。
  - 组件样式由真实 WXSS 抽取生成（`scripts/build-site.mjs` → `runtime.css`），WebGL 演示直接打包 `miniprogram_dist/glass/*.js`，与小程序端同源。
- 新增 `scripts/build-site.mjs`（构建站点运行时资源）、`scripts/test-site.mjs`（无头浏览器冒烟测试 60 项：全组件页渲染、变体→源码联动、弹窗 / 选择器 / 抽屉 / Toast / Slider / Tabs / Stepper / CodeInput 交互、WebGL 就绪、深浅主题、移动端侧栏）。

### 脚本与自检

- `check.mjs`：允许组件在自身 WXSS 内声明局部 `--cell-*` 自定义属性（如 `c-alert` 的 `--cell-alert-fg/bg`）。
- `preview.mjs`：页面截图复刻同步新组件与新示例内容（通用文案、Table、Alert、输入框家族等）。
- `package.json`：版本 0.4.0，新增 `build:site` / `test:site` 脚本。

## [0.3.0] - 2026-12-30

视觉升级为 iOS 26 Liquid Glass 语言（参考 Apple HIG 与开源复刻项目的滑块 / 卡片 / 弹窗 / 按钮形态）。

### 新增 / 重做

- **`c-slider` 重做为液态玻璃滑块**：
  - CSS 玻璃版（默认）：8px 玻璃轨道 + 蓝色渐变填充 + 28px 白色玻璃胶囊滑块，按住 / 拖动时膨胀为 46×34 透明透镜形态；按在滑块 ±24px 内抓起相对拖动（不跳变），点轨道直接定位。
  - **WebGL 版**（传 `src`）：新增 `glass/slider-engine.js`（`SliderRenderer`），轨道真实折射背景，滑块按住时升起为凸透镜放大并弯折轨道与背景，松手落回白色胶囊；新增 `src` / `fallback` / `theme` 属性与 `ready` / `error` 事件。
- **`c-card` 重做为 Apple 风格玻璃卡片**：默认 `glass="regular"` 磨砂玻璃；新增 `clear`（清透，压在图片上）/ `control`（较厚玻璃，小面板）/ `none`（扁平）；圆角 24px、标题 17px。
- **`c-button` 重做**：全部胶囊化，高度 52 / 44 / 36；`default` / `ghost` 为玻璃材质，`primary` / `danger` 为渐变实心；新增 `circle` 圆形图标按钮；按压轻微缩小。
- **`c-dialog` 重做为 iOS 26 玻璃 Alert**：玻璃面板 + 发丝分隔线的文字按钮（确定加粗）。
- **`c-switch`** 调整为 iOS 比例（56×32 / 44×26），开启色 iOS 绿 `--cell-switch-on`，按压时滑块横向拉长。
- **`c-input`** 玻璃输入框（46px、圆角 14、聚焦品牌柔光环）；**`c-tabs` pill** 玻璃分段控件；**`c-popup`** 玻璃 Sheet + 抓取条；**`c-action-sheet`** 玻璃卡片 + 独立取消胶囊；**`c-toast`** 玻璃 HUD；**`c-cell-group`** 玻璃分组卡片；**`c-nav-bar`** 玻璃导航 + 40px 圆形玻璃按钮；**`c-tag`** 默认胶囊；**`c-avatar`** 默认蓝渐变玻璃球；**`c-progress`** 默认线宽 8 + 玻璃轨道。

### 设计令牌

- 新增玻璃材质令牌 `--cell-glass-*`（regular / clear / control）、`--cell-btn-glass-*`、`--cell-btn-fill-*`、`--cell-slider-*`、`--cell-switch-on`、`--cell-input-border` 等。
- 尺寸调整：`--cell-card-radius` / `--cell-sheet-radius` 24px、`--cell-btn-h*-` 36 / 44 / 52px、`--cell-input-h` 46px、`--cell-switch-w/h` 56×32、`--cell-dialog-radius` / `--cell-popup-radius` 28px。

### 示例与文档

- 示例小程序改为 Apple 风格彩色光晕壁纸；数据展示页新增项目进度 / 清透 / 工具条 / 扁平四种卡片示例与丰富内容；液态玻璃页新增 WebGL 玻璃滑块演示。
- 截图全部重生成并新增 `preview-glass-slider.png`；`scripts/preview.mjs` 同步运行 `SliderRenderer` 验证并截图。
- 文档同步更新：`docs/tokens.md`、各分类组件文档、`docs/glass.md`（新增 c-slider WebGL 章节）。

## [0.2.0] - 2026-12-30

按组件库方式重构：拆分为 28 个原子组件 + WebGL 真实液态玻璃引擎。

### 新增

- **基础组件**：`c-icon`（45 个内置单线图标 + 图片图标）、`c-button`、`c-divider`、`c-cell`、`c-cell-group`
- **表单组件**：`c-form`、`c-form-item`（`model` + `rules` 校验，支持 `required` / `pattern` / `min` / `max` / `len`）、`c-input`、`c-switch`、`c-slider`、`c-checkbox` / `c-checkbox-group`、`c-radio` / `c-radio-group`
- **数据展示**：`c-card`、`c-tag`、`c-badge`、`c-avatar`、`c-progress`
- **反馈组件**：`c-dialog`、`c-popup`、`c-action-sheet`、`c-toast`、`c-loading`
- **导航组件**：`c-nav-bar`、`c-tabs`、`c-tab-bar`
- **WebGL 液态玻璃引擎**（`miniprogram_dist/glass/`，移植自 `webgl-glass` 实验 v10）：
  - `dock-engine.js`：Dock 片元着色器（磨砂底座 + 液态透镜 + 离屏 UI 纹理）、按压升起 / 拖动跟手 / 速度拉伸 / 松手回弹的弹簧物理
  - `surface-engine.js`：圆角矩形玻璃面板折射 + 色散 + 可拖动凸透镜
  - `core.js`：着色器编译、mipmap 纹理、弹簧积分；`icons.js`：Canvas 2D SVG path 解析器与内置图标
- **`c-liquid-glass`**：WebGL 液态玻璃容器（玻璃面板 + 可拖动凸透镜 + CSS 降级）
- **`c-tab-bar`**：WebGL 液态玻璃底部标签栏（`src` 背景纹理；无 `src` / `fallback` / WebGL 失败自动降级为 CSS 磨砂 Dock）
- 示例小程序重构为分类结构：首页 + 基础 / 表单 / 数据展示 / 反馈 / 导航 / 液态玻璃 六个页面，首页支持深浅主题切换
- 文档重构：快速开始、设计令牌、液态玻璃（WebGL）、按分类的组件文档、扩展指南；新增 9 张由真实 WXSS / WebGL 引擎生成的截图
- `scripts/preview.mjs`：除抽取真实 WXSS 渲染常规页面外，还能在浏览器中直接运行 `glass/*.js` 验证并截图 WebGL 效果

### 移除

- 旧版业务组合型组件（`c-glass` / `c-dock` / `c-sheet` / `c-segmented` / `c-composer` / `c-bubble` / `c-hero-stat` / `c-search-bar` 以及旧 `c-cell` / `c-nav-bar`），由原子组件组合替代

## [0.1.0] - 2026-12-30

首个公开版本（已被 0.2.0 重构替代）。

### 新增

- 10 个应用场景组合组件（`c-glass` `c-dock` `c-nav-bar` `c-sheet` `c-cell` `c-segmented` `c-composer` `c-bubble` `c-hero-stat` `c-search-bar`）
- 设计令牌 `tokens.wxss` / `base.wxss`
- 五屏预设 + 组件实验室示例小程序与完整文档
