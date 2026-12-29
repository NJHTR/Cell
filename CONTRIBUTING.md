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
- 默认扁平、克制用色；真正的液态玻璃只由 `glass/` 引擎渲染（`c-liquid-glass` / `c-tab-bar`），其余 CSS 玻璃只是近似材质。
- 所有颜色 / 尺寸走 `--cell-*` 令牌，并写浅色兜底值。
- 不引入第三方运行时依赖，保证拷贝 `miniprogram_dist` 即可使用。
- 不提交 `demo/project.private.config.json`、`node_modules/` 等本地文件。
