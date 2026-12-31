# Cell UI

> 微信小程序 · Liquid Glass 液态玻璃组件库
> 原生 `wxml + wxss + js`，零第三方依赖，**40 个原子组件** + **WebGL 真实液态玻璃引擎** + 可直接导入微信开发者工具运行的示例小程序。

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![miniprogram](https://img.shields.io/badge/miniprogram-%E5%8E%9F%E7%94%9F%E7%BB%84%E4%BB%B6-07C160.svg)](#)
[![components](https://img.shields.io/badge/components-40-1F7AEC.svg)](./docs/components/)
[![glass](https://img.shields.io/badge/glass-WebGL%20%E7%9C%9F%E6%8A%98%E5%B0%84-8B5CF6.svg)](./docs/glass.md)

**🔗 在线文档与交互演示：[https://njhtr.github.io/Cell/](https://njhtr.github.io/Cell/)** —— 每个组件都可以切换类型 / 尺寸 / 状态等形态，预览与 WXML / JS 源码同步更新，并内置真实运行的 WebGL 液态玻璃演示。
>
> **吃自己的狗粮**：展示站本身就是用 Cell UI 组件搭建的——顶栏（`c-tabs` / `c-search-bar` / `c-button` / `c-tag`）、侧边栏与页面目录（`c-menu`）、面包屑（`c-breadcrumb`）、演示卡片（`c-card` + `c-segmented` + `c-code-block`）、API 表格（`c-table`）、命令面板（`c-search-bar` + `c-menu`）与提示（`c-alert`）。搭建过程中发现缺少的 `c-menu`、`c-breadcrumb`、`c-code-block` 已补进组件库。

---

## 预设效果

示例小程序是一个**通用组件展厅**（不含任何业务场景内容）：首页按 6 个分类索引 40 个组件，各分类页直接罗列组件的全部基础形态；整体采用 **iOS 26 Liquid Glass** 视觉语言（参考 Apple HIG 与开源复刻项目的玻璃滑块 / 卡片 / 弹窗形态）；「液态玻璃」页直接在微信 WebGL 画布上运行真实折射着色器：

<table>
  <tr>
    <td align="center"><img src="docs/images/preview-glass.png" width="200" alt="WebGL 液态玻璃"><br><sub>WebGL 液态玻璃 · 常态</sub></td>
    <td align="center"><img src="docs/images/preview-glass-press.png" width="200" alt="WebGL 液态玻璃按压"><br><sub>按住 Dock 选中项 → 升起液态透镜</sub></td>
    <td align="center"><img src="docs/images/preview-glass-slider.png" width="200" alt="WebGL 液态玻璃滑块"><br><sub>按住滑块拖动 → 透镜折射轨道与湖面</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center"><img src="docs/images/preview-home.png" width="200" alt="首页"><br><sub>首页 · 分类索引</sub></td>
    <td align="center"><img src="docs/images/preview-basic.png" width="200" alt="基础组件"><br><sub>基础 · Icon / 玻璃 Button / Cell</sub></td>
    <td align="center"><img src="docs/images/preview-form.png" width="200" alt="表单组件"><br><sub>表单 · Input 家族 / Select / Switch / Slider …</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/preview-data.png" width="200" alt="数据展示"><br><sub>数据展示 · 四种材质 Card / Table / Tag / Badge …</sub></td>
    <td align="center"><img src="docs/images/preview-dialog.png" width="200" alt="弹窗"><br><sub>反馈 · iOS 玻璃 Alert 弹窗</sub></td>
    <td align="center"><img src="docs/images/preview-navigation.png" width="200" alt="导航组件"><br><sub>导航 · NavBar / 玻璃 Tabs / TabBar</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/images/preview-feedback.png" width="200" alt="反馈组件"><br><sub>反馈 · Dialog / Popup / Drawer / Alert / Toast / Loading</sub></td>
  </tr>
</table>

> 截图由 `scripts/preview.mjs` 生成：常规组件页抽取 `miniprogram_dist` 里**真实的 WXSS** 渲染；液态玻璃页在无头浏览器里**直接运行 `miniprogram_dist/glass/*.js` 的 WebGL 引擎**（Dock / 玻璃面板 / 玻璃滑块三套着色器），与小程序端同一套代码。

---

## 3D 资产（Blender 建模）

用 Blender 4.5 LTS 脚本生成的一套液态玻璃 3D 品牌资产（脚本在 `scripts/blender/`，模型与导出在 `3d/`，透明渲染图在 `site/assets/3d/`）；首页 Hero 主视觉与底部 CTA 已直接使用这些渲染图：

<img src="docs/images/3d-kit-dark.webp" alt="Cell UI 3D 液态玻璃资产" width="720" />

- 模型：`cell-emblem` · `glass-button` · `glass-switch` · `glass-slider` · `glass-lens` · `glass-panel` · `glass-kit` · `studio-kit` · `device-kit`（GLB / OBJ / STL / BLEND）
- 渲染：`site/assets/3d/*.webp`（透明背景，深浅主题通用）
- 重新生成：`BLENDER_BIN=/path/to/blender npm run render:3d`
- 实验场 01：独立实验页 `site/experiment/`（线上 `/experiment/`）——编辑式产品发布页：概念手机 Blender 建模（`device-kit`）+ 贯穿全页的手机（Hero → 概览停靠 → On Device 30 帧连续旋转 / 翻转 → 拆解舞台接力）+ 滚动驱动 40 帧动态爆炸拆解图（旋转 / 平移 / 展开 / 镜头推拉，可点击图层看隔离特写）+ 设备家族（四台按 Apple 官方尺寸图建模的真实设备，可切正反面）+ 8 个影棚组件图录 + 互动 Playground，不改动首页；参考站拆解笔记见 [docs/research/webgl-3d-design-refs.md](./docs/research/webgl-3d-design-refs.md)
- 详情见 [3d/README.md](./3d/README.md)

---

## 组件一览

组件按 Element Plus 式思路原子化拆分，不绑定业务；表单一族按「输入内容 → 校验收集」组合使用。

### 基础（5）

| 组件 | 说明 |
|---|---|
| [`c-icon`](./docs/components/basic.md#c-icon-图标) | 图标：48 个内置单线图标 + 图片 `src`，`size` / `color` / `spin` |
| [`c-button`](./docs/components/basic.md#c-button-按钮) | 按钮：玻璃 / 实心 / 着色玻璃 / 危险，`large` / `default` / `small`，`circle` 圆形图标、`plain` / `block` / `loading` / `disabled` |
| [`c-divider`](./docs/components/basic.md#c-divider-分割线) | 分割线：文字 / 虚线 / 左右内缩 / 文字位置 |
| [`c-cell`](./docs/components/basic.md#c-cell-单元格) | 单元格：图标、状态三角、标题 / 描述、右侧文字、箭头、禁用 |
| [`c-cell-group`](./docs/components/basic.md#c-cell-group-单元格组) | 单元格组：圆角玻璃卡片容器 + 分组标题 |

### 表单输入（15）

| 组件 | 说明 |
|---|---|
| [`c-form`](./docs/components/form.md#c-form-表单) | 表单容器：`model` + `rules` 统一校验，`validate(callback)` / `validateField` / `clearValidate` |
| [`c-form-item`](./docs/components/form.md#c-form-item-表单项) | 表单项：标签、必填星号、错误提示、`left` / `right` / `top` |
| [`c-input`](./docs/components/form.md#c-input-输入框) | 输入框：`text` / `password` / `number` / `digit` / `idcard`、`clearable`、前后图标与插槽、对齐、大尺寸 |
| [`c-textarea`](./docs/components/form.md#c-textarea-文本域) | 文本域：多行输入、字数统计、自动高度、最大长度（`-1` 不限）、禁用 / 只读 |
| [`c-code-input`](./docs/components/form.md#c-code-input-验证码输入) | 验证码输入：分格玻璃格、4 / 6 位任意配置、`mask` 掩码、仅数字 / 任意字符、输满触发 `complete` |
| [`c-search-bar`](./docs/components/form.md#c-search-bar-搜索栏) | 搜索栏：胶囊玻璃搜索框、清空、可选取消按钮、`readonly` 跳转形态 |
| [`c-stepper`](./docs/components/form.md#c-stepper-步进器) | 步进器：玻璃胶囊 `− 值 +`、`min` / `max` / `step`、边界 `overlimit` |
| [`c-select`](./docs/components/form.md#c-select-选择器) | 选择器：玻璃输入框触发器 + 底部选项面板，支持字符串 / 对象选项、禁用项、标题 |
| [`c-segmented`](./docs/components/form.md#c-segmented-分段控件) | 分段控件：2–5 个互斥选项的玻璃胶囊，按住选中项左右拖动可切换（1:1 跟手、跨段即选中、松手弹性吸附） |
| [`c-switch`](./docs/components/form.md#c-switch-开关) | 开关：默认 / 小尺寸、自定义颜色、禁用 |
| [`c-slider`](./docs/components/form.md#c-slider-滑块) | **液态玻璃滑块**：6px 中性半透明轨道 + 实心强调色填充 + 26px 纯白圆钮（按住弹起为 32px 透明玻璃透镜）；传 `src` 切换到 WebGL 真折射透镜 |
| [`c-checkbox` / `c-checkbox-group`](./docs/components/form.md#c-checkbox--c-checkbox-group-复选框) | 复选框 / 复选框组：独立或分组受控，方形 / 圆形 |
| [`c-radio` / `c-radio-group`](./docs/components/form.md#c-radio--c-radio-group-单选框) | 单选框 / 单选框组：独立或分组受控 |

### 数据展示（7）

| 组件 | 说明 |
|---|---|
| [`c-card`](./docs/components/data.md#c-card-卡片) | 卡片：`regular` 磨砂（默认）/ `clear` 清透 / `control` 厚玻璃 / `none` 扁平，标题 + 附加操作 |
| [`c-table`](./docs/components/data.md#c-table-表格) | 表格：`columns` + `data` 数据驱动、`flex` 权重 / 对齐 / 省略、斑马纹、小尺寸、可点击行、空状态 |
| [`c-tag`](./docs/components/data.md#c-tag-标签) | 标签：5 种语义 × 3 种效果（light / dark / plain）、可关闭 |
| [`c-badge`](./docs/components/data.md#c-badge-徽标) | 徽标：数字 / 红点 / `max` 上限 / 自定义颜色 |
| [`c-avatar`](./docs/components/data.md#c-avatar-头像) | 头像：图片 / 文字 / 图标、尺寸、圆 / 方 |
| [`c-code-block`](./docs/components/data.md#c-code-block-代码块) | 代码块：文件图标 + 文件名 + 语言标签 + 复制按钮（`copy` 事件）+ 可横向滚动的等宽代码区 |
| [`c-progress`](./docs/components/data.md#c-progress-进度条) | 进度条：百分比、线宽、颜色、4 种状态 |

### 反馈（7）

| 组件 | 说明 |
|---|---|
| [`c-dialog`](./docs/components/feedback.md#c-dialog-弹窗) | 弹窗：iOS 26 玻璃 Alert（面板玻璃 + 发丝线文字按钮）、`confirm` / `cancel` / `close` |
| [`c-popup`](./docs/components/feedback.md#c-popup-弹出层) | 弹出层：`bottom` / `center` / `top` / `left` / `right` |
| [`c-drawer`](./docs/components/feedback.md#c-drawer-侧边抽屉) | 侧边抽屉：左右滑出的玻璃面板，标题 / 关闭按钮、可滚动内容区、`footer` 插槽 |
| [`c-action-sheet`](./docs/components/feedback.md#c-action-sheet-动作面板) | 动作面板：操作列表、次级说明、禁用、危险色 |
| [`c-alert`](./docs/components/feedback.md#c-alert-提示条) | 提示条：`primary` / `success` / `warning` / `danger` 四种语义、可关闭、自定义图标、插槽 |
| [`c-toast`](./docs/components/feedback.md#c-toast-轻提示) | 轻提示：函数式调用 `open` / `success` / `fail` / `warning` / `loading` |
| [`c-loading`](./docs/components/feedback.md#c-loading-加载) | 加载中：尺寸、文字、纵向排列 |

### 导航（5）

| 组件 | 说明 |
|---|---|
| [`c-nav-bar`](./docs/components/navigation.md#c-nav-bar-顶部导航栏) | 顶部导航：自动适配状态栏、返回 / 菜单 / 隐藏、左右与标题插槽 |
| [`c-tabs`](./docs/components/navigation.md#c-tabs-标签页) | 标签页：`line` / `pill`、角标、横向滚动、滑动指示器 |
| [`c-menu`](./docs/components/navigation.md#c-menu-垂直菜单) | 垂直菜单：分组标题、图标、说明、角标、标签、附加文本；受控 `value` 高亮，`change` 事件 |
| [`c-breadcrumb`](./docs/components/navigation.md#c-breadcrumb-面包屑) | 面包屑：图标、分隔符、禁用项、`small` 尺寸，最后一项为当前页，`select` 事件 |
| [`c-tab-bar`](./docs/components/navigation.md#c-tab-bar-底部标签栏) | 底部标签栏：**WebGL 液态玻璃 Dock**（按下升起透镜 / 拖动跟手 / 松手回弹），无 `src` 自动 CSS 降级 |

### 液态玻璃（WebGL）（1 + 引擎）

| 组件 | 说明 |
|---|---|
| [`c-liquid-glass`](./docs/glass.md#c-liquid-glass-液态玻璃容器) | 液态玻璃容器：WebGL 真折射面板 + 可拖动凸透镜（放大 / 折射 / 弹簧跟随） |
| `glass/*.js` | WebGL 引擎：`DockRenderer` / `SurfaceRenderer` / `SliderRenderer` + 着色器 + 弹簧物理，供 `c-tab-bar` / `c-liquid-glass` / `c-slider` 按需复用 |

---

## 为什么是「真」液态玻璃

`c-liquid-glass`、`c-tab-bar`、`c-slider`（WebGL 模式）的玻璃不是 CSS 毛玻璃近似，而是 WebGL 片元着色器逐像素计算（移植自微信小程序 `webgl-glass` 实验的着色器与弹簧物理；滑块 / 卡片 / 弹窗的交互形态参考 iOS 26 Liquid Glass 的公开复刻实现）：

- **统一材质**：三个 WebGL 引擎（Dock / Surface / Slider）与全部 CSS 玻璃组件共用同一套材质——`glass/material.js` 集中参数与 GLSL 函数（色彩分级、淡染色玻璃体、发丝高光边、内圈阴影、径向光池、液滴高光点），CSS 侧统一走 `--cell-glass-*` 令牌与 `saturate(135%) contrast(106%)`，所以面板、滑块、Dock 看起来是同一种玻璃；
- **折射，不画高光**：用圆角矩形的有向距离场（SDF）求边缘法线，在 28px 倒角带内按法线方向偏移采样背景纹理（越贴边弯折越强），R/G/B 三通道错位产生明显色散彩边；玻璃体保持干净——只有极轻提亮、淡染色和一圈很淡的内折射阴影，边缘只留一条游走的发丝高光边（受光弧亮、背面暗，像 conic 渐变一样随手指滑动），不画大面积倒角渐变；
- **液体交互**：光源方向默认左上、手指按下时转向手指，手指 / 透镜处有柔和径向光池；按住凸透镜会弹性胀大并加深折射（press-time lensing），拖动时沿速度方向拉长成水滴拖尾、松手回弹；Dock、滑块旋钮与透镜共用同一套材质与物理（Dock 选中项升起时折射加深 1.35×、速度拉伸、投影抬高与光池）；
- **放大透镜**：按住 Dock 选中项时，选中胶囊「升起」为液态透镜——以自身中心缩放采样（`zoom = 1 + 0.22 * lift`），图标与文字被一起放大折射；玻璃面板与滑块的液滴透镜按下时同样胀大 / 弹起，轨道与填充在透镜内被弯折放大；
- **弹性运动**：临界阻尼弹簧驱动位置 / 宽度 / 升起高度 / 速度拉伸（越快越被拉长压扁），松手吸附到最近标签并落回扁平胶囊；
- **UI 纹理**：图标（SVG path 解析器绘制到离屏 2D 画布）与标签文字作为透明度蒙版上传为纹理，由着色器按选中态着色，因此能被透镜真实折射。

运行前提：WebGL 无法直接读取下层 WXML 画面，所以需要传入与页面背景一致的**背景图纹理** `src`（示例用全屏 `<image mode="scaleToFill">`）。没有 `src`、WebGL 不可用或传 `fallback` 时，组件自动降级为 CSS 磨砂 / 玻璃版本。详见[液态玻璃文档](./docs/glass.md)。

---

## 快速开始（30 秒）

**方式一：直接拷贝（推荐，零构建）**

1. 把 [`miniprogram_dist`](./miniprogram_dist) 整个文件夹拷到你的小程序项目里，重命名为 `cell`（例如 `components/cell/`）。
2. 在 `app.wxss` 顶部引入令牌与图标：

```css
@import "./components/cell/tokens.wxss";
@import "./components/cell/base.wxss";
```

3. 在页面 JSON 里声明要用的组件：

```json
{
  "usingComponents": {
    "c-button": "/components/cell/c-button/index",
    "c-input": "/components/cell/c-input/index",
    "c-code-input": "/components/cell/c-code-input/index",
    "c-cell": "/components/cell/c-cell/index",
    "c-cell-group": "/components/cell/c-cell-group/index"
  }
}
```

4. 在 WXML 里使用：

```xml
<c-cell-group title="账号信息">
  <c-cell title="当前项目" value="Cell UI" arrow clickable border="{{false}}" bind:click="onProjectTap" />
</c-cell-group>
<c-input value="{{phone}}" type="number" prefix-icon="phone" clearable bind:input="onPhoneInput" />
<c-button type="primary" block bind:click="onSubmit">提交</c-button>
```

**方式二：npm（需在开发者工具里「构建 npm」）**

```bash
npm i @njhtr/cell
```

```json
{
  "usingComponents": {
    "c-button": "@njhtr/cell/c-button/index"
  }
}
```

> 完整安装、主题切换、FAQ 见 [`docs/getting-started.md`](./docs/getting-started.md)。

---

## 运行示例小程序

用**微信开发者工具**导入本仓库的 [`demo`](./demo) 目录即可（`demo/cell` 是 `miniprogram_dist` 的同步副本，无需构建 npm）：

- 首页展示组件库概览（37 组件 / 45 图标 / 3 WebGL 引擎 / 2 主题）与 6 个分类入口。
- 各分类页按**组件形态**罗列：基础、表单、数据展示、反馈、导航——不包含任何具体业务内容，可直接当作组件用法手册翻阅。
- 首页「深色主题」开关演示令牌驱动的深浅主题切换。
- **液态玻璃页**：全屏背景图 + WebGL 液态玻璃容器（拖动凸透镜）+ WebGL 液态玻璃滑块 + WebGL 液态玻璃 Dock（按住选中项升起、拖动、松手回弹）。
- 导入时如提示 AppID 无效，选择「测试号」即可；或把 `demo/project.config.json` 的 `appid` 改成你自己的。

**在线演示站（GitHub Pages）**：[`site/`](./site) 目录是展示站源码（`npm run build:site` 生成 `runtime.css` / `glass-engine.js`，`npm run test:site` 在无头浏览器中冒烟测试），部署在 `gh-pages` 分支：[https://njhtr.github.io/Cell/](https://njhtr.github.io/Cell/)。

---

## 文档

| 文档 | 内容 |
|---|---|
| [在线文档与演示](https://njhtr.github.io/Cell/) | 交互式组件文档：形态切换 + 源码同步 + 实时 WebGL 演示 |
| [快速开始](./docs/getting-started.md) | 引入方式、主题切换、容器约定、兼容性与 FAQ |
| [设计令牌](./docs/tokens.md) | 全部 `--cell-*` 令牌表、覆盖主题、自定义主题 |
| [液态玻璃（WebGL）](./docs/glass.md) | 着色器与弹簧原理、`c-liquid-glass` / `c-slider` / `c-tab-bar` 用法、背景纹理要求、降级 |
| [基础组件](./docs/components/basic.md) | `c-icon` `c-button` `c-divider` `c-cell` `c-cell-group` |
| [表单组件](./docs/components/form.md) | `c-form` `c-form-item` `c-input` `c-textarea` `c-code-input` `c-search-bar` `c-stepper` `c-select` `c-segmented` `c-switch` `c-slider` `c-checkbox*` `c-radio*` |
| [数据展示](./docs/components/data.md) | `c-card` `c-table` `c-tag` `c-badge` `c-avatar` `c-progress` |
| [反馈组件](./docs/components/feedback.md) | `c-dialog` `c-popup` `c-drawer` `c-action-sheet` `c-alert` `c-toast` `c-loading` |
| [导航组件](./docs/components/navigation.md) | `c-nav-bar` `c-tabs` `c-tab-bar` |
| [扩展指南](./docs/extending.md) | 组件规范、新增组件、扩展 WebGL 玻璃、自定义图标 / 主题、发布 npm |
| [源码级研究：liquid-glass-react](./docs/research/liquid-glass-react-study.md) | 对参考库的逐文件研究、机制拆解与 Cell UI 吸收映射 |
| [更新日志](./CHANGELOG.md) | 版本记录 |

---

## 目录结构

```
Cell/
├── miniprogram_dist/          # ★ 核心产物：拷贝这个文件夹即可使用
│   ├── tokens.wxss            #   主题令牌（浅色 / 深色）—— 由脚本生成
│   ├── base.wxss              #   48 个 mask 图标 + 动画关键帧 —— 由脚本生成
│   ├── glass/                 #   WebGL 液态玻璃引擎（core / icons / material / dock-engine / surface-engine / slider-engine）
│   └── c-*/index.{wxml,wxss,js,json}   # 40 个组件
├── demo/                      # 示例小程序（通用组件展厅，微信开发者工具可直接导入）
│   ├── cell/                  # miniprogram_dist 的同步副本（生成）
│   ├── assets/bg-scene.jpg      # WebGL 演示场景图（1024×2048，scripts/build-scene.mjs 生成）
│   ├── pages/{index,basic,form,data,feedback,navigation,glass}/
│   └── utils/theme.js
├── site/                      # GitHub Pages 展示站（交互文档 + 实时 WebGL 演示）
├── docs/                      # 完整文档与截图
├── scripts/
│   ├── tokens.mjs             # 设计令牌 + 图标单一事实来源
│   ├── build-tokens.mjs       # 生成 tokens.wxss / base.wxss
│   ├── sync-demo.mjs          # 同步 miniprogram_dist → demo/cell
│   ├── check.mjs              # 仓库自检（结构 / JSON / JS 语法 / WXML 配对 / WXSS 令牌…）
│   ├── preview.mjs            # 生成文档截图（含在浏览器中运行真实 WebGL 引擎）
│   ├── build-scene.mjs        # 原创矢量生成 WebGL 演示场景图（demo/assets/bg-scene.jpg）
│   ├── build-site.mjs         # 构建展示站运行时资源（runtime.css / glass-engine.js）
│   └── test-site.mjs          # 展示站无头浏览器冒烟测试
├── package.json
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE
```

---

## 兼容性

- 基础库 **≥ 2.11**（CSS 变量、`:host`；WebGL 组件需要 canvas 2d 节点与离屏画布，建议 2.20+、真机调试）。
- 除 `c-liquid-glass` 外，其余 35 个组件不依赖 WebGL 即可使用（`c-slider` / `c-tab-bar` 传入 `src` 时才启用 WebGL，未传自动使用 CSS 形态），iOS / Android 微信 WebView 直接可用。
- `c-liquid-glass` / `c-tab-bar` / `c-slider` 在 WebGL 不可用、未传 `src` 或 `fallback` 时自动降级为 CSS 磨砂 / 玻璃样式。
- 深色主题通过 `.cell-theme-dark` 类 + 令牌切换；WebGL 组件额外支持 `theme="dark"`。

---

## License

[MIT](./LICENSE) © NJHTR
