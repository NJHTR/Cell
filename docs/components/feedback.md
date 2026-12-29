# 反馈组件

`c-dialog` · `c-popup` · `c-action-sheet` · `c-toast` · `c-loading`

![反馈组件](../images/preview-feedback.png)

![Dialog 弹窗](../images/preview-dialog.png)

---

## c-dialog 弹窗

受控组件：`show` 控制显隐；`confirm` / `cancel` / `close`（点遮罩）由页面处理后关闭。

### 基础用法

```xml
<c-dialog
  show="{{dialogBasic}}"
  title="删除这条记录？"
  content="删除后无法恢复，请确认是否继续。"
  confirm-text="删除"
  bind:confirm="onConfirm"
  bind:cancel="onCancel"
  bind:close="onClose"
/>
```

```js
Page({
  data: { dialogBasic: false },
  onConfirm() { this.setData({ dialogBasic: false }); /* 执行操作 */ },
  onCancel() { this.setData({ dialogBasic: false }); },
  onClose() { this.setData({ dialogBasic: false }); },
});
```

自定义内容（默认插槽）：

```xml
<c-dialog show="{{dialogCustom}}" title="确认创建隐患？" confirm-text="确认创建" bind:confirm="onCreate" bind:cancel="onClose" bind:close="onClose">
  <view class="dialog-rich">
    <view class="dialog-rich__row"><c-icon name="alert" size="18" color="#FF6B5E" /><text>2号楼 3层东侧 · 临边防护缺失</text></view>
  </view>
</c-dialog>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `show` | `Boolean` | `false` | 是否显示 |
| `title` | `String` | `''` | 标题 |
| `content` | `String` | `''` | 内容文字（也可用默认插槽放富内容） |
| `showCancel` | `Boolean` | `true` | 显示取消按钮 |
| `cancelText` | `String` | `'取消'` | 取消按钮文案 |
| `confirmText` | `String` | `'确定'` | 确认按钮文案 |
| `maskClosable` | `Boolean` | `true` | 点击遮罩触发 `close` |
| `confirmDisabled` | `Boolean` | `false` | 禁用确认按钮 |
| `zIndex` | `Number` | `1000` | 层级 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `confirm` | — | 点击确认按钮 |
| `cancel` | — | 点击取消按钮 |
| `close` | — | 点击遮罩（`maskClosable` 为 `true` 时） |

### 插槽

默认插槽：弹窗内容（在 `content` 之前渲染）。

### 样式

面板宽 84% / 最大 320px，圆角 `--cell-dialog-radius`（24px），遮罩 `--cell-mask`，带居中弹入动画；打开时拦截穿透滚动（`catchtouchmove`）。

---

## c-popup 弹出层

```xml
<c-popup show="{{popupShow}}" position="{{position}}" closeable bind:close="onClose">
  <view class="popup-body">
    <view class="popup-title">标题</view>
    <view class="popup-desc">内容……</view>
  </view>
</c-popup>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `show` | `Boolean` | `false` | 是否显示 |
| `position` | `String` | `'bottom'` | 弹出位置：`center` \| `bottom` \| `top` \| `left` \| `right` |
| `round` | `Boolean` | `true` | 圆角（`--cell-popup-radius` 24px） |
| `closeable` | `Boolean` | `false` | 右上角关闭按钮 |
| `maskClosable` | `Boolean` | `true` | 点击遮罩触发 `close` |
| `safeArea` | `Boolean` | `true` | `bottom` 弹出时底部适配安全区 |
| `zIndex` | `Number` | `900` | 层级 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `close` | — | 点击遮罩或关闭按钮 |

### 插槽

默认插槽：弹出内容（自带 16px 内边距，`bottom` 时有安全区内边距）。

### 位置样式

