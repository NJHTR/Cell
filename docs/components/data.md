# 数据展示

`c-card` · `c-tag` · `c-badge` · `c-avatar` · `c-progress`

![数据展示](../images/preview-data.png)

---

## c-card 卡片

### 基础用法

```xml
<c-card title="默认卡片" extra="查看全部" bind:extraclick="onViewAll">
  <view>卡片内容</view>
</c-card>

<c-card title="无阴影" shadow="never">
  <view>只有 1px 细线的卡片</view>
</c-card>

<c-card title="无边框" border="{{false}}">
  <view>只保留阴影</view>
</c-card>

<!-- CSS 近似玻璃材质（WebGL 真折射请用 c-liquid-glass） -->
<c-card title="磨砂玻璃卡片" glass="frost" shadow="never">
  <view>26px 背景模糊 + 乳白渐变</view>
</c-card>
<c-card title="液态玻璃卡片" glass="liquid" shadow="never">
  <view>渐变 + 内高光 + 双层描边</view>
</c-card>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `String` | `''` | 标题（15.5px / 600） |
| `extra` | `String` | `''` | 右上角文字（点击触发 `extraclick`） |
| `shadow` | `String` | `'always'` | `always` \| `hover`（悬浮时）\| `never` |
| `border` | `Boolean` | `true` | 是否显示 1px 细线（`glass` 材质下无效） |
| `radius` | `Number` | `0` | 圆角（px），`0` 使用 `--cell-card-radius`（16px） |
| `padding` | `String` | `''` | 内容区内边距；不传使用默认 `14px 16px 16px` |
| `glass` | `String` | `'none'` | 材质：`none`（扁平）\| `frost` \| `liquid` |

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

---

## c-tag 标签

### 基础用法

```xml
<c-tag type="primary" text="主要" />
<c-tag type="success" text="成功" />
<c-tag type="warning" text="警告" />
<c-tag type="danger" text="危险" />
<c-tag type="info" text="信息" />

<c-tag type="primary" effect="dark" text="实心" />
<c-tag type="success" effect="plain" text="描边" />

<c-tag type="primary" round text="胶囊圆角" />
<c-tag type="success" size="small" text="小尺寸" />
<c-tag type="warning" text="可关闭" closable bind:close="onClose" />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `type` | `String` | `'primary'` | `primary` \| `success` \| `warning` \| `danger` \| `info` |
| `effect` | `String` | `'light'` | `light`（浅底彩字）\| `dark`（实心彩底白字）\| `plain`（透明底描边彩字） |
| `size` | `String` | `'default'` | `default`（24px 高）\| `small`（20px 高） |
| `round` | `Boolean` | `false` | 胶囊圆角 |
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

```xml
<c-avatar text="周" size="{{32}}" />
<c-avatar text="周建国" size="{{44}}" bg="#1F7AEC" color="#ffffff" />
<c-avatar icon="user" size="{{48}}" />
<c-avatar text="A" size="{{40}}" shape="square" />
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
| `bg` | `String` | `''` | 自定义背景色（默认 `--cell-brand-soft`） |
| `color` | `String` | `''` | 自定义前景色（默认 `--cell-brand`） |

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
| `strokeWidth` | `Number` | `6` | 线宽（px） |
| `color` | `String` | `''` | 自定义颜色（覆盖 `status`） |
| `showText` | `Boolean` | `true` | 右侧显示百分比文字 |
| `status` | `String` | `'normal'` | `normal`（品牌色）\| `success`（绿）\| `warning`（琥珀）\| `exception`（红） |

无事件与插槽。
