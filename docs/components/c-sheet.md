# c-sheet · 列表卡片容器

包住 `c-cell` 的圆角卡片容器。默认 `flat`：白底 + 1px 细线 + 28px 圆角，无阴影无模糊（v12 起的克制风格）；也可切换为玻璃材质。

![列表卡片](../images/preview-todo-light.png)

## 基础用法

```xml
<c-sheet>
  <c-cell title="监理规划" meta="常用 · 已签认 · 2026-09" status="default" tone="gray" chevron divider="{{false}}" clickable bind:click="onDocTap" />
  <c-cell title="监理实施细则" meta="12 份 · 高大模板等" status="default" tone="gray" chevron clickable bind:click="onDocTap" />
  <c-cell title="施工图纸" meta="48 份 · 结构 / 建筑" status="down" tone="gray" chevron clickable bind:click="onDocTap" />
</c-sheet>
```

```json
{
  "usingComponents": {
    "c-sheet": "/components/cell/c-sheet/index",
    "c-cell": "/components/cell/c-cell/index"
  }
}
```

玻璃材质（如特殊面板）：

```xml
<c-sheet variant="frost">
  <c-cell title="离线可用" meta="已下载 24 份 · 86 MB" status="green" tone="green" right="可离线打开" divider="{{false}}" />
</c-sheet>

<c-sheet variant="liquid" fallback="{{isLowEnd}}">
  <c-cell title="同步状态" meta="上次同步 09:02" status="default" tone="green" right="已同步" divider="{{false}}" />
</c-sheet>
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `variant` | `String` | `'flat'` | 材质：`flat`（扁平卡片）\| `frost`（磨砂玻璃）\| `liquid`（液态玻璃） |
| `radius` | `Number` | `0` | 圆角（px）；`0` 使用预设 `28px`（`--cell-sheet-radius`） |
| `fallback` | `Boolean` | `false` | 降级为实心表面（对 `flat` 无效） |

## 事件

无。

## 插槽（Slots）

| 插槽 | 说明 |
|---|---|
| 默认插槽 | 卡片内容，通常是 `c-cell` 列表 |

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-sheet` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| 圆角 | `28px`（`--cell-sheet-radius`） |
| 内边距 | `2px 18px`（`--cell-sheet-pad-x` 为左右 18px） |
| 扁平底色 / 描边 | `--cell-flat-card` / `1px solid --cell-flat-line` |
| 磨砂 | 26px 模糊 + 乳白渐变 + 顶部高光 + 投影 |
| 液态 | 155° 三色渐变 + 4 层内阴影 + 投影 |

相关令牌：`--cell-sheet-radius`、`--cell-sheet-pad-x`、`--cell-flat-card/line`、`--cell-frost-*`、`--cell-liquid-*`、`--cell-solid-*`。

## 注意事项

- **不写外部 margin**：卡片与上方内容的间距由页面控制（示例里用 `.gap-16 { margin-top: 16px }` 包裹）。
- 列表里的**第一项 `c-cell` 请传 `divider="{{false}}"`**，否则第一行上方会多一条分隔线。
- 玻璃材质的 `c-sheet` 不要用在长滚动列表里（性能原因），见[液态玻璃原理 · 性能建议](../liquid-glass.md#性能建议)。
- 卡片内部宽度由 `c-sheet` 的内边距决定，`c-cell` 会自适应撑满。
