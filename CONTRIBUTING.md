# 贡献指南

感谢你愿意改进 Cell UI！完整的组件规范、开发流程与版本约定见 [docs/extending.md](./docs/extending.md)。

## 快速检查清单

1. 从 `dev` 分支切出功能分支：`git checkout -b feat/c-xxx` 或 `fix/c-xxx`。
2. 组件放在 `miniprogram_dist/c-xxx/`，按规范补齐 `index.{json,wxml,wxss,js}`。
3. 新令牌先加到 `scripts/tokens.mjs`，再执行 `npm run build`（会同步 `demo/cell`）。
4. 在 `demo/pages/lab` 加入展示，在 `docs/components/` 补组件文档。
5. 执行 `npm run check`；改了样式可执行 `node scripts/preview.mjs` 刷新截图。
6. 更新 `CHANGELOG.md` 的 `[Unreleased]`，向 `dev` 分支提 PR。

## 提交信息

```
feat(c-pill): 新增状态胶囊组件
fix(c-dock): 修复首次隐藏后滑块不显示
docs(tokens): 补充深色主题覆盖示例
```

## 原则

- 保持小而克制：默认扁平无阴影，只有 Dock 与导航圆形按钮使用玻璃材质。
- 所有颜色 / 尺寸走 `--cell-*` 令牌，并为浅色主题提供兜底值。
- 不引入第三方运行时依赖，保证拷贝 `miniprogram_dist` 即可使用。
- 不提交 `demo/project.private.config.json`、`node_modules/` 等本地文件。
