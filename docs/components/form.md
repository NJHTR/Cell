# 表单组件

`c-form` · `c-form-item` · `c-input` · `c-textarea` · `c-code-input` · `c-search-bar` · `c-stepper` · `c-select` · `c-segmented` · `c-switch` · `c-slider` · `c-checkbox` / `c-checkbox-group` · `c-radio` / `c-radio-group`

![表单组件](../images/preview-form.png)

---

## c-form 表单

表单容器：管理 `c-form-item` 的标签布局，并基于 `model` + `rules` 做统一校验。

![表单校验](../images/preview-form.png)

### 基础用法

```xml
<c-form id="demoForm" model="{{form}}" rules="{{rules}}" label-width="76px">
  <c-form-item label="姓名" prop="name">
    <c-input value="{{form.name}}" clearable data-field="name" bind:input="onFieldInput" />
  </c-form-item>
  <c-form-item label="手机号" prop="phone">
    <c-input value="{{form.phone}}" type="number" maxlength="{{11}}" clearable data-field="phone" bind:input="onFieldInput" />
  </c-form-item>
  <c-form-item label="邮箱" prop="email">
    <c-input value="{{form.email}}" placeholder="选填" data-field="email" bind:input="onFieldInput" />
  </c-form-item>
</c-form>
<c-button type="primary" bind:click="onSubmit">提交</c-button>
```

```js
Page({
  data: {
    form: { name: '', phone: '', email: '' },
    rules: {
      name: [
        { required: true, message: '请输入姓名' },
        { min: 2, max: 12, message: '姓名长度 2-12 个字符' },
      ],
      phone: [
        { required: true, message: '请输入手机号' },
        { pattern: '^1\\d{10}$', message: '手机号格式不正确' },
      ],
      email: [{ pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', message: '邮箱格式不正确' }],
    },
  },
  onFieldInput(e) {
    const obj = {};
    obj['form.' + e.currentTarget.dataset.field] = e.detail.value;
    this.setData(obj);
  },
  onSubmit() {
    this.selectComponent('#demoForm').validate((valid, errors) => {
      if (valid) {
        // 提交
      } else {
        // errors = { phone: '手机号格式不正确', ... }
      }
    });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `model` | `Object` | `{}` | 表单数据对象 |
| `rules` | `Object` | `{}` | 校验规则：`{ 字段: [rule, ...] }` |
| `labelWidth` | `String` | `'84px'` | 标签宽度（`labelPosition="top"` 时无效） |
| `labelPosition` | `String` | `'left'` | 标签位置：`left` \| `right` \| `top` |
| `showMessage` | `Boolean` | `true` | 是否显示校验错误文字 |

#### rule 结构

| 字段 | 类型 | 说明 |
|---|---|---|
| `required` | `Boolean` | 必填（空字符串 / 空数组 / null 视为空） |
| `message` | `String` | 不满足时的提示；不传则生成默认文案 |
| `pattern` | `String` | 正则（传字符串源码，如 `'^1\\d{10}$'`） |
| `min` | `Number` | 最小长度（字符串 / 数组） |
| `max` | `Number` | 最大长度 |
| `len` | `Number` | 固定长度 |

> 非必填字段为空时会跳过其它规则。

### 方法（通过 `this.selectComponent('#form')` 调用）

| 方法 | 说明 |
|---|---|
| `validate(callback)` | 校验全部字段；`callback(valid, errors, results)`，同时返回 `Promise<boolean>` |
| `validateField(prop, callback)` | 校验单个字段；`callback(valid, message)` |
| `clearValidate()` | 清除所有字段的错误提示 |
| `resetFields()` | 清除校验状态（数据请由页面重置） |

### 插槽

默认插槽：`c-form-item` 列表（必须是直接子组件）。

---

## c-form-item 表单项

```xml
<c-form-item label="姓名" prop="name" required>
  <c-input value="{{form.name}}" bind:input="onFieldInput" />
</c-form-item>

<!-- 单字段额外规则（与父表单 rules[prop] 合并） -->
<c-form-item label="备注" prop="remark" rules="{{[{ max: 50, message: '最多 50 字' }]}}">
  <c-input value="{{form.remark}}" />
</c-form-item>

<!-- 顶部标签 -->
<c-form-item label="描述" prop="desc" label-position="top" label-width="100%">
  <c-input value="{{form.desc}}" />