| `position` | 面板 |
|---|---|
| `bottom` | 贴底、全宽、最大高度 82vh，上滑进入 |
| `top` | 贴顶、全宽、最大高度 82vh，下滑进入 |
| `center` | 屏幕居中、宽 84% / 最大 340px，缩放弹入 |
| `left` / `right` | 贴左 / 贴右、宽 76%、全高 |

---

## c-action-sheet 动作面板

```xml
<c-action-sheet
  show="{{sheetShow}}"
  description="请选择操作方式"
  actions="{{actions}}"
  bind:select="onSelect"
  bind:cancel="onCancel"
  bind:close="onCancel"
/>
```

```js
Page({
  data: {
    actions: [
      { name: '拍照', subname: '使用相机拍摄现场照片' },
      { name: '从相册选择' },
      { name: '删除记录', color: '#FF4D4F' },
      { name: '不可用选项', disabled: true },
    ],
  },
  onSelect(e) {
    // e.detail = { action, index }
    this.setData({ sheetShow: false });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `show` | `Boolean` | `false` | 是否显示 |
| `actions` | `Array` | `[]` | `[{ name, subname?, color?, disabled? }]` |
| `cancelText` | `String` | `'取消'` | 取消按钮文案 |
| `description` | `String` | `''` | 顶部描述 |
| `maskClosable` | `Boolean` | `true` | 点击遮罩触发 `close` |
| `zIndex` | `Number` | `950` | 层级 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `select` | `{ action, index }` | 点击可用操作项 |
| `cancel` | — | 点击取消按钮 |
| `close` | — | 点击遮罩 |

---

## c-toast 轻提示

函数式调用：页面放一个 `<c-toast id="toast" />`，通过 `this.selectComponent('#toast')` 调用方法。

### 基础用法

```xml
<c-toast id="toast" />
```

```js
Page({
  onText() { this.selectComponent('#toast').open('这是一条普通提示'); },
  onSuccess() { this.selectComponent('#toast').success('保存成功'); },
  onFail() { this.selectComponent('#toast').fail('提交失败，请重试'); },
  onWarning() { this.selectComponent('#toast').warning('请先填写必填项'); },
  onLoading() {
    const t = this.selectComponent('#toast').loading('提交中…');
    setTimeout(() => t.close(), 1500);
  },
});
```

### 方法

| 方法 | 参数 | 说明 |
|---|---|---|
| `open(options \| message)` | `{ message, type, duration }` 或直接传字符串 | `type`: `text`（默认）\| `success` \| `fail` \| `warning` \| `loading`；`duration` 默认 2000ms，`loading` 默认不自动关闭（`0`） |
| `success(message, opts?)` | 同上 | 成功图标提示 |
| `fail(message, opts?)` | 同上 | 失败图标提示 |
| `warning(message, opts?)` | 同上 | 警告图标提示 |
| `loading(message)` | 字符串 | 转圈提示，不自动关闭，返回组件实例可链式 `close()` |
| `close()` | — | 立即关闭 |

所有方法都返回组件实例，可链式调用。

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `zIndex` | `Number` | `2000` | 层级 |

### 事件

| 事件名 | 说明 |
|---|---|
| `close` | 关闭时触发（自动到时或手动 `close()`） |

### 样式

屏幕居中、`pointer-events: none` 不阻挡操作；底色 `--cell-toast-bg`；文字 `--cell-toast-fg`；`success/fail/warning` 显示 36px 图标，`loading` 显示 28px 转圈。

---

## c-loading 加载

```xml
<c-loading />
<c-loading size="{{28}}" text="加载中…" />
<c-loading size="{{18}}" color="#1E9E72" />
<c-loading vertical size="{{30}}" text="正在同步数据…" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `size` | `Number` | `20` | 转圈尺寸（px）；边框宽度随尺寸自动 2–3px |
| `text` | `String` | `''` | 文字 |
| `vertical` | `Boolean` | `false` | 纵向排列（转圈在上、文字在下） |
| `color` | `String` | `''` | 自定义颜色（默认 `--cell-brand`） |

无事件与插槽。
