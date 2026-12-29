# c-nav-bar · 页面导航行

页面顶部的一行导航：左侧圆形液态玻璃菜单按钮 + 居中标题（可带下拉箭头）+ 左右插槽。

![导航行](../images/preview-me-light.png)

## 基础用法

```xml
<!-- 默认：汉堡按钮 + 标题 + 下拉箭头 -->
<c-nav-bar title="滨江壹号院" bind:menu="onMenuTap" bind:titleclick="onTitleTap" />

<!-- 无下拉箭头（如 "我的" 页） -->
<c-nav-bar title="我的" showCaret="{{false}}" />

<!-- 右侧插槽：主题切换 / 操作按钮 -->
<c-nav-bar title="工作记录" bind:menu="onMenuTap">
  <view slot="right" class="theme-toggle" bindtap="onToggleTheme">夜间</view>
</c-nav-bar>

<!-- 自定义标题内容 -->
<c-nav-bar showCaret="{{false}}">
  <view class="my-title">滨江壹号院 <text class="my-tag">在建</text></view>
</c-nav-bar>
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title` | `String` | `''` | 标题文字 |
| `showMenu` | `Boolean` | `true` | 显示左侧圆形液态玻璃菜单按钮 |
| `showCaret` | `Boolean` | `true` | 标题右侧显示下拉箭头 |
| `menuIcon` | `String` | `''` | 自定义菜单图标地址（图片 / data-uri）；不传使用内置单线汉堡图标 |

## 事件

| 事件名 | 回调参数 | 说明 |
|---|---|---|
| `menu` | — | 点击左侧菜单按钮 |
| `titleclick` | — | 点击标题区域（含箭头） |

## 插槽（Slots）

| 插槽 | 位置 | 说明 |
|---|---|---|
| `left` | 左侧、菜单按钮之前 | 替换 / 扩展左侧区域（如自定义返回按钮） |
| 默认插槽 | 标题文字之前 | 自定义标题内容（与 `title` 同时存在时都会显示） |
| `right` | 右侧 | 放置操作按钮、主题切换等 |

> 支持命名插槽，组件已开启 `multipleSlots: true`。

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于 `.cell-nav` 根节点 |

## 样式与结构

| 项 | 值（默认令牌） |
|---|---|
| 行高 | `min-height: 44px`（`--cell-nav-h`） |
| 菜单按钮 | `46px × 46px` 圆形（`--cell-nav-btn`），液态玻璃渐变 + 高光边 |
| 标题 | `16px / 600`，行高 1.3，最大宽度 70%，超长省略 |
| 箭头 | `12px`，`--cell-ink-2` |
| 左右区域 | 绝对定位垂直居中，左右贴边 |

相关令牌：`--cell-nav-h`、`--cell-nav-btn`、`--cell-btn-a/b/c/top/bot/edge/hair/shadow`、`--cell-ink-0/2`。

## 注意事项

- **不是 fixed 导航栏**：`c-nav-bar` 只是正常文档流中的一行，需要配合 `navigationStyle: "custom"` 使用，并在页面顶部自行放一个 `height: statusBarHeight` 的占位（示例小程序每个页面都是这种写法）。
- 深色主题下状态栏文字颜色不会自动变白，需要在切换主题时调用 `wx.setNavigationBarColor({ frontColor: '#ffffff' })`，示例见 `demo/utils/dock.js` 的 `applySystemTheme`。
- 圆形按钮的液态玻璃与悬浮 Dock 是全页仅有的两处玻璃元素（见[液态玻璃原理](../liquid-glass.md)）。