</c-form-item>
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `prop` | `String` | `''` | 字段名（支持 `a.b` 路径） |
| `label` | `String` | `''` | 标签文字 |
| `rules` | `Array` | `[]` | 本字段专属规则，与父表单 `rules[prop]` 合并 |
| `required` | `Boolean` | `false` | 必填星号（规则里含 `required` 时自动显示） |
| `labelWidth` | `String` | `''` | 覆盖父表单 `labelWidth` |
| `labelPosition` | `String` | `''` | 覆盖父表单 `labelPosition` |

### 插槽

| 插槽 | 说明 |
|---|---|
| 默认插槽 | 表单控件（`c-input` 等） |
| `label` | 自定义标签内容 |

### 方法（由 c-form 调用，也可单独调用）

`validate()` → `{ valid, message }`；`clearValidate()`。

---

## c-input 输入框

玻璃输入框：半透明玻璃底 + 18px 模糊 + 顶部高光 + 内阴影，聚焦时品牌色描边 + 3px 柔光环；默认高 46px / 圆角 14px，`large` 为 54px / 圆角 16px。

### 基础用法

```xml
<c-input value="{{name}}" placeholder="请输入姓名" prefix-icon="user" clearable data-field="name" bind:input="onInput" />
<c-input value="{{pwd}}" type="password" placeholder="密码" />
<c-input value="{{age}}" type="number" align="right" />
<c-input placeholder="禁用" disabled value="不可编辑" />
<c-input placeholder="大尺寸" size="large" prefix-icon="search" clearable />
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `String` | `''` | 输入内容（受控） |
| `type` | `String` | `'text'` | `text` \| `password` \| `number` \| `digit` \| `idcard` |
| `placeholder` | `String` | `'请输入'` | 占位文案 |
| `disabled` | `Boolean` | `false` | 禁用 |
| `readonly` | `Boolean` | `false` | 只读 |
| `clearable` | `Boolean` | `false` | 有内容时显示清空按钮 |
| `maxlength` | `Number` | `-1` | 最大长度，`-1` 不限制 |
| `prefixIcon` | `String` | `''` | 左侧内置图标名 |
| `suffixIcon` | `String` | `''` | 右侧内置图标名 |
| `align` | `String` | `'left'` | 对齐：`left` \| `center` \| `right` |
| `size` | `String` | `'default'` | `default`（44px）\| `large`（50px） |
| `confirmType` | `String` | `'done'` | 键盘确认键：`done` \| `send` \| `search` \| `next` \| `go` |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `input` | `{ value }` | 输入变化；清空时也会抛出 `{ value: '' }` |
| `focus` / `blur` | `e.detail` | 聚焦 / 失焦 |
| `confirm` | `{ value }` | 键盘确认键 |
| `clear` | — | 点击清空按钮 |

### 插槽

| 插槽 | 位置 |
|---|---|
| `prefix` | 输入框最左侧（`prefixIcon` 之前） |
| `suffix` | 输入框最右侧（`suffixIcon` 之后） |

---

## c-switch 开关

iOS 风格玻璃开关：关闭态半透明灰轨道 + 内阴影，开启态 iOS 绿（`--cell-switch-on`）；滑块为白色玻璃胶囊，按压时横向拉长。

```xml
<c-switch checked="{{notify}}" bind:change="onNotifyChange" />
<c-switch checked="{{true}}" size="small" />
<c-switch checked="{{true}}" active-color="#0A84FF" />
<c-switch checked="{{true}}" disabled />
```

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `checked` | `Boolean` | `false` | 是否开启（受控） |
| `disabled` | `Boolean` | `false` | 禁用 |
| `size` | `String` | `'default'` | `default`（56×32）\| `small`（44×26） |
| `activeColor` | `String` | `''` | 开启态自定义底色（默认 `--cell-switch-on`，iOS 绿 `#34C759`） |

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ value: Boolean }` | 切换时触发 |

---

## c-slider 滑块

液态玻璃滑块（参考 iOS 26 Liquid Glass Slider）：6px 中性半透明轨道（左右各内缩 13px）+ 实心强调色填充（默认 iOS 蓝）+ 26px 纯白圆钮；**按住 / 拖动时圆钮弹起为 32px 透明玻璃透镜，轨道同步加粗（scaleY 1.35）**。

- **CSS 玻璃模式（默认）**：不需要背景图，开箱即用（`backdrop-filter` 模糊 + 径向高光 + 内阴影近似透镜）。
- **WebGL 液态玻璃模式**：传入与页面全屏背景一致的 `src` 后，纯白圆钮按住时弹起为透明玻璃凸透镜，放大并折射下方的轨道与雪山湖面（详见[液态玻璃 · c-slider](../glass.md#c-slider-液态玻璃滑块)）。

### 基础用法

```xml
<!-- CSS 玻璃滑块 -->
<c-slider value="{{radius}}" min="0" max="100" step="5" bind:input="onInput" bind:change="onChange" />
<c-slider value="{{score}}" min="0" max="10" step="1" active-color="#34C759" />
<c-slider value="{{volume}}" show-value bind:change="onVolumeChange" />
<c-slider value="60" disabled show-value />

