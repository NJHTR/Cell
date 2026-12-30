# 基础组件

`c-icon` · `c-button` · `c-divider` · `c-cell` · `c-cell-group`

![基础组件](../images/preview-basic.png)

---

## c-icon 图标

内置 45 个单线图标（CSS mask 渲染，颜色跟随 `color` / 继承文字颜色），也支持图片图标。

### 基础用法

```xml
<c-icon name="home" />
<c-icon name="search" size="24" color="#1F7AEC" />
<c-icon name="refresh" size="22" spin />
<c-icon src="/assets/logo.png" size="32" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `name` | `String` | `''` | 内置图标名（见下方列表） |
| `src` | `String` | `''` | 图片图标地址；传入后优先于 `name` |
| `size` | `Number \| String` | `20` | 尺寸：数字（px）或 `'24px'` / `'32rpx'` |
| `color` | `String` | `''` | 颜色；不传继承父级文字颜色 |
| `spin` | `Boolean` | `false` | 旋转（加载中） |

### 内置图标名（45）

`home` `chat` `doc` `book` `user` `bell` `star` `heart` `grid` `search` `settings` `check` `plus` `minus` `mail` `cal` `clock` `shield` `alert` `cam` `location` `phone` `image` `download` `upload` `share` `edit` `trash` `lock` `more` `filter` `refresh` `eye` `eye-off` `info` `check-circle` `close` `menu` `back` `chev` `caret` `arrow-right` `arrow-up` `arrow-down` `sparkle`

### 外部类

`custom-class` 作用于图标根节点。

---

## c-button 按钮

Apple Liquid Glass 风格胶囊按钮：`default` 磨砂玻璃、`primary` 实心蓝渐变、`ghost` 着色玻璃、`danger` 实心红渐变；按压轻微缩小。

### 基础用法

```xml
<c-button type="primary" bind:click="onSubmit">主要按钮</c-button>
<c-button>次要按钮</c-button>
<c-button type="ghost">文字按钮</c-button>
<c-button type="danger">危险按钮</c-button>

<c-button type="primary" size="large" icon="check">大按钮</c-button>
<c-button type="primary" plain>朴素主要</c-button>
<c-button type="primary" circle icon="plus" aria-label="新增" bind:click="onAdd" />
<c-button circle icon="search" aria-label="搜索" />
<c-button type="primary" block loading="{{loading}}" bind:click="onSubmit">提交</c-button>
<c-button disabled>禁用</c-button>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `type` | `String` | `'default'` | `default`（玻璃）\| `primary`（实心蓝）\| `ghost`（着色玻璃）\| `danger`（实心红） |
| `size` | `String` | `'default'` | `large`（52px）\| `default`（44px）\| `small`（36px） |
| `round` | `Boolean` | `false` | 兼容保留（按钮默认即为胶囊圆角） |
| `plain` | `Boolean` | `false` | 朴素按钮：透明底 + 1px 边框 |
| `block` | `Boolean` | `false` | 占满整行 |
| `circle` | `Boolean` | `false` | 圆形图标按钮：不显示文字，仅图标 / loading |
| `disabled` | `Boolean` | `false` | 禁用（不触发 click） |
| `loading` | `Boolean` | `false` | 加载中：显示转圈并阻止点击 |
| `icon` | `String` | `''` | 左侧内置图标名 |
| `ariaLabel` | `String` | `''` | 无障碍读屏文案 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `click` | — | 点击（`disabled` / `loading` 时不触发） |

### 插槽

默认插槽：按钮文字（`circle` 时不渲染）。

### 样式要点

- 全部为胶囊（`border-radius: 999px`）；`default` / `ghost` 为玻璃材质（`--cell-btn-glass-a/b`、高光边、20px 模糊、柔和投影），`primary` / `danger` 为渐变实心 + 顶部内高光。
- 按压态：`transform: scale(.96)`。
- `plain` 去掉玻璃底，改为 1px 边框。

---

## c-divider 分割线

