# 表单组件

`c-form` · `c-form-item` · `c-input` · `c-switch` · `c-slider` · `c-checkbox` / `c-checkbox-group` · `c-radio` / `c-radio-group`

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

液态玻璃滑块（参考 iOS 26 Liquid Glass Slider）：细玻璃轨道 + 蓝色渐变填充 + 白色玻璃胶囊滑块；**按住 / 拖动时滑块膨胀为透明透镜形态**。

- **CSS 玻璃模式（默认）**：不需要背景图，开箱即用（玻璃底 + `backdrop-filter` 近似）。
- **WebGL 液态玻璃模式**：传入与页面全屏背景一致的 `src` 后，轨道真实折射背景，滑块按住时升起为凸透镜，放大并弯折射下方的轨道与天空（详见[液态玻璃 · c-slider](../glass.md#c-slider-液态玻璃滑块)）。

### 基础用法

```xml
<!-- CSS 玻璃滑块 -->
<c-slider value="{{radius}}" min="0" max="100" step="5" bind:input="onInput" bind:change="onChange" />
<c-slider value="{{score}}" min="0" max="10" step="1" active-color="#34C759" />
<c-slider value="{{volume}}" show-value bind:change="onVolumeChange" />
<c-slider value="60" disabled show-value />

<!-- WebGL 液态玻璃滑块（页面需要有全屏背景图，且 disableScroll） -->
<c-slider src="/assets/bg-sky.jpg" value="{{brightness}}" min="0" max="100" step="5" bind:change="onBrightnessChange" />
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
| `activeColor` | `String` | `''` | 自定义强调色（填充 / 描边；WebGL 模式传十六进制如 `#34C759`） |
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
- WebGL 模式下点轨道同样会弹簧滑向目标值，按下滑块时生长为 46×34 的透镜胶囊。

### 样式要点

- 轨道 8px 胶囊：半透明白（`--cell-slider-track`）+ 1px 高光边 + 内阴影 + 10px 模糊；填充为 `--cell-slider-fill-a/b` 渐变。
- 滑块 28px：`--cell-slider-thumb-a/b` 白渐变 + 顶部内高光 + 柔和投影；按住时 46×34、透明玻璃渐变（`--cell-slider-lens-a/b`）+ 强高光 + 8px 模糊。

---

## c-checkbox / c-checkbox-group 复选框

### 分组使用（推荐）

```xml
<c-checkbox-group value="{{hobbies}}" bind:change="onHobbiesChange">
  <c-checkbox value="inspect" label="巡视检查" />
  <c-checkbox value="parallel" label="旁站" />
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
