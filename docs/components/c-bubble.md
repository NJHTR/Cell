# c-bubble · 消息气泡

对话消息气泡：`user` 为品牌蓝实心 + 右下小尖角；`ai` 为扁平卡片细线 + 左下小尖角。

![消息气泡](../images/preview-agent-light.png)

## 基础用法

```xml
<view class="messages">
  <c-bubble wx:for="{{messages}}" wx:key="id" role="{{item.role}}" text="{{item.text}}" />
</view>
```

```js
Page({
  data: {
    messages: [
      { id: 'm1', role: 'ai', text: '好的，已为你新建「旁站」记录草稿，可以补充开始时间和现场照片。' },
      { id: 'm2', role: 'user', text: '记录旁站' },
    ],
  },
});
```

富内容（卡片、按钮等）用默认插槽：

```xml
<c-bubble role="ai">
  <view class="confirm-card">
    <view class="confirm-card__title">确认创建隐患？</view>
    <view class="confirm-card__desc">2号楼 3层东侧 · 临边防护缺失</view>
    <view class="confirm-card__btns">
      <button size="mini" bindtap="onCancel">取消</button>
      <button size="mini" type="primary" bindtap="onConfirm">确认</button>
    </view>
  </view>
</c-bubble>
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `role` | `String` | `'ai'` | 角色：`ai` \| `user` |
| `text` | `String` | `''` | 文本内容（可长按复制）；与默认插槽可二选一 |

## 事件

无。

## 插槽（Slots）

| 插槽 | 说明 |
|---|---|
| 默认插槽 | 自定义富内容；与 `text` 同时存在时都会显示 |

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-bubble` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| 最大宽度 | `78%` |
| 内边距 | 用户 `11px 14px` / AI `12px 14px` |
| 圆角 / 尖角侧 | `20px` / `7px`（`--cell-bubble-radius` / `--cell-bubble-tail`） |
| 字号 / 行高 | `14px` / `1.55`，`word-break: break-word` |
| 间距 | 自带 `margin-top: 10px`，同组气泡自然间隔 10px |
| 用户气泡 | `--cell-primary` 底、`--cell-on-primary` 字、右下尖角、`0 6px 16px --cell-bubble-shadow` |
| AI 气泡 | `--cell-flat-card` 底 + `1px solid --cell-flat-line` 边、`--cell-ink-0` 字、左下尖角 |

相关令牌：`--cell-bubble-radius`、`--cell-bubble-tail`、`--cell-primary`、`--cell-on-primary`、`--cell-bubble-shadow`、`--cell-flat-card`、`--cell-flat-line`、`--cell-ink-0`。

## 注意事项

- 气泡靠 `margin-left: auto` / `margin-right: auto` 对齐，**父容器需为块级或纵向 flex 容器**（示例 `.messages` 里直接平铺多个 `c-bubble`）。
- 富内容气泡同样受 `max-width: 78%` 限制；需要更宽时用 `custom-class` 覆盖 `max-width`。
- 文本使用 `<text user-select="{{true}}">`，支持长按选择复制。
