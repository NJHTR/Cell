# 反馈组件

`c-dialog` · `c-popup` · `c-drawer` · `c-action-sheet` · `c-alert` · `c-toast` · `c-loading`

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
<c-dialog show="{{dialogCustom}}" title="确认发布内容？" confirm-text="确认发布" bind:confirm="onCreate" bind:cancel="onClose" bind:close="onClose">
  <c-cell-group>
    <c-cell icon="edit" title="标题：周末徒步计划" />
    <c-cell icon="image" title="已附带 2 张图片" border="{{false}}" />
  </c-cell-group>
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

### 样式（iOS 26 玻璃 Alert）

- 面板：宽 274px / 最大 82%，圆角 `--cell-dialog-radius`（28px），`control` 级玻璃材质（渐变 + 30px 模糊 + 高光边 + 深投影），带居中弹入动画；打开时拦截穿透滚动。
- 标题 17px / 600 居中，内容 13.5px。
- 底部按钮区：顶部一条发丝分隔线，取消 / 确定等分两列（中间发丝竖线），均为品牌色文字按钮，**确定加粗**（无实心按钮底）。
- 自定义插槽内容显示在 `content` 之前，居中排版；需要自定义操作区时可隐藏默认按钮并使用 `cancel` / `confirm` 事件自行控制。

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

默认插槽：弹出内容（自带 18px 内边距，`bottom` 时有安全区内边距）。

### 位置样式

| `position` | 面板 |
|---|---|
| `bottom` | 贴底、全宽、顶部 28px 圆角、顶部居中抓取条（`grabber`）、最大高度 82vh，上滑进入 |
| `top` | 贴顶、全宽、底部 28px 圆角、最大高度 82vh，下滑进入 |
| `center` | 屏幕居中、宽 84% / 最大 340px、28px 圆角，缩放弹入 |
| `left` / `right` | 贴边 8px 浮层、宽 76%、28px 圆角全高 |

面板为 `control` 级玻璃（30px 模糊 + 渐变 + 高光边 + 深投影）；`closeable` 时右上角为 32px 玻璃圆钮。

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

### 样式（iOS 26 玻璃 Action Sheet）

底部浮层（左右各留 8px）：操作列表装在 28px 圆角玻璃卡片里（`description` 在卡片顶部，操作项 56px 高、17px 字、发丝线分隔，`color` / `disabled` 按项生效）；取消按钮是独立的 28px 圆角玻璃胶囊（品牌色 17px / 600），与列表间隔 8px；底部适配安全区。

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

### 样式（玻璃 HUD）

屏幕居中、`pointer-events: none` 不阻挡操作；半透明玻璃胶囊（18px 圆角、24px 模糊、高光边 + 投影），底色 `--cell-toast-bg`（深色玻璃 + 白字；深色主题为浅色玻璃 + 深字）；`success / fail / warning` 显示 30px 图标，`loading` 显示 24px 转圈。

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

---

## c-drawer 侧边抽屉

从左侧或右侧滑出的玻璃面板（贴边圆角 + 30px 模糊 + 高光边），包含标题栏 / 关闭按钮、可滚动内容区与底部操作区。适合筛选面板、设置与二级菜单。

```xml
<c-drawer show="{{drawerShow}}" position="right" width="82%" title="筛选" bind:close="onCloseDrawer">
  <view class="drawer-label">内容类型</view>
  <c-checkbox-group value="{{types}}" bind:change="onTypesChange">
    <c-checkbox value="article" label="文章" />
    <c-checkbox value="image" label="图片" />
    <c-checkbox value="video" label="视频" />
  </c-checkbox-group>

  <view slot="footer" class="drawer-footer">
    <view class="drawer-footer__item"><c-button block bind:click="onReset">重置</c-button></view>
    <view class="drawer-footer__item"><c-button type="primary" block bind:click="onCloseDrawer">确定</c-button></view>
  </view>
</c-drawer>
```

```js
openDrawer() { this.setData({ drawerShow: true }); },
onCloseDrawer() { this.setData({ drawerShow: false }); },
```

> 底部插槽内容若希望左右等分，请自行在插槽内包一层 `display:flex` 的容器（组件 footer 区只提供内边距，不预设子项布局）。

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `show` | `Boolean` | `false` | 是否显示 |
| `position` | `String` | `'right'` | 滑出方向：`right` \| `left` |
| `width` | `String` | `'80%'` | 面板宽度，如 `'80%'` / `'320px'` |
| `title` | `String` | `''` | 标题 |
| `closeable` | `Boolean` | `true` | 显示右上角关闭按钮 |
| `maskClosable` | `Boolean` | `true` | 点击遮罩触发 `close` |
| `zIndex` | `Number` | `940` | 层级 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `close` | — | 点击遮罩或关闭按钮 |

### 插槽

| 插槽名 | 说明 |
|---|---|
| `default` | 抽屉内容（自动纵向滚动） |
| `title` | 自定义标题 |
| `footer` | 底部操作区 |

---

## c-alert 提示条

行内消息提示：四种语义（`primary` / `success` / `warning` / `danger`）+ 柔和色底 + 玻璃模糊；支持标题、描述、关闭、自定义图标与默认插槽操作。

```xml
<c-alert type="primary" title="提示" description="这是一条默认提示信息。" />
<c-alert type="success" title="操作成功" description="更改已保存，将在下次启动时生效。" closable bind:close="onAlertClose" />
<c-alert type="warning" title="注意" description="当前网络不稳定，请检查连接后重试。" />
<c-alert type="danger" title="错误" description="请求失败，请稍后重试。" />

<!-- 自定义图标 -->
<c-alert type="success" icon="star" title="自定义图标" description="传入 icon 覆盖默认图标" />

<!-- 默认插槽放操作 -->
<c-alert type="primary" title="可关闭提示" description="点击右侧关闭按钮" closable bind:close="onAlertClose">
  <c-button type="ghost" size="small" plain bind:click="onDetail">查看详情</c-button>
</c-alert>
```

```js
onAlertClose() { this.setData({ alertVisible: false }); },
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `type` | `String` | `'primary'` | `primary` \| `success` \| `warning` \| `danger` |
| `title` | `String` | `''` | 标题 |
| `description` | `String` | `''` | 描述文字 |
| `closable` | `Boolean` | `false` | 显示关闭按钮 |
| `showIcon` | `Boolean` | `true` | 显示左侧图标 |
| `icon` | `String` | `''` | 自定义图标名（覆盖 type 默认图标） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `close` | — | 点击关闭按钮（组件不自行隐藏，由页面用 `wx:if` 移除） |

### 插槽

| 插槽名 | 说明 |
|---|---|
| `default` | 描述文字下方的附加内容（如「查看详情」操作） |