<!-- WebGL 液态玻璃滑块（页面需要有全屏背景图，且 disableScroll） -->
<c-slider src="/assets/bg-scene.jpg" value="{{brightness}}" min="0" max="100" step="5" bind:change="onBrightnessChange" />
```

![WebGL 液态玻璃滑块](../images/preview-glass-slider.png)

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Number` | `0` | 当前值（受控） |
| `min` | `Number` | `0` | 最小值 |
| `max` | `Number` | `100` | 最大值 |
| `step` | `Number` | `1` | 步长（按步长吸附） |
| `disabled` | `Boolean` | `false` | 禁用 |
| `showValue` | `Boolean` | `false` | 右侧显示当前数值 |
| `activeColor` | `String` | `''` | 自定义强调色（填充；WebGL 模式传十六进制如 `#34C759`；默认 iOS 蓝 `#007AFF` / 深色 `#0A84FF`） |
| `src` | `String` | `''` | 背景图地址：传入后切换为 **WebGL 液态玻璃滑块**（与页面全屏背景图一致） |
| `fallback` | `Boolean` | `false` | 强制使用 CSS 玻璃滑块 |
| `theme` | `String` | `'light'` | WebGL 着色主题：`light` \| `dark` |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `input` | `{ value }` | 拖动 / 点击过程中值变化 |
| `change` | `{ value }` | 松手时触发 |
| `ready` | — | WebGL 首帧绘制完成（仅 WebGL 模式） |
| `error` | `{ message }` | WebGL 失败（已自动降级为 CSS 玻璃滑块） |

### 交互

- 按在滑块附近（±24px）抓起：相对手指拖动，不跳变。
- 点轨道任意位置：滑块直接定位到点击处。
- 拖动时按 `step` 吸附并限制在 `[min, max]`；禁用时不可交互（降低透明度）。
- WebGL 模式下点轨道同样会弹簧滑向目标值，按下滑块时弹起为 32px 的液滴透镜（按压折射加深、松手光池亮起）；拖动时旋钮按速度横向拉伸。

### 样式要点

- 轨道 6px 中性胶囊：`--cell-slider-track`（浅 `rgba(120,120,128,.20)` / 深 `rgba(255,255,255,.20)`），无描边无内阴影；填充为实心强调色 `--cell-slider-fill-b`（浅 `#007AFF` / 深 `#0A84FF`），`active-color` 可覆盖。
- 旋钮 26px 纯白圆 + 双层柔和投影（`0 1px 4px` / `0 3px 8px`）；按住时 32px 透明玻璃透镜（`backdrop-filter: blur(10px) saturate(170%)` + 径向高光 `--cell-slider-lens-a/b` + 柔和内阴影 + 投影抬升 + 柔光光晕），去掉硬描边环；轨道同时 `scaleY(1.35)`。
- 拖动时旋钮按速度横向拉伸成水滴形（`transform: scaleX(1+s) scaleY(1−0.5s)`，s 最大 0.22，手指停住 / 松手回弹），与 WebGL 模式的动作一致。
- 几何：轨道左右各内缩 13px，旋钮 `left: calc(13px + (100% - 26px) × ratio)`，两端不会越出轨道；交互坐标映射与之一致（`_cssStart` / `_applyX`）。

---

## c-checkbox / c-checkbox-group 复选框

### 分组使用（推荐）

