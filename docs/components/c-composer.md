# c-composer · AI 输入条

底部悬浮的输入胶囊：左侧相机图标 + 中间输入框 + 右侧圆形品牌色发送按钮。

![输入条](../images/preview-agent-light.png)

## 基础用法

```xml
<view class="composer-wrap">
  <c-composer
    value="{{input}}"
    placeholder="说点什么，或拍张照"
    bind:input="onInput"
    bind:send="onSend"
    bind:camera="onCamera"
  />
</view>
```

```js
Page({
  data: { input: '' },
  onInput(e) {
    this.setData({ input: e.detail.value });
  },
  onSend(e) {
    const text = e.detail.value;
    console.log('发送：', text);
    this.setData({ input: '' }); // 受控：发送后由页面清空
    // 调接口 / 追加消息气泡 …
  },
  onCamera() {
    wx.chooseMedia({ count: 1, mediaType: ['image'] });
  },
});
```

```css
/* 页面 wxss：定位由使用方决定（示例：Dock 上方 100px + 安全区） */
.composer-wrap {
  position: fixed;
  left: 16px;
  right: 16px;
  bottom: 100px;
  bottom: calc(100px + constant(safe-area-inset-bottom));
  bottom: calc(100px + env(safe-area-inset-bottom));
  z-index: 25;
}
```

> 100px = Dock 高 58 + Dock 距底 22 + 间距 20；若你的 Dock 尺寸不同请自行调整。

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `String` | `''` | 输入内容（受控） |
| `placeholder` | `String` | `'说点什么，或拍张照'` | 占位文案 |
| `showCamera` | `Boolean` | `true` | 显示左侧相机按钮 |
| `disabled` | `Boolean` | `false` | 禁用输入与按钮（整条降低透明度） |

## 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `input` | `{ value }` | 输入内容变化（实时） |
| `send` | `{ value }` | 点击发送按钮或键盘「发送」且内容非空（已 `trim`） |
| `camera` | — | 点击左侧相机按钮 |
| `focus` | `e.detail` | 输入框聚焦 |
| `blur` | `e.detail` | 输入框失焦 |

## 插槽

无（相机 / 发送图标由 `base.wxss` 的 `.cell-ic--cam`、`.cell-ic--arrow-up` 提供，可通过 `custom-class` 覆盖）。

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-composer` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| 高度 / 内边距 / 圆角 | `54px` / `0 7px 0 16px` / `27px` |
| 外观 | 扁平卡片：`--cell-flat-card` + `1px solid --cell-flat-line`，无阴影无模糊 |
| 输入框 | `13.5px`，`--cell-ink-0`；占位 `--cell-ink-2` |
| 相机图标 | 20px，`--cell-ink-1` |
| 发送按钮 | `40px` 圆形，`--cell-primary` 底 + `--cell-on-primary` 图标（18px 箭头） |

相关令牌：`--cell-composer-h`、`--cell-composer-radius`、`--cell-flat-card`、`--cell-flat-line`、`--cell-ink-0/1/2`、`--cell-primary`、`--cell-on-primary`。

## 注意事项

- **受控组件**：`input` 事件里需要把 `value` 回写（`this.setData({ input: e.detail.value })`）；`send` 事件里自行清空（示例为 `input: ''`），组件不会擅自清空输入。
- 输入法「搜索 / 发送」键：组件设置了 `confirm-type="send"` 且 `confirm-hold="{{false}}"`，回车后会收起键盘并触发 `send`。
- 键盘弹起时输入框跟随系统上推（`adjust-position` 默认开启）；如果你的页面自定义了 `fixed` 布局，可在页面 `onKeyboardHeightChange` 里自行调整 `.composer-wrap` 的 `bottom`。
- 与 `c-bubble` 搭配时，页面滚动到底部的逻辑由页面在追加消息后处理（示例用 `wx.pageScrollTo`）。
