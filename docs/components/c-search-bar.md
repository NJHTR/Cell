# c-search-bar · 搜索框

扁平卡片胶囊搜索框：放大镜 + 输入框 + 可选清空按钮；`readonly` 模式可作为「点击进入搜索页」的入口。

![搜索框](../images/preview-kb-light.png)

## 基础用法

### 可输入搜索

```xml
<c-search-bar
  value="{{keyword}}"
  placeholder="搜索规范、图纸、文书"
  clearable
  bind:input="onKeywordInput"
  bind:search="onSearch"
  bind:clear="onClear"
/>
```

```js
Page({
  data: { keyword: '' },
  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value });
  },
  onSearch(e) {
    // e.detail.value 为按回车 / 键盘「搜索」时的输入值
    this.doSearch(e.detail.value);
  },
  onClear() {
    this.doSearch('');
  },
});
```

### 只读入口（点击跳搜索页）

```xml
<c-search-bar readonly placeholder="搜索规范、图纸、文书" bindtap="onOpenSearch" />
```

```js
Page({
  onOpenSearch() {
    wx.navigateTo({ url: '/pages/search/index' });
  },
});
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `value` | `String` | `''` | 搜索词（受控） |
| `placeholder` | `String` | `'搜索'` | 占位文案 |
| `readonly` | `Boolean` | `false` | 只读模式：不可输入，用于整条作为入口（在组件标签上绑原生 `bindtap`） |
| `clearable` | `Boolean` | `false` | 有内容且非只读时显示右侧清空按钮 |

## 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `input` | `{ value }` | 输入变化；点击清空时也会抛出 `{ value: '' }` |
| `search` | `{ value }` | 键盘「搜索」确认时触发（`confirm-type="search"`） |
| `clear` | — | 点击清空按钮 |
| `focus` | `e.detail` | 输入框聚焦 |
| `blur` | `e.detail` | 输入框失焦 |

> 只读模式不需要自定义事件：原生 `tap` 会从内部冒泡到组件宿主节点，直接在 `<c-search-bar bindtap="...">` 上监听即可。

## 插槽

无（搜索图标 / 清空图标来自 `base.wxss` 的 `.cell-ic--search`、`.cell-ic--close`，可用 `custom-class` 覆盖）。

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-search` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| 高度 / 内边距 / 圆角 | `44px` / `0 14px` / `16px` |
| 外观 | 扁平卡片：`--cell-flat-card` + `1px solid --cell-flat-line` |
| 图标 | 放大镜 16px / 清空 16px，`--cell-ink-2` |
| 输入框 | `13px`，`--cell-ink-0`；占位 `--cell-ink-2` |
| 内部间距 | `gap: 8px` |

相关令牌：`--cell-search-h`、`--cell-search-radius`、`--cell-flat-card`、`--cell-flat-line`、`--cell-ink-0/2`。

## 注意事项

- **受控组件**：`input` 时需回写 `value`，否则内容会被外部旧的 `value` 覆盖。
- 只读模式下输入框 `read-only="{{true}}"`，点击不会唤起键盘；点击事件由内部冒泡到组件标签上的 `bindtap`。
- 没有外部 `margin`，间距由页面控制（示例用 `.gap-14`）。