```xml
<c-checkbox-group value="{{hobbies}}" bind:change="onHobbiesChange">
  <c-checkbox value="inspect" label="巡视检查" />
  <c-checkbox value="music" label="音乐" />
  <c-checkbox value="accept" label="验收" />
  <c-checkbox value="witness" label="见证" />
  <c-checkbox value="stop" label="禁用项" disabled />
</c-checkbox-group>
```

```js
onHobbiesChange(e) { this.setData({ hobbies: e.detail.value }); } // ['inspect', 'parallel']
```

独立使用：

```xml
<c-checkbox checked="{{agree}}" label="我已阅读并同意" bind:change="onAgreeChange" />
```

### c-checkbox 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Any` | `''` | 选项值（分组内用于匹配数组） |
| `checked` | `Boolean` | `false` | 是否选中（独立使用时受控） |
| `disabled` | `Boolean` | `false` | 禁用 |
| `label` | `String` | `''` | 选项文字（也可用默认插槽） |
| `shape` | `String` | `'square'` | 勾选框形状：`square` \| `round` |

### c-checkbox-group 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Array` | `[]` | 选中值数组（受控） |
| `disabled` | `Boolean` | `false` | 整组禁用 |

### 事件

| 组件 | 事件名 | 回调参数 |
|---|---|---|
| `c-checkbox`（独立） | `change` | `{ checked, value }` |
| `c-checkbox-group` | `change` | `{ value: Array }` |

---

## c-radio / c-radio-group 单选框

```xml
<c-radio-group value="{{level}}" bind:change="onLevelChange">
  <c-radio value="junior" label="初级" />
  <c-radio value="mid" label="中级" />
  <c-radio value="senior" label="高级" />
  <c-radio value="expert" label="专家" disabled />
</c-radio-group>
```

```js
onLevelChange(e) { this.setData({ level: e.detail.value }); } // 'mid'
```

### c-radio 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Any` | `''` | 选项值（分组内用于匹配） |
| `checked` | `Boolean` | `false` | 是否选中（独立使用时受控） |
| `disabled` | `Boolean` | `false` | 禁用 |
| `label` | `String` | `''` | 选项文字（也可用默认插槽） |

### c-radio-group 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Any` | `''` | 当前选中值（受控） |
| `disabled` | `Boolean` | `false` | 整组禁用 |

### 事件

| 组件 | 事件名 | 回调参数 |
|---|---|---|
| `c-radio`（独立） | `change` | `{ checked, value }` |
| `c-radio-group` | `change` | `{ value }` |

> 分组组件通过微信小程序 `relations` 关联 `c-checkbox` / `c-radio`（以及 `c-form` ↔ `c-form-item`）：子组件必须是父组件的**直接插槽子节点**，中间不要包其他自定义组件。

---

## c-textarea 文本域

与 `c-input` 同款玻璃材质的多行输入；支持字数统计、自动高度、最大长度（`-1` 不限制）、禁用 / 只读。

```xml
<c-textarea value="{{bio}}" placeholder="介绍一下自己…" show-count data-field="bio" bind:input="onFieldInput" />
<c-textarea value="{{note}}" placeholder="自动高度" auto-height maxlength="{{120}}" />
<c-textarea placeholder="禁用状态" disabled value="不可编辑的多行文本" />
```

```js
onFieldInput(e) { this.setData({ [e.currentTarget.dataset.field]: e.detail.value }); }
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `String` | `''` | 文本内容（受控） |
| `placeholder` | `String` | `'请输入'` | 占位文字 |
| `maxlength` | `Number` | `200` | 最大长度，`-1` 不限制（此时字数统计只显示当前字数） |
| `showCount` | `Boolean` | `false` | 显示字数统计 |
| `autoHeight` | `Boolean` | `false` | 高度随内容自动增长 |
| `height` | `String` | `'96px'` | 固定高度（`autoHeight=false` 时生效） |
| `disabled` | `Boolean` | `false` | 禁用 |
| `readonly` | `Boolean` | `false` | 只读 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `input` | `{ value }` | 输入时触发 |
| `focus` | `event` | 聚焦 |
| `blur` | `{ value }` | 失焦 |

无插槽。

---

## c-code-input 验证码输入

分格验证码输入框：一个透明的原生 `<input>` 覆盖在玻璃格外观之上，点击任意格子即可输入；输满 `length` 位触发 `complete`。当前输入格高亮品牌色描边并显示闪烁光标。

```xml
<c-code-input
  value="{{code}}"
  length="{{6}}"
  type="number"
  bind:input="onCodeInput"
  bind:complete="onCodeComplete"
