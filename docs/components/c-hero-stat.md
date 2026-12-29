# c-hero-stat · 大数字指标

首页首屏的大数字指标：52px 大数字 + 圆形箭头按钮 + 说明文字 + 底部三列语义小指标（自动配单线图标）。

![大数字指标](../images/preview-todo-light.png)

## 基础用法

```xml
<view class="gap-20">
  <c-hero-stat
    value="{{pending}}"
    label="项待你处理"
    sub="下一项 14:00 开始"
    metrics="{{metrics}}"
    bind:arrowtap="onViewAll"
    bind:metrictap="onMetricTap"
  />
</view>
```

```js
Page({
  data: {
    pending: 3,
    metrics: [
      { label: '待验收', value: 2, tone: 'blue' },
      { label: '待整改', value: 1, tone: 'amber' },
      { label: '已完成', value: 4, tone: 'green' },
    ],
  },
  onViewAll() {
    wx.navigateTo({ url: '/pages/todo/index' });
  },
  onMetricTap(e) {
    // e.detail = { index, metric: { label, value, tone, ... } }
    console.log(e.detail.index, e.detail.metric);
  },
});
```

使用自定义小指标图标（`icon` 优先于内置图标）：

```xml
<c-hero-stat
  value="12"
  label="项本月完成"
  sub="较上月 +3"
  metrics="{{[
    { label: '旁站', value: 5, icon: '/assets/icons/station.png' },
    { label: '巡视', value: 4, icon: '/assets/icons/patrol.png' },
    { label: '验收', value: 3, icon: '/assets/icons/accept.png' },
  ]}}"
/>
```

> 注意：WXML 里不支持直接写对象数组字面量的复杂表达式时，请把 `metrics` 放到页面 `data` 中传递。

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Number \| String` | `''` | 大数字（等宽数字，52px / 700） |
| `label` | `String` | `''` | 大数字右侧说明，如「项待你处理」（17px / 600） |
| `sub` | `String` | `''` | 说明下方小字，如「下一项 14:00 开始」（12.5px） |
| `showArrow` | `Boolean` | `true` | 显示大数字右侧的圆形箭头按钮 |
| `metrics` | `Array` | `[]` | 底部小指标列表，见下方结构 |

### metric 结构

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `label` | `String` | 是 | 指标名称，如「待验收」 |
| `value` | `Number \| String` | 是 | 指标数值（加粗主文字色） |
| `tone` | `String` | 否 | `blue` \| `amber` \| `green`；同时决定图标颜色与**默认图标**：`blue` → 盾牌勾、`amber` → 警示三角、`green` → 圆圈勾；不传为中性，不显示图标 |
| `icon` | `String` | 否 | 自定义图标地址（图片 / data-uri），传入后覆盖内置图标（仍按 `tone` 生效时图标颜色不作用于图片） |

## 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `arrowtap` | — | 点击圆形箭头按钮（`showArrow` 为 `true` 时） |
| `metrictap` | `{ index, metric }` | 点击某个小指标；`metric` 为归一化后的对象（含 `_tone`、`_ic` 等字段） |

## 插槽

无。

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-hero` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| 大数字 | `52px / 700`，字距 `-1.5px`，`tabular-nums` |
| 箭头按钮 | `30px` 圆形，`--cell-brand-soft` 底 + `1px --cell-brand-soft-line` 边 + `--cell-brand` 图标（17px） |
| 说明 | 标题 `17px / 600`，副标题 `12.5px / --cell-ink-1` |
| 小指标行 | `margin-top: 16px`，两端对齐，`padding: 0 4px` |
| 小指标 | `12.5px --cell-ink-1`，图标 15px，数值 `600 --cell-ink-0` |
| 语义色 | `--cell-tone-blue` / `--cell-tone-amber` / `--cell-tone-green` |

相关令牌：`--cell-ink-0/1`、`--cell-brand`、`--cell-brand-soft`、`--cell-brand-soft-line`、`--cell-tone-blue/amber/green`。

## 注意事项

- 组件本身没有外部 `margin`（内部 `padding: 0 2px`），与上方内容的间距由页面控制（示例：`.gap-20 { margin-top: 20px }`）。
- `metrics` 里 `tone` 不传时不显示图标；内置图标是 `base.wxss` 中的 mask 图标（`shield` / `alert` / `check-circle`），颜色跟随 `currentColor`。
- 内置图标只覆盖蓝 / 琥珀 / 绿三种语义；需要其它样式请传 `icon` 图片地址。
