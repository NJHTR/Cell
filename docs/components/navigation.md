# 导航组件

`c-nav-bar` · `c-tabs` · `c-tab-bar`

![导航组件](../images/preview-navigation.png)

> `c-tab-bar` 的 WebGL 液态玻璃模式（以及 `c-liquid-glass`）详见 [液态玻璃](../glass.md)。

---

## c-nav-bar 顶部导航栏

自动适配状态栏高度的顶部导航：左侧返回 / 菜单按钮 + 居中标题 + 左右与标题插槽。

### 基础用法

```xml
<!-- 默认：自动返回 -->
<c-nav-bar title="基础组件" />

<!-- 左侧菜单按钮（不自动动作，只抛 lefttap） -->
<c-nav-bar title="项目" left="menu" bind:lefttap="onMenuTap" />

<!-- 无左侧按钮 + 右侧插槽 -->
<c-nav-bar title="首页" left="none">
  <view slot="right">操作</view>
</c-nav-bar>

<!-- 内联使用（例如演示、卡片头部） -->
<c-nav-bar title="内联导航" fixed="{{false}}" placeholder="{{false}}" left="menu" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `String` | `''` | 标题（也可用默认插槽） |
| `left` | `String` | `'back'` | 左侧按钮：`back` \| `menu` \| `none` |
| `customBack` | `Boolean` | `false` | `left="back"` 时不自动 `navigateBack`，只抛 `lefttap` 由页面处理 |
| `fixed` | `Boolean` | `true` | 固定在顶部 |
| `placeholder` | `Boolean` | `true` | `fixed` 时生成等高占位节点 |
| `border` | `Boolean` | `true` | 底部分隔线 |
| `background` | `String` | `''` | 自定义背景（如 `transparent`）；不传使用 `--cell-nav-bg` + 20px 毛玻璃 |
| `statusBarHeight` | `Number` | `-1` | 手动指定状态栏高度（px）；`-1` 自动获取 |
| `zIndex` | `Number` | `100` | 层级 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `lefttap` | — | 点击左侧按钮都会触发 |
| 返回行为 | — | `left="back"` 且未设 `customBack` 时自动 `wx.navigateBack()`（页面栈只有 1 层时仅抛 `lefttap`） |

### 插槽

| 插槽 | 位置 |
|---|---|
| `left` | 左侧（内置按钮之前） |
| 默认插槽 | 标题文字之前 |
| `right` | 右侧 |

### 样式（iOS 玻璃导航）

- 导航栏底：`--cell-nav-bg` 半透明玻璃 + 28px 模糊 + 发丝底边。
- 左侧 / 右侧按钮：40px 玻璃圆钮（渐变 + 高光边 + 柔和投影 + 20px 模糊），图标 20px。
- 标题 17px / 600，最大宽度 62%。

### 注意

- 需要配合 `window.navigationStyle: "custom"`（或页面 json 设置）使用。
- 深色主题下状态栏文字颜色不会自动变白，切换主题时调用 `wx.setNavigationBarColor({ frontColor: '#ffffff' })`。

---

## c-tabs 标签页

两种样式：`line`（下划线指示器，默认）与 `pill`（浅灰底槽 + 白色滑块），指示器 / 滑块带弹性滑动。

### 基础用法

```xml
<!-- 下划线 -->
<c-tabs tabs="{{['全部', '待办', '已完成', '已逾期']}}" value="{{tab}}" bind:change="onTabChange" />

<!-- 胶囊 + 角标（对象选项） -->
<c-tabs
  type="pill"
  tabs="{{[
    { label: '待处理', value: 'todo', badge: 3 },
    { label: '已归档', value: 'done' },
    { label: '抄送我的', value: 'cc', badge: 12 }
  ]}}"
  value="{{tab}}"
  bind:change="onTabChange"
/>

