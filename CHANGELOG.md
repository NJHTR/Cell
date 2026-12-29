# 更新日志

本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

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
