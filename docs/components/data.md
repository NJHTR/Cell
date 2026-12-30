# 数据展示

`c-card` · `c-table` · `c-tag` · `c-badge` · `c-avatar` · `c-progress`

![数据展示](../images/preview-data.png)

---

## c-card 卡片

Apple Liquid Glass 风格卡片，默认 `regular` 磨砂玻璃材质（半透明渐变 + 26px 模糊 + 顶部高光边 + 内阴影 + 柔和投影），按内容场景提供四种材质：

| `glass` | 外观 | 适用 |
|---|---|---|
| `regular`（默认） | 磨砂玻璃（同 `c-cell-group` 的玻璃） | 大多数内容卡片，文字在任何背景上可读 |
| `clear` | 清透玻璃（低不透明度、白字） | 压在照片 / 视频上（少量白色文字） |
| `control` | 较厚玻璃（同按钮 / 导航栏） | 小面板、工具条 |
| `none` | 扁平卡片（白底 + 1px 细线） | 高信息密度列表，或嵌套在玻璃卡片内部（避免玻璃叠玻璃） |

### 基础用法

```xml
<!-- 默认：磨砂玻璃卡片 -->
<c-card title="项目进度" extra="查看全部" bind:extraclick="onViewAll">
  <view>卡片内容（可放图标、进度条、指标等）</view>
</c-card>

<!-- 清透玻璃：压在图片上 -->
<view class="photo-wrap">
  <c-card glass="clear" radius="{{24}}" title="Liquid Glass">
    <view>白色文字内容</view>
  </c-card>
</view>

<!-- control：小面板 / 工具条 -->
<c-card glass="control" title="工具条">
  <view>图标按钮行</view>
</c-card>

<!-- 扁平卡片 -->
<c-card glass="none" shadow="never" title="扁平卡片">
  <view>白底 + 1px 细线</view>
</c-card>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `String` | `''` | 标题（17px / 600） |
| `extra` | `String` | `''` | 右上角文字（点击触发 `extraclick`） |
| `glass` | `String` | `'regular'` | 材质：`regular` \| `clear` \| `control` \| `none` |
| `shadow` | `String` | `'always'` | 仅 `glass="none"` 生效：`always` \| `hover` \| `never` |
| `border` | `Boolean` | `true` | 仅 `glass="none"` 生效：是否显示 1px 细线 |
| `radius` | `Number` | `0` | 圆角（px），`0` 使用 `--cell-card-radius`（24px） |
| `padding` | `String` | `''` | 内容区内边距；不传使用默认 `14px 18px 18px` |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `extraclick` | — | 点击右上角 `extra` / `extra` 插槽 |

### 插槽

| 插槽 | 说明 |
|---|---|
| 默认插槽 | 卡片内容 |
| `header` | 标题区域最左侧的自定义内容（与 `title` 同时显示） |
| `extra` | 自定义右上角内容（与 `extra` 同时显示） |

### 设计建议（参考 Apple HIG）

- 不要在玻璃卡片里再嵌套玻璃卡片：两层磨砂叠加只会变成一团雾，内部用普通填充与分隔线更清晰。
- `clear` 适合压在图片上并配少量白字；纯白背景上看不出清透效果，请用 `regular`。
- 卡片圆角 24px 与内部按钮 / 图标容器圆角保持同心（内圆角 = 外圆角 − 内边距）。

---

## c-tag 标签

胶囊标签（默认 `border-radius: 999px`）：5 种语义 × 3 种效果。

### 基础用法

```xml
<c-tag type="primary" text="主要" />
<c-tag type="success" text="成功" />
<c-tag type="warning" text="警告" />
<c-tag type="danger" text="危险" />
<c-tag type="info" text="信息" />

<c-tag type="primary" effect="dark" text="实心" />
<c-tag type="success" effect="plain" text="描边" />