<!-- 横向滚动 -->
<c-tabs scrollable tabs="{{longTabs}}" value="{{tab}}" bind:change="onTabChange" />
```

```js
Page({
  data: { tab: '全部' },
  onTabChange(e) {
    // e.detail = { value, index, label }
    this.setData({ tab: e.detail.value });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `tabs` | `Array` | `[]` | `string[]` 或 `[{ label, value, badge? }]` |
| `value` | `Any` | `''` | 当前选中值（受控）；与 tab 的 `value` 严格相等匹配，匹配不到取第一项 |
| `type` | `String` | `'line'` | `line` \| `pill` |
| `scrollable` | `Boolean` | `false` | 横向滚动（标签较多时） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ value, index, label }` | 点击非当前项 |

### 样式要点

- `line`：44px 高、15px 文字；未选中 `--cell-ink-1` / 500，选中 `--cell-ink-0` / 600；指示器 3px 品牌色圆角条。
- `pill`（iOS 玻璃分段控件）：半透明玻璃底槽（16px 圆角 + 20px 模糊 + 高光边 + 内阴影）+ 白色玻璃滑块（32px 高、13px 圆角、高光 + 投影）；选中态 600。
- 非 `scrollable` 时每项等分宽度；`scrollable` 时按内容宽度排列（可横向滚动）。
- 指示器通过 `SelectorQuery` 测量、`transform` 过渡（`cubic-bezier(.34, 1.4, .64, 1)`）。

---

## c-menu 垂直菜单

垂直导航列表：分组标题（`group: true`）+ 菜单项（图标 / 主标题 / 说明 `desc` / 角标 `badge` / 类型标签 `tag` / 附加文本 `extra`）；受控 `value` 高亮当前项。适合作为侧边导航、设置菜单或页面目录（展示站的侧边栏与本页目录就是用它搭的）。

### 基础用法

```xml
<c-menu items="{{menuItems}}" value="{{active}}" bind:change="onMenuChange" />
<!-- small 尺寸 -->
<c-menu size="small" items="{{outlineItems}}" value="{{section}}" bind:change="onJump" />
```

```js
Page({
  data: {
    active: 'button',
    menuItems: [
      { group: true, label: '基础', extra: '5' },
      { label: '图标', value: 'icon', icon: 'star', extra: 'Icon' },
      { label: '按钮', value: 'button', icon: 'grid', extra: 'Button' },
      { label: '消息中心', value: 'msg', icon: 'bell', desc: '3 条未读通知', badge: 3, tag: '新' },
      { label: '暂不可用', value: 'locked', icon: 'lock', desc: '即将开放', disabled: true },
    ],
  },
  onMenuChange(e) {
    // e.detail = { value, index, item }
    this.setData({ active: e.detail.value });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `(string \| MenuItem)[]` | `[]` | 菜单项；`{ group: true }\ 为分组标题 |
| `value` | `string \| number` | `''` | 当前选中项的值（受控） |
| `size` | `'default' \| 'small'` | `'default'` | 尺寸 |
| `disabled` | `Boolean` | `false` | 整体禁用 |
| `emptyText` | `String` | `'暂无选项'` | 空状态文案 |

MenuItem：`{ label, value?, icon?, extra?, desc?, tag?, badge?, disabled?, group? }`；分组标题用 `{ group: true, label, extra?, icon? }`。

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ value, index, item }` | 点击菜单项（分组与禁用项不触发） |

### 样式要点

- 菜单项圆角 11px（small 为 9px）、最小高度 36px（small 30px）；选中项品牌色文字 + `--cell-brand-soft` 底 + `--cell-brand-soft-line` 细边。
- 分组标题 11.5px 加粗弱化文字，右侧可放 `extra`（数量 / 英文名）。
- 说明文字单行省略、角标为红色圆形徽标、`tag` 为品牌色小胶囊。

---

## c-breadcrumb 面包屑

展示层级路径：最后一项为当前页（加粗、不可点），前面项可点击并触发 `select` 事件；支持图标、自定义分隔符、禁用项与 `small` 尺寸。

### 基础用法

```xml
<c-breadcrumb items="{{crumbs}}" bind:select="onCrumb" />
<c-breadcrumb items="{{crumbs}}" separator="›" size="small" />
```

```js
Page({
  data: {
    crumbs: [
      { label: '首页', icon: 'home', value: 'home' },
      { label: '导航', value: 'nav' },
      { label: '面包屑', value: 'breadcrumb' },
    ],
  },
  onCrumb(e) {
    // e.detail = { value, index, item }；最后一项不触发
    wx.navigateBack();
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `(string \| BreadcrumbItem)[]` | `[]` | 面包屑项；最后一项为当前页 |
| `separator` | `String` | `'/'` | 分隔符 |
| `size` | `'default' \| 'small'` | `'default'` | 尺寸（12.5px / 11.5px） |

BreadcrumbItem：`{ label, value?, icon?, disabled? }`。

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `select` | `{ value, index, item }` | 点击非当前项且未禁用 |

### 样式要点

- 行内 flex 自动换行，项间 6px；前面项 `--cell-ink-2`，当前项 `--cell-ink-0` + 600 字重；分隔符透明度 0.6。

---

## c-tab-bar 底部标签栏

底部导航栏。**传入 `src`（与页面背景一致的图片地址）时使用 WebGL 真实液态玻璃渲染**：干净玻璃底座（饱和提亮 + 游走发丝高光边）+ 选中项液滴透镜（按下升起、折射加深 / 拖动跟手并速度拉伸成水滴拖尾 / 松手吸附回弹 / 径向光池）+ 图标文字被透镜折射放大；不传 `src` 时自动使用 CSS 磨砂降级版。

![WebGL 液态玻璃 Dock](../images/preview-glass.png)

### 基础用法

```xml
<!-- WebGL 液态玻璃版：页面需要一张全屏背景图 -->
<image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />
<c-tab-bar
  src="/assets/bg-scene.jpg"
  items="{{items}}"
  value="{{active}}"
  bind:change="onTabChange"
  bind:ready="onTabReady"
  bind:error="onTabError"
/>
```

```js
Page({
  data: {
    active: 'home',
    items: [
      { key: 'home', label: '首页', icon: 'home' },
      { key: 'chat', label: '消息', icon: 'chat', badge: 3 },
      { key: 'doc', label: '记录', icon: 'doc' },
      { key: 'book', label: '资料', icon: 'book' },
      { key: 'user', label: '我', icon: 'user' },
    ],
  },
  onTabChange(e) {
    // e.detail = { key, index, item }
    this.setData({ active: e.detail.key });
  },
});
```

```xml
<!-- CSS 磨砂降级版：不传 src 即可（无背景图也能用） -->
<c-tab-bar items="{{items}}" value="{{active}}" bind:change="onTabChange" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `Array` | `[]` | 标签项：`{ key, label, icon?, iconImage?, iconImageActive?, badge? }` |
| `value` | `String` | `''` | 当前选中项 `key`（受控） |
| `fixed` | `Boolean` | `true` | 固定在页面底部；`false` 为普通文档流（高 196rpx） |
| `src` | `String` | `''` | 背景图地址（WebGL 折射采样用，与页面全屏背景图一致）；不传 → CSS 降级版 |
| `fallback` | `Boolean` | `false` | 强制使用 CSS 降级版 |
| `theme` | `String` | `'light'` | WebGL 着色主题：`light` \| `dark` |
| `zIndex` | `Number` | `100` | 层级 |

### item 字段

| 字段 | 类型 | 说明 |
|---|---|---|
| `key` | `String` | 唯一标识 |
| `label` | `String` | 标签文字 |
| `icon` | `String` | 内置图标名（两种模式通用，完整列表见[液态玻璃文档 · c-tab-bar](../glass.md#item-结构)） |
| `iconImage` | `String` | 自定义单色图片（透明底，按 alpha 着色）；优先于 `icon` |
| `iconImageActive` | `String` | 选中态图片（仅 CSS 降级模式；WebGL 模式由着色器统一着色） |
| `badge` | `Number \| String` | 角标；`> 99` 显示 `99+` |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ key, index, item }` | 松手吸附到新标签（CSS 模式点击即触发） |
| `ready` | — | WebGL 首帧绘制完成 |
| `error` | `{ message }` | WebGL 失败（已自动降级为 CSS 版，可据此提示） |

### 交互（WebGL 模式）

- 轻点：按下选中项升起透镜、松手落回，不触发 `change`。
- 拖动：透镜跟手并被速度拉长压扁，松手吸附到最近标签并触发 `change`。
- 外部修改 `value`：扁平胶囊平滑滑到目标项。
- 详细原理、背景图要求与降级规则见 [液态玻璃](../glass.md)。