```xml
<c-divider text="文字分割线" />
<c-divider text="左侧文字" content-position="left" />
<c-divider text="虚线" dashed inset="{{16}}" />
<c-divider inset="{{16}}" />
```

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `text` | `String` | `''` | 中间文字 |
| `dashed` | `Boolean` | `false` | 虚线 |
| `inset` | `Number` | `0` | 左右内缩（px） |
| `contentPosition` | `String` | `'center'` | 文字位置：`left` \| `center` \| `right` |

无事件与插槽。

---

## c-cell 单元格

通用列表项：图标 / 状态三角 / 标题 / 描述 / 右侧文字 / 箭头 / 点击态。

### 基础用法

```xml
<c-cell title="当前项目" value="Cell UI" icon="home" arrow clickable bind:click="onTap" />

<!-- 状态三角 + 语义色 -->
<c-cell title="紧急事项" label="status=coral / tone=amber" status="coral" value="25 分钟后" tone="amber" />
<c-cell title="等待处理" label="status=down" status="down" value="待办" tone="gray" />
<c-cell title="已完成" label="status=green" status="green" value="已归档" tone="green" />

<!-- 多行描述顶部对齐 -->
<c-cell title="标题" label="较长的描述文字……" center="{{false}}" value="说明" />

<!-- 自定义右侧 -->
<c-cell title="通知" border="{{false}}">
  <c-tag slot="right" type="danger" size="small" text="3" />
</c-cell>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `String` | `''` | 主标题（14.5px / 600，单行省略） |
| `label` | `String` | `''` | 描述文字（12px，`--cell-ink-2`） |
| `value` | `String` | `''` | 右侧文字 |
| `icon` | `String` | `''` | 左侧内置图标名 |
| `status` | `String` | `'none'` | 状态三角：`none` \| `default` 蓝朝上 \| `down` 灰蓝朝下 \| `coral` 珊瑚朝上 \| `green` 绿朝上 |
| `tone` | `String` | `'none'` | 右侧文字颜色：`none`（次要文字色）\| `amber` \| `blue` \| `green` \| `gray` |
| `arrow` | `Boolean` | `false` | 显示右侧箭头 |
| `border` | `Boolean` | `true` | 显示底部分隔线（列表最后一项传 `false`） |
| `clickable` | `Boolean` | `false` | 可点击：按压反馈 + 抛出 `click` |
| `disabled` | `Boolean` | `false` | 禁用（降低透明度、不响应点击） |
| `center` | `Boolean` | `true` | 垂直居中；`false` 顶部对齐（多行描述） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `click` | — | 点击；仅 `clickable` 且非 `disabled` 时触发 |

### 插槽

| 插槽 | 位置 |
|---|---|
| `icon` | 最左侧（`icon` 属性之前） |
| `title` | 标题文字之前 |
| `right` | 右侧文字之前 |

### 状态三角速查

| `status` | 形状 | 颜色 | 语义 |
|---|---|---|---|
| `default` | ▲ 朝上 | 蓝 `#2F80ED` | 需要推进 / 进行中 |
| `down` | ▼ 朝下 | 灰蓝 `#a9b7c8` | 等待对方 / 可展开 |
| `coral` | ▲ 朝上 | 珊瑚 `#FF6B5E` | 紧急 / 临近截止 |
| `green` | ▲ 朝上 | 绿 `#1E9E72` | 已完成 / 已归档 |

---

## c-cell-group 单元格组

圆角卡片容器 + 可选分组标题，内部放 `c-cell`。

```xml
<c-cell-group title="项目信息">
  <c-cell title="当前项目" value="Cell UI" arrow clickable />
  <c-cell title="状态" value="进行中" tone="green" border="{{false}}" />
</c-cell-group>
```

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `String` | `''` | 分组标题 |
| `radius` | `Number` | `0` | 圆角（px），`0` 使用 `--cell-sheet-radius`（20px） |

### 插槽

| 插槽 | 说明 |
|---|---|
| 默认插槽 | 单元格列表 |
| `title` | 自定义分组标题 |

### 外部类

`custom-class` 作用于 `.cell-cell-group` 根节点。卡片底色 / 描边 / 内边距来自 `--cell-flat-card`、`--cell-flat-line`、`--cell-sheet-pad-x`。
