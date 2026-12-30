# 组件文档

按 Element Plus 式分类组织的原子组件，共 28 个组件 + 1 套 WebGL 液态玻璃引擎：

| 分类 | 文档 | 组件 |
|---|---|---|
| 基础组件 | [basic.md](./basic.md) | `c-icon` `c-button` `c-divider` `c-cell` `c-cell-group` |
| 表单组件 | [form.md](./form.md) | `c-form` `c-form-item` `c-input` `c-switch` `c-slider` `c-checkbox` `c-checkbox-group` `c-radio` `c-radio-group` |
| 数据展示 | [data.md](./data.md) | `c-card` `c-tag` `c-badge` `c-avatar` `c-progress` |
| 反馈组件 | [feedback.md](./feedback.md) | `c-dialog` `c-popup` `c-action-sheet` `c-toast` `c-loading` |
| 导航组件 | [navigation.md](./navigation.md) | `c-nav-bar` `c-tabs` `c-tab-bar` |
| 液态玻璃（WebGL） | [../glass.md](../glass.md) | `c-liquid-glass` · `c-tab-bar`（WebGL 模式）· `c-slider`（`src` 模式）· `glass/*.js` 引擎 |

通用约定：

- 视觉语言为 iOS 26 Liquid Glass：默认材质是玻璃（`--cell-glass-*`），按钮为胶囊，卡片圆角 24px、弹窗圆角 28px。
- 所有组件支持 `custom-class` 外部类，用于从外部覆盖根节点样式。
- 组件不写外部 `margin`（自带定位的 `c-nav-bar` / `c-dialog` / `c-popup` / `c-action-sheet` / `c-toast` / `c-tab-bar` 除外）。
- 所有颜色 / 尺寸来自 `--cell-*` 令牌，可在 `app.wxss` 覆盖，详见[设计令牌](../tokens.md)。
- 表单类组件（`c-input` / `c-switch` / `c-slider` / `c-checkbox-group` / `c-radio-group` / `c-tabs` / `c-tab-bar`）均为受控组件：事件抛出后由页面回写 `value`。