/>

<!-- 4 位 + 掩码（圆点） -->
<c-code-input value="{{pin}}" length="{{4}}" mask bind:input="onPinInput" />
<!-- 禁用 -->
<c-code-input value="123456" length="{{6}}" disabled />
```

```js
Page({
  data: { code: '' },
  onCodeInput(e) { this.setData({ code: e.detail.value }); },
  onCodeComplete(e) {
    // 输满 length 位
    wx.showToast({ title: '验证码：' + e.detail.value, icon: 'none' });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `String` | `''` | 当前验证码（受控） |
| `length` | `Number` | `6` | 位数 |
| `type` | `String` | `'number'` | `number` 仅数字 \| `text` 任意字符 |
| `mask` | `Boolean` | `false` | 掩码显示（圆点） |
| `disabled` | `Boolean` | `false` | 禁用 |
| `autoFocus` | `Boolean` | `false` | 挂载后自动聚焦 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `input` | `{ value }` | 每次输入变化 |
| `complete` | `{ value }` | 输满 `length` 位时触发 |
| `focus` | — | 聚焦 |
| `blur` | `{ value }` | 失焦 |

无插槽。

---

## c-search-bar 搜索栏

胶囊玻璃搜索框：搜索图标、输入框、清空按钮与可选「取消」。`readonly` 形态不弹键盘，常用于点击后跳转独立搜索页。

```xml
<c-search-bar
  value="{{keyword}}"
  placeholder="搜索组件、文档或示例"
  clearable
  show-cancel
  bind:input="onKeywordInput"
  bind:search="onSearch"
  bind:clear="onSearchClear"
  bind:cancel="onSearchCancel"
/>

<!-- 只读跳转形态 -->
<c-search-bar placeholder="搜索" readonly value="只读关键词" />
```

```js
onKeywordInput(e) { this.setData({ keyword: e.detail.value }); }
onSearch(e) { wx.showToast({ title: '搜索：' + e.detail.value, icon: 'none' }); }
onSearchClear() { this.setData({ keyword: '' }); }
onSearchCancel() { this.setData({ keyword: '' }); }
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `String` | `''` | 搜索关键词（受控） |
| `placeholder` | `String` | `'搜索'` | 占位文字 |
| `clearable` | `Boolean` | `false` | 显示清空按钮 |
| `showCancel` | `Boolean` | `false` | 右侧显示取消按钮 |
| `cancelText` | `String` | `'取消'` | 取消按钮文案 |
| `readonly` | `Boolean` | `false` | 只读（不弹键盘） |
| `disabled` | `Boolean` | `false` | 禁用 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `input` | `{ value }` | 输入时触发 |
| `search` | `{ value }` | 点击键盘搜索键 |
| `clear` | — | 点击清空（同时触发 `input { value: '' }`） |
| `cancel` | — | 点击取消 |
| `focus` | `event` | 聚焦 |
| `blur` | `{ value }` | 失焦 |

无插槽。

---

## c-stepper 步进器

数字加减控件：玻璃胶囊 `− 值 +` 三段式，自动夹在 `[min, max]` 内；到达边界时对应按钮降透明度，继续点击触发 `overlimit`。

```xml
<c-stepper value="{{count}}" min="{{1}}" max="{{10}}" bind:change="onCountChange" />
<c-stepper value="{{stepVal}}" min="{{0}}" max="{{50}}" step="{{5}}" bind:change="onStepChange" />
<c-stepper value="{{2}}" disabled />
```

```js
onCountChange(e) { this.setData({ count: e.detail.value }); } // e.detail.value 为数字
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `Number` | `0` | 当前值（受控） |
| `min` | `Number` | `0` | 最小值 |
| `max` | `Number` | `99` | 最大值 |
| `step` | `Number` | `1` | 步长（支持小数） |
| `disabled` | `Boolean` | `false` | 禁用 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ value }` | 值变化（点击 − / +） |
| `input` | `{ value }` | 同 `change`，便于统一表单监听 |
| `overlimit` | `{ type: 'min' \| 'max' }` | 已在边界仍继续点击时触发 |

无插槽。

---

## c-select 选择器

玻璃输入框触发器 + 底部玻璃选项面板（复用动作面板同款材质）。`options` 支持字符串数组或 `{ label, value, disabled? }[]`；选中后自动收起并触发 `change`。

```xml
<c-select
  options="{{cities}}"
  value="{{city}}"
  placeholder="请选择城市"
  title="选择城市"
  bind:change="onCityChange"
/>

<c-select
  options="{{plans}}"
  value="{{plan}}"
  placeholder="请选择套餐"
  title="选择套餐"
  bind:change="onPlanChange"
/>
```

```js
Page({
  data: {
    city: '',
    plan: '',
    cities: ['北京', '上海', '广州', '深圳', '杭州', '成都'],
    plans: [
      { label: '标准版', value: 'standard' },
      { label: '专业版', value: 'pro' },
      { label: '旗舰版（敬请期待）', value: 'ultimate', disabled: true },
    ],
  },
  onCityChange(e) {
    // e.detail = { value, index, option }
    this.setData({ city: e.detail.value });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `options` | `string[] \| { label, value, disabled? }[]` | `[]` | 选项列表 |
| `value` | `String \| Number` | `''` | 当前值（受控，支持数字） |
| `placeholder` | `String` | `'请选择'` | 占位文字 |
| `title` | `String` | `''` | 底部面板标题 |
| `disabled` | `Boolean` | `false` | 禁用 |
| `zIndex` | `Number` | `940` | 弹层层级 |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ value, index, option }` | 选中某个选项（随后自动收起） |
| `open` | — | 面板打开 |
| `close` | — | 面板关闭（选中 / 取消 / 点击遮罩） |

无插槽。


---

## c-segmented 分段控件

2–5 个互斥选项的玻璃分段控件，借鉴自 [liquid-glass-react](https://github.com/Tsdsj/liquid-glass-react) 的 `GlassSegmentedControl`（MIT）：外层是胶囊玻璃（含内凹轨道 `--cell-seg-well`），选中透镜为白色 / 深色胶囊。

- **不只是点击**：按住当前选中项左右拖动，透镜 1:1 跟手并随速度/阻力拉伸，**跨过哪一段就实时选中哪一段**（拖动过程中就会触发 `change`）；松手后透镜以弹性曲线吸附到最近的分段。
- 按在未选中项上是一次点击，透镜会滑过去，而不是跳过来；两端各有 4px 橡皮筋余量（运行时夹在轨道内）。
- 所有分段等宽（`flex: 1`），不依赖额外测量。

```xml
<c-segmented items="{{items}}" value="{{value}}" bind:change="onChange" />

<!-- 小尺寸 -->
<c-segmented size="small" items="{{items}}" value="{{value}}" bind:change="onChange" />

<!-- 整组禁用 -->
<c-segmented disabled items="{{items}}" value="all" />
```

```js
Page({
  data: {
    items: [
      { label: '全部', value: 'all' },
      { label: '进行中', value: 'doing' },
      { label: '已完成', value: 'done' },
    ],
    value: 'all',
  },
  onChange(e) {
    // e.detail = { value, index }；拖动跨段时实时触发
    this.setData({ value: e.detail.value });
  },
});
```

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `string[] \| { label, value?, icon?, disabled? }[]` | `[]` | 选项列表（等分宽度；`icon` 为内置图标名，组内请统一使用或统一不用） |
| `value` | `String \| Number` | `''` | 当前选中值（受控） |
| `disabled` | `Boolean` | `false` | 整组禁用 |
| `size` | `String` | `'default'` | `default`（段高 36px）\| `small`（段高 28px） |

### 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `change` | `{ value, index }` | 选中变化：点击某个分段，或拖动跨过某个分段时实时触发 |

### 令牌

新增 `--cell-seg-well`（内凹轨道底色）、`--cell-seg-lens-bg` / `--cell-seg-lens-border` / `--cell-seg-lens-shadow` / `--cell-seg-lens-shadow-held`（选中透镜），浅 / 深主题各一套，可在 `app.wxss` 覆盖。

无插槽。

> `c-switch` 也同步支持「拖动甩动」：按住滑块左右拖动时 1:1 跟手并横向拉长，松手按当前位置决定开 / 关；`c-stepper` 支持按住 − / + 连发（约 420ms 后每 90ms 一步，到边界自动停止）。
