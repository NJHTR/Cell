# c-segmented · 分段控制

浅灰底槽 + 白色滑块的分段选择器，选中项下方滑块带弹性过渡。

![分段控制](../images/preview-work-light.png)

## 基础用法

```xml
<c-segmented options="{{['本周', '本月', '本季', '全部']}}" value="{{period}}" bind:change="onPeriodChange" />
```

```js
Page({
  data: { period: '本周' },
  onPeriodChange(e) {
    this.setData({ period: e.detail.value });
    // e.detail = { value: '本月', index: 1, label: '本月' }
  },
});
```

对象选项（显示文字与值分离）：

```xml
<c-segmented options="{{[{ label: '待处理', value: 'todo' }, { label: '已归档', value: 'done' }]}}" value="{{status}}" bind:change="onStatusChange" />
```

```js
Page({
  data: {
    status: 'todo',
    options: [
      { label: '待处理', value: 'todo' },
      { label: '已归档', value: 'done' },
    ],
  },
  onStatusChange(e) {
    this.setData({ status: e.detail.value });
  },
});
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `options` | `Array` | `[]` | 选项：`string[]` 或 `[{ label, value }]`；不传 `value` 时默认取 `index` |
| `value` | `Any` | `''` | 当前选中值（受控）。与 `options[i].value`（字符串选项为选项本身）匹配；匹配不到时高亮第一项 |

## 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ value, index, label }` | 点击非当前项时触发 |

## 插槽

无。

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-seg` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| 高度 / 内边距 / 圆角 | `38px` / `3px` / `14px` |
| 底槽 | `--cell-flat-sub` + `1px solid --cell-flat-line` |
| 滑块 | 高 `30px` / 圆角 `11px` / `--cell-flat-active` |
| 文字 | `12.5px`，未选中 `500` + `--cell-ink-1`；选中 `600` + `--cell-ink-0` |
| 滑块过渡 | `transform .32s cubic-bezier(.34, 1.4, .64, 1)`，`width .26s` |

相关令牌：`--cell-seg-h`、`--cell-seg-pad`、`--cell-seg-radius`、`--cell-seg-item-h`、`--cell-seg-item-radius`、`--cell-flat-sub`、`--cell-flat-active`、`--cell-flat-line`、`--cell-ink-0/1`。

## 注意事项

- **受控组件**：点击时组件内部会先切换高亮并移动滑块，同时抛出 `change`；页面拿到事件后更新绑定的 `value` 即可。
- `options` 变化后会重新归一化并校正选中项；`value` 用严格相等（`===`）匹配，注意数字 / 字符串类型一致。
- 滑块位置依赖 `SelectorQuery` 测量，若组件初始处于隐藏状态（`wx:if` 为 `false`），显示后需等数据变化或重新渲染才会定位；建议用 `wx:if` 控制展示时先准备好数据。
- 没有外部 `margin`，与上下内容的间距由页面控制（示例用 `.gap-16`）。
