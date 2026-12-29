# c-glass · 玻璃表面容器

三种材质的玻璃 / 卡片表面容器，可作为自定义组件的底座。

- `liquid`：液态玻璃——三段半透明渐变 + 顶部高光 + 底部暗线 + 双层内描边 + 柔和投影
- `frost`：磨砂玻璃——26px 背景模糊 + 乳白渐变
- `flat`：扁平卡片——白底 + 1px 细线，无阴影无模糊（默认推荐的克制样式）

![组件实验室中的三种材质](../images/preview-lab-light.png)

## 基础用法

```xml
<!-- 液态玻璃：适合小面积浮层、徽章、图标底 -->
<c-glass variant="liquid" radius="20px">
  <view style="padding: 16px;">液态玻璃</view>
</c-glass>

<!-- 磨砂玻璃：适合大块面板 -->
<c-glass variant="frost" radius="20px">
  <view style="padding: 16px;">磨砂玻璃</view>
</c-glass>

<!-- 扁平卡片：适合内容容器 -->
<c-glass variant="flat" radius="16px">
  <view style="padding: 12px 16px;">扁平卡片</view>
</c-glass>

<!-- 降级为实心表面 -->
<c-glass variant="liquid" radius="20px" fallback="{{true}}">
  <view style="padding: 16px;">低端机降级</view>
</c-glass>
```

```json
{
  "usingComponents": {
    "c-glass": "/components/cell/c-glass/index"
  }
}
```

## 属性（Props）

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `variant` | `String` | `'liquid'` | 材质：`liquid` \| `frost` \| `flat` |
| `radius` | `String` | `''` | 圆角，如 `"20px"`、`"20"`（自动补 px）、`"999px"`；不传继承外部样式（默认 0） |
| `blur` | `Number` | `-1` | 覆盖液态玻璃的背景模糊（px）。`-1` 使用预设 `--cell-blur-liquid`；`≥ 0` 时覆盖 |
| `fallback` | `Boolean` | `false` | 降级为实心表面（`--cell-solid-bg` + 1px 边 + 柔和投影，无背景模糊） |

## 事件

无。

## 插槽（Slots）

| 插槽 | 说明 |
|---|---|
| 默认插槽 | 容器内容（内边距由内容或外部样式决定） |

## 外部类

| 类名 | 说明 |
|---|---|
| `custom-class` | 作用于根节点 |

## 样式变量

| 材质 | 主要令牌 |
|---|---|
| `liquid` | `--cell-liquid-a/b/c`、`--cell-liquid-top/bot/edge/hair/shadow`、`--cell-blur-liquid`、`--cell-saturate` |
| `frost` | `--cell-frost-a/b/top/shadow`、`--cell-blur-frost`、`--cell-saturate-frost` |
| `flat` | `--cell-flat-card`、`--cell-flat-line` |
| `fallback` | `--cell-solid-bg`、`--cell-solid-line`、`--cell-liquid-shadow` |

## 注意事项

- `frost` / `liquid` 依赖 `backdrop-filter`，在小程序里是**近似液态玻璃**（没有浏览器的 SVG 折射），原理见[液态玻璃原理与降级](../liquid-glass.md)。
- 组件自身没有 `padding`，内容请自行包一层并设置内边距。
- 根节点是块级元素（`:host { display: block }`），需要 `flex` 布局时在内部或 `custom-class` 里处理。
