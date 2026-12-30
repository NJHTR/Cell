# 组件文档

按 Element Plus 式分类组织的原子组件，共 40 个组件 + 1 套 WebGL 液态玻璃引擎；也可以在[在线展示站](https://njhtr.github.io/Cell/)里交互式查看每个组件的形态与源码——展示站本身就由这些组件搭建（`c-tabs` / `c-menu` / `c-breadcrumb` / `c-card` / `c-segmented` / `c-code-block` / `c-search-bar` / `c-table` / `c-alert` 等）。

| 分类 | 文档 | 组件 |
|---|---|---|
| 基础（5） | [basic.md](./basic.md) | `c-icon` `c-button` `c-divider` `c-cell` `c-cell-group` |
| 表单输入（15） | [form.md](./form.md) | `c-form` `c-form-item` `c-input` `c-textarea` `c-code-input` `c-search-bar` `c-stepper` `c-select` `c-segmented` `c-switch` `c-slider` `c-checkbox` `c-checkbox-group` `c-radio` `c-radio-group` |
| 数据展示（7） | [data.md](./data.md) | `c-card` `c-table` `c-code-block` `c-tag` `c-badge` `c-avatar` `c-progress` |
| 反馈（7） | [feedback.md](./feedback.md) | `c-dialog` `c-popup` `c-drawer` `c-action-sheet` `c-alert` `c-toast` `c-loading` |
| 导航（5） | [navigation.md](./navigation.md) | `c-nav-bar` `c-tabs` `c-menu` `c-breadcrumb` `c-tab-bar` |
| 液态玻璃（WebGL）（1） | [../glass.md](../glass.md) | `c-liquid-glass` · `c-tab-bar`（WebGL 模式）· `c-slider`（`src` 模式）· `glass/*.js` 引擎 |

## 表单输入一族怎么选

| 需求 | 组件 |
|---|---|
| 单行文本 / 密码 / 数字 / 身份证 | `c-input` |
| 多行文本、字数统计 | `c-textarea` |
| 6 位（或任意位）验证码、掩码 | `c-code-input` |
| 搜索框 / 跳转独立搜索页 | `c-search-bar` |
| 数量加减 | `c-stepper` |
| 从固定选项里选一个（底部面板） | `c-select` |
| 2–5 个并列选项、按住就能拖着换 | `c-segmented` |
| 布尔开关 / 连续数值 | `c-switch` / `c-slider` |
| 多选 / 单选 | `c-checkbox-group` / `c-radio-group` |
| 统一校验与错误提示 | `c-form` + `c-form-item` |

通用约定：

- 视觉语言为 iOS 26 Liquid Glass：默认材质是玻璃（`--cell-glass-*`），按钮为胶囊，卡片圆角 24px、弹窗圆角 28px。
- 所有组件支持 `custom-class` 外部类，用于从外部覆盖根节点样式。
- 组件不写外部 `margin`（自带定位的 `c-nav-bar` / `c-dialog` / `c-popup` / `c-drawer` / `c-action-sheet` / `c-toast` / `c-tab-bar` 除外）。
- 所有颜色 / 尺寸来自 `--cell-*` 令牌，可在 `app.wxss` 覆盖，详见[设计令牌](../tokens.md)。
- 表单类组件（`c-input` / `c-textarea` / `c-code-input` / `c-search-bar` / `c-stepper` / `c-select` / `c-segmented` / `c-switch` / `c-slider` / `c-checkbox-group` / `c-radio-group` / `c-tabs` / `c-tab-bar`）均为受控组件：事件抛出后由页面回写 `value`。