<c-tag type="success" size="small" text="小尺寸" />
<c-tag type="warning" text="可关闭" closable bind:close="onClose" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `type` | `String` | `'primary'` | `primary` \| `success` \| `warning` \| `danger` \| `info` |
| `effect` | `String` | `'light'` | `light`（浅底彩字）\| `dark`（实心彩底白字）\| `plain`（透明底描边彩字） |
| `size` | `String` | `'default'` | `default`（24px 高 / 12px 字）\| `small`（20px 高 / 11px 字） |
| `round` | `Boolean` | `false` | 兼容保留（标签默认即胶囊） |
| `closable` | `Boolean` | `false` | 显示关闭按钮 |
| `text` | `String` | `''` | 文字（也可用默认插槽） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `click` | — | 点击标签主体 |
| `close` | — | 点击关闭按钮 |

### 插槽

默认插槽：标签内容。

---

## c-badge 徽标

### 基础用法

```xml
<c-badge value="3">
  <view class="my-box"><c-icon name="bell" size="24" /></view>
</c-badge>

<c-badge value="120"><view class="my-box">…</view></c-badge>   <!-- 显示 99+ -->
<c-badge value="8" max="5"><view class="my-box">…</view></c-badge> <!-- 显示 5+ -->
<c-badge dot><view class="my-box">…</view></c-badge>              <!-- 小红点 -->
<c-badge value="0"><view class="my-box">…</view></c-badge>        <!-- 不显示 -->
<c-badge value="0" show-zero><view class="my-box">…</view></c-badge>
<c-badge value="VIP" color="#1E9E72"><view class="my-box">…</view></c-badge>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Number \| String` | `''` | 显示值；数字超过 `max` 显示 `max+`；0 默认隐藏 |
| `max` | `Number` | `99` | 最大值 |
| `dot` | `Boolean` | `false` | 小红点模式 |
| `showZero` | `Boolean` | `false` | `value` 为 0 时也显示 |
| `color` | `String` | `''` | 自定义底色 |

### 插槽

默认插槽：被包裹的内容（图标 / 按钮 / 头像等）。

---

## c-avatar 头像

默认是蓝渐变玻璃球（顶部内高光 + 柔和蓝色投影），可按需覆盖背景 / 前景色。

```xml
<c-avatar text="周" size="{{36}}" />
<c-avatar text="周" size="{{48}}" />
<c-avatar icon="user" size="{{44}}" />
<c-avatar text="A" size="{{40}}" shape="square" />
<c-avatar icon="star" size="{{40}}" bg="#FF9F0A" />
<c-avatar src="/assets/avatar.png" size="{{56}}" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `src` | `String` | `''` | 图片地址（优先级最高） |
| `size` | `Number` | `40` | 尺寸（px） |
| `shape` | `String` | `'circle'` | `circle` \| `square`（10px 圆角） |
| `text` | `String` | `''` | 文字头像 |
| `icon` | `String` | `''` | 内置图标名 |
| `bg` | `String` | `''` | 自定义背景色（默认蓝渐变 `--cell-btn-fill-a/b`） |
| `color` | `String` | `''` | 自定义前景色（默认白色） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `click` | — | 点击头像 |

---

## c-progress 进度条

```xml
<c-progress percentage="{{36}}" />
<c-progress percentage="{{64}}" status="success" />
<c-progress percentage="{{82}}" status="warning" />
<c-progress percentage="{{100}}" status="exception" />
<c-progress percentage="{{45}}" color="#7C5CFF" stroke-width="{{10}}" />
<c-progress percentage="{{70}}" show-text="{{false}}" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `percentage` | `Number` | `0` | 百分比（0-100，自动取整并限制范围） |
| `strokeWidth` | `Number` | `8` | 线宽（px） |
| `color` | `String` | `''` | 自定义颜色（覆盖 `status`） |
| `showText` | `Boolean` | `true` | 右侧显示百分比文字 |
| `status` | `String` | `'normal'` | `normal`（蓝渐变）\| `success`（绿）\| `warning`（琥珀）\| `exception`（红） |

轨道为玻璃浅色槽（`--cell-slider-track` + 高光边 + 内阴影），填充为渐变 + 顶部内高光。无事件与插槽。

---

## c-table 表格

数据驱动表格：`columns` 定义列（`key` / `title` / `flex` 权重 / `width` 固定宽度 / `align` 对齐 / `ellipsis` 单行省略），`data` 为行对象数组。玻璃卡片容器 + 表头浅底 + 发丝分隔线，支持斑马纹、小尺寸、可点击行与空状态。

