# c-dock · 悬浮玻璃 Dock

磨砂玻璃底座 + 跟随选中项滑动的液态玻璃滑块 + 可选红点角标的悬浮底部导航。

![Dock 浅色](../images/preview-todo-light.png)

## 基础用法

```xml
<c-dock
  fixed
  value="{{active}}"
  items="{{dockItems}}"
  bind:change="onDockChange"
/>
```

```js
Page({
  data: {
    active: 'todo',
    dockItems: [
      { key: 'todo', label: '待办', icon: '/assets/icons/todo.png', iconActive: '/assets/icons/todo-active.png', badge: 3 },
      { key: 'work', label: '记录', icon: '/assets/icons/work.png' },
      { key: 'agent', label: '工作台', icon: '/assets/icons/agent.png' },
      { key: 'kb', label: '资料', icon: '/assets/icons/kb.png' },
      { key: 'me', label: '我', icon: '/assets/icons/me.png' },
    ],
  },
  onDockChange(e) {
    const key = e.detail.key;
    this.setData({ active: key });
    // 如果是多页面结构，在这里 wx.redirectTo({ url: ROUTES[key] })
  },
});
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `Array` | `[]` | 导航项数组，见下方 `item` 结构 |
| `value` | `String` | `''` | 当前选中项的 `key`（受控）。不传或匹配不到时默认选中第一项 |
| `fixed` | `Boolean` | `false` | 固定在屏幕底部：`left/right: 16px`、`bottom: 22px + 安全区`、`z-index: 30` |

### item 结构

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `key` | `String` | 是（建议） | 唯一标识，不传则用下标字符串 |
| `label` | `String` | 否 | 标签文字（10px） |
| `icon` | `String` | 否 | 未选中图标地址（本地 / 网络 / `data:image/svg+xml,...`），建议 22×22 |
| `iconActive` | `String` | 否 | 选中图标地址；不传则沿用 `icon`（选中态仅变色） |
| `badge` | `Number \| String` | 否 | 红点角标数字；`0` / 空不显示；`> 99` 显示 `99+` |

## 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ key, item }` | 点击了非当前项。`item` 是归一化后的项对象（含 `_badge` 等内部字段）。组件会先内部高亮该项并移动滑块，页面切换状态后请同步更新 `value` |

## 插槽

无。

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-dock` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| Dock 高度 / 内边距 / 圆角 | `58px` / `2px` / `29px`（满圆胶囊） |
| 滑块高度 / 圆角 / 缝隙 | `54px` / `27px` / 与底座缝隙 `2px` |
| 底座模糊 | `blur(18px) saturate(135%)` |
| 选中项颜色 | 浅色 `#1F7AEC`，深色 `#A8D2FF` |
| 连续曲率圆角 | `corner-shape: superellipse(1.35)`，不支持时回落普通圆角 |
| 滑块过渡 | `transform .34s cubic-bezier(.34, 1.4, .64, 1)`，`width .26s` |
| 角标 | 高 16px，字号 10px / 700，底色 `--cell-danger`，外环 `1.5px var(--cell-badge-ring)` |

相关令牌：`--cell-dock-h`、`--cell-dock-pad`、`--cell-dock-radius`、`--cell-dock-item-h`、`--cell-dock-item-radius`、`--cell-squircle`、`--cell-dock-bg-a/b`、`--cell-dock-border`、`--cell-dock-shadow`、`--cell-dock-active`、`--cell-blob-*`、`--cell-blur-dock`、`--cell-badge-ring`、`--cell-danger`。

## 定位建议

- `fixed` 适合「一页一 tab」的多页面结构；组件库示例的做法是每个页面底部都放一个 `c-dock`，`change` 时 `wx.redirectTo` 到对应页面。
- 单页多视图（`hidden`/`wx:if` 切换）时，把 `c-dock` 放在页面外层即可。
- 需要 `absolute` 定位（例如放进自定义的手机壳容器）时不要传 `fixed`，给组件传 `style` 或 `custom-class`：

```xml
<c-dock style="position:absolute;left:16px;right:16px;bottom:22px;" value="todo" items="{{items}}" />
```

（组件宿主节点由页面样式控制定位，内部 `.cell-dock` 为 `position: relative` 占满宿主宽度。）

## 注意事项

- **图标颜色**：`<image>` 不能像 SVG 那样跟随 `currentColor`，所以选中态建议准备两张图（`icon` / `iconActive`）。示例项目的 `demo/utils/icons.js` 演示了用单线 SVG + `encodeURIComponent` 动态生成 `data-uri` 并按主题换色。
- **滑块测量**：依赖 `SelectorQuery` 获取 Dock 与各项的位置；请在组件渲染完成后（数据先准备好）再展示 Dock。若 Dock 一开始处于 `display: none`，首次测量会失败（滑块不显示），显示后再次改变 `value` 即可恢复。
- **受控组件**：`value` 改变时滑块会平滑滑到新位置；点击时会在内部先更新高亮并触发 `change`，页面即使不改 `value` 视觉上也会响应。
- **角标位置**：`top: 3px; right: 15px` 按 5 等分 375px 屏幕调校，如果 Dock 只有 2–3 项或宽度很窄，可以用 `custom-class` 覆盖 `.cell-dock__badge` 的 `right`。
