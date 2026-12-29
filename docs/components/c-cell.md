# c-cell · 列表项

列表中的一行：左侧状态三角 + 标题 / 说明 + 右侧状态文字 / 箭头，支持完成划线态与点击反馈。

![列表项状态](../images/preview-lab-light.png)

## 基础用法

```xml
<!-- 放在 c-sheet 里使用；第一项 divider="{{false}}" -->
<c-sheet>
  <c-cell
    title="3号楼 5层梁板砼浇筑旁站"
    meta="今天 14:00 · 3号楼 5层"
    status="coral"
    tone="amber"
    right="25 分钟后"
    chevron
    divider="{{false}}"
    clickable
    bind:click="onTaskTap"
  />
  <c-cell
    title="2号楼钢筋隐蔽验收申请"
    meta="张工 · 2 小时前 · 3 张现场照片"
    status="default"
    tone="blue"
    right="待验收"
    chevron
    clickable
    bind:click="onTaskTap"
  />
  <c-cell
    title="回复：监理通知单 007 号"
    meta="建设单位 · 昨天 16:20"
    status="down"
    tone="gray"
    right="待办"
    chevron
    clickable
    bind:click="onTaskTap"
  />
</c-sheet>
```

完成态（点击后由页面切换 `done` / `status` / `tone` / `right`）：

```xml
<c-cell
  title="回复：监理通知单 007 号"
  meta="建设单位 · 昨天 16:20"
  status="{{item.done ? 'green' : item.status}}"
  tone="{{item.done ? 'green' : item.tone}}"
  right="{{item.done ? '已完成' : item.right}}"
  done="{{item.done}}"
  chevron="{{!item.done}}"
  divider="{{index !== 0}}"
  clickable
  bind:click="onTaskTap"
/>
```

纯文字行 / 自定义内容：

```xml
<c-cell title="同步状态" meta="上次同步 09:02 · 本机 0 条待上传" status="default" tone="green" right="已同步" divider="{{false}}" />

<c-cell status="none" clickable bind:click="onTap">
  <view slot="leading" class="my-avatar">周</view>
  <text slot="title" class="my-title">自定义标题</text>
  <view slot="right" class="my-badge">新</view>
</c-cell>
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `String` | `''` | 主标题（14.5px / 600，单行省略） |
| `meta` | `String` | `''` | 副说明（11.5px，`--cell-ink-2`，单行省略） |
| `right` | `String` | `''` | 右侧文字（12.5px / 600） |
| `status` | `String` | `'default'` | 状态三角：`default` 蓝色朝上 · `down` 灰蓝朝下 · `coral` 珊瑚朝上 · `green` 绿朝上 · `none` 不显示 |
| `tone` | `String` | `'none'` | 右侧文字颜色：`none`（主文字色）\| `amber` \| `blue` \| `green` \| `gray` |
| `chevron` | `Boolean` | `false` | 右侧显示箭头 |
| `divider` | `Boolean` | `true` | 显示顶部 1px 分隔线（列表第一项传 `false`） |
| `done` | `Boolean` | `false` | 完成态：标题划线并变淡（55%），说明变淡（60%） |
| `clickable` | `Boolean` | `false` | 可点击：启用按压反馈（`opacity: .76`）并抛出 `click` 事件 |

### 状态三角速查

| `status` | 图形 | 颜色 | 语义 |
|---|---|---|---|
| `default` | ▲（朝上） | 蓝 `#2F80ED` | 需要推进 / 待验收 / 常规 |
| `down` | ▼（朝下） | 灰蓝 `#a9b7c8` | 等待对方 / 可展开目录 |
| `coral` | ▲（朝上） | 珊瑚 `#FF6B5E` | 紧急 / 临近截止 |
| `green` | ▲（朝上） | 绿 `#1E9E72` | 已完成 / 已归档 |
| `none` | — | — | 不显示三角 |

### 右侧文字语义色

| `tone` | 浅色 | 深色 | 典型文案 |
|---|---|---|---|
| `amber` | `#D98600` | `#FFB454` | 25 分钟后 / 整改中 |
| `blue` | `#1F7AEC` | `#8FC6FF` | 待验收 / 进入 |
| `green` | `#1E9E72` | `#5AD3A4` | 已同步 / 已归档 / 已完成 |
| `gray` | `#667689` | `rgba(214,232,255,.68)` | 待办 / 中性 |
| `none` | `#10151C` | `#F3F8FF` | 普通右侧信息 |

## 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `click` | — | 点击整行；仅当 `clickable` 为 `true` 时触发（同时带按压反馈） |

## 插槽（Slots）

| 插槽 | 位置 | 说明 |
|---|---|---|
| `leading` | 最左侧（三角之前） | 自定义前置内容，如头像、图标 |
| `title` | 标题文字之前 | 自定义标题内容 |
| `right` | 右侧文字之前 | 自定义右侧内容（如徽标、按钮） |

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-cell` 根节点 |

## 样式与结构

| 项 | 值 |
|---|---|
| 行高 / 内边距 | `padding: 15px 0`，元素间距 `12px` |
| 分隔线 | 顶部 1px，`--cell-line`，通栏内容区 |
| 三角 | 左右各 5px 透明边 + 8px 底边 |
| 标题 / 说明 / 右侧 | `14.5px/600` · `11.5px` · `12.5px/600` |
| 箭头 | `13px`，`--cell-ink-2` |
| 按压态 | `hover-class` → `.cell-pressed { opacity: .76 }`（定义在 `base.wxss`） |

相关令牌：`--cell-ink-0/1/2`、`--cell-line`、`--cell-tri-blue`、`--cell-tri-neutral`、`--cell-coral`、`--cell-green`、`--cell-tone-amber`、`--cell-tone-green`、`--cell-brand`。

## 注意事项

- `c-cell` 本身不画卡片背景，**请放在 `c-sheet` 里**使用（或自行套卡片容器）。
- 列表第一项传 `divider="{{false}}"`（或在 `wx:for` 里写 `divider="{{index !== 0}}"`）。
- 做「点击切换完成态」时，除了 `done` 建议同步切换三角与右侧文字（示例：完成 → `status="green"`、`tone="green"`、`right="已完成"`、`chevron="{{false}}"`）。
- 只有传了 `clickable` 才抛 `click` 事件，避免不可点击的行误绑事件。
