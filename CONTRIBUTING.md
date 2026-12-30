# 贡献指南

感谢你愿意改进 Cell UI！完整的组件规范、WebGL 扩展方式与版本约定见 [docs/extending.md](./docs/extending.md)。

## 快速检查清单

1. 从 `dev` 分支切出功能分支：`git checkout -b feat/c-xxx` 或 `fix/c-xxx`。
2. 组件放在 `miniprogram_dist/c-xxx/`（原子组件，按 基础 / 表单 / 数据展示 / 反馈 / 导航 / 玻璃 分类），补齐 `index.{json,wxml,wxss,js}`。
3. 新令牌 / 新图标先加到 `scripts/tokens.mjs`（WebGL Dock 图标加到 `glass/icons.js`），再执行 `npm run build`。
4. 在 `demo/pages/<分类>` 加入演示，在 `docs/components/<分类>.md` 补文档，并更新 `README.md` 组件表。
5. 执行 `npm run check`；改了样式可执行 `node scripts/preview.mjs` 刷新截图。
6. 更新 `CHANGELOG.md` 的 `[Unreleased]`，向 `dev` 分支提 PR。

## 提交信息

```
feat(c-alert): 新增警告提示组件
fix(c-tab-bar): 修复 WebGL 失败时未降级
docs(glass): 补充透镜参数说明
```

## 原则

- 保持原子化：组件只做一件事，业务组合放在 demo 或业务项目中。
- 视觉语言遵循 iOS 26 Liquid Glass：默认材质为玻璃（`--cell-glass-*` 令牌）、胶囊按钮、大圆角同心（卡片 24 / 弹窗 28）、克制的投影与高光；参考 Apple HIG 与公开的 Liquid Glass 复刻项目（滑块按压升起透镜、卡片 regular/clear/control、弹窗发丝线文字按钮等）。
- 真正的折射玻璃只由 `glass/` 引擎渲染（`c-liquid-glass` / `c-tab-bar` / `c-slider` 的 `src` 模式），其余组件的玻璃是 CSS 材质 + `backdrop-filter`。
- 所有颜色 / 尺寸走 `--cell-*` 令牌，并写浅色兜底值。
- 不引入第三方运行时依赖，保证拷贝 `miniprogram_dist` 即可使用。
- 不提交 `demo/project.private.config.json`、`node_modules/` 等本地文件。
