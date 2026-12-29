# 组件文档

| 组件 | 说明 |
|---|---|
| [c-glass](./c-glass.md) | 玻璃表面容器：liquid / frost / flat 三种材质 |
| [c-dock](./c-dock.md) | 悬浮玻璃 Dock：磨砂底座 + 液态玻璃滑块 |
| [c-nav-bar](./c-nav-bar.md) | 页面导航行：圆形液态玻璃菜单按钮 + 标题 |
| [c-sheet](./c-sheet.md) | 列表卡片容器 |
| [c-cell](./c-cell.md) | 列表项：状态三角 + 语义色 + 箭头 |
| [c-segmented](./c-segmented.md) | 分段控制：弹性滑块 |
| [c-composer](./c-composer.md) | AI 输入条：相机 + 输入 + 发送 |
| [c-bubble](./c-bubble.md) | 消息气泡：AI / 用户两种样式 |
| [c-hero-stat](./c-hero-stat.md) | 大数字指标 + 三列小指标 |
| [c-search-bar](./c-search-bar.md) | 搜索框：只读入口 / 可清空 |

通用约定：

- 所有组件都支持 `custom-class` 外部类（`externalClasses: ['custom-class']`），用于从外部覆盖根节点样式，例如 `<c-sheet custom-class="my-sheet">`。
- 组件不写外部 `margin`（`c-bubble` 的消息间距除外），布局间距由页面控制。
- 所有颜色 / 尺寸来自 `--cell-*` 令牌，可在 `app.wxss` 覆盖，详见[设计令牌](../tokens.md)。
- 示例代码中的 `bind:click`、`bind:change` 等均为自定义事件，`bindtap` 为原生冒泡事件。