```xml
<c-table
  columns="{{columns}}"
  data="{{list}}"
  clickable
  stripe="{{false}}"
  bind:rowclick="onRowClick"
/>

<!-- 斑马纹 + 小尺寸 -->
<c-table columns="{{columns}}" data="{{list}}" striped size="small" />

<!-- 空状态 -->
<c-table columns="{{columns}}" data="{{[]}}" empty-text="暂无记录" />
```

```js
Page({
  data: {
    columns: [
      { key: 'name', title: '名称', flex: 2, ellipsis: true },
      { key: 'status', title: '状态', flex: 1, align: 'center' },
      { key: 'updated', title: '更新时间', flex: 1.2, align: 'right' },
    ],
    list: [
      { id: 1, name: '设计规范 v2.1', status: '已发布', updated: '12-28' },
      { id: 2, name: '组件文档', status: '审核中', updated: '12-29' },
      { id: 3, name: '图标库更新', status: '草稿', updated: '12-30' },
    ],
  },
  onRowClick(e) {
    // e.detail = { row, index }
    wx.showToast({ title: '第 ' + (e.detail.index + 1) + ' 行', icon: 'none' });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `columns` | `Array` | `[]` | 列定义：`[{ key, title, flex?, width?, align?: 'left' \| 'center' \| 'right', ellipsis? }]` |
| `data` | `Array` | `[]` | 行数据对象数组（单元格取 `row[column.key]`，空值显示为空字符串） |
| `striped` | `Boolean` | `false` | 斑马纹 |
| `border` | `Boolean` | `true` | 外边框 |
| `clickable` | `Boolean` | `false` | 行可点击（hover 反馈 + 触发 `rowclick`） |
| `emptyText` | `String` | `'暂无数据'` | 空状态文字 |
| `size` | `String` | `'default'` | `default` \| `small` |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `rowclick` | `{ row, index }` | 点击行（需 `clickable`） |

无插槽。单元格内容以文本展示；需要标签 / 按钮等富内容时，可在页面上自行用 `c-tag` + `c-cell` 组合实现。

---

## c-code-block 代码块

展示一段代码：标题栏（文件图标 + 文件名 + 语言标签 + 复制按钮）与可横向滚动的等宽代码区。点击复制会写入剪贴板并触发 `copy` 事件，按钮短暂显示「已复制」。

### 基础用法

```xml
<c-code-block title="index.wxml" lang="WXML" code="{{wxml}}" bind:copy="onCopy" />
<c-code-block title="index.js" lang="JavaScript" code="{{js}}" />
<!-- 不要复制按钮 / 不显示标题栏 -->
<c-code-block code="{{snippet}}" copyable="{{false}}" />
```

```js
Page({
  data: {
    wxml: '<c-slider value="{{value}}" min="0" max="100" bind:change="onChange" />',
    js: 'Page({ ... })',
  },
  onCopy(e) {
    // 已写入剪贴板，e.detail = { code }
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `code` | `String` | `''` | 代码文本（保留原始换行与缩进） |
| `title` | `String` | `''` | 标题（如文件名）；留空不显示文件图标 |
| `lang` | `String` | `''` | 语言标签（如 WXML / JavaScript / JSON） |
| `copyable` | `Boolean` | `true` | 是否显示复制按钮 |
| `copyText` | `String` | `'复制'` | 复制按钮文案 |
| `copiedText` | `String` | `'已复制'` | 复制成功后的短暂文案 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `copy` | `{ code }` | 点击复制（已写入剪贴板） |

无插槽。

### 样式要点

- 根容器圆角 14px、`--cell-flat-card` 底 + 发丝细边；标题栏浅底（`--cell-bg-page`）+ 底部分隔线。
- 文件名与代码均为等宽字体（12px / 1.65 行高）；复制按钮 24px 高，成功态变为 `--cell-green`。
- 代码区横向滚动，`user-select` 允许选中复制；不自动换行，完整保留缩进。

*（展示站的源码面板、指南文章中的代码块都是这个组件。）*
