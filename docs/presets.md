# 预设效果

Cell UI 自带一个完整可运行的示例小程序（[`demo/`](../demo)），把 10 个组件组合成了 5 个业务预设页 + 1 个组件实验室，并内置 2 套主题预设、2 套背景预设。

下面所有截图都由 `scripts/preview.mjs` **直接读取 `miniprogram_dist` 里的真实 WXSS** 渲染生成，不是手绘稿。

## 目录

- [预设主题](#预设主题)
- [预设背景](#预设背景)
- [五屏预设](#五屏预设)
- [组件实验室](#组件实验室)
- [如何复用预设页](#如何复用预设页)

---

## 预设主题

| 主题 | class | 气质 | 适用场景 |
|---|---|---|---|
| 蓝图日光（浅色，默认） | `cell-theme-light` | 白底 + 淡蓝细线 + 工程蓝 `#1F7AEC`，干净、克制 | 日间、室内、大多数页面 |
| 暮色工地（深色） | `cell-theme-dark` | 深海军蓝 `#0F2547` 底 + 亮蓝 `#8FC6FF` + 暖橙氛围 | 夜间、强光环境下的大屏/现场照片底 |

切换方式就是把 `cell-theme-light` / `cell-theme-dark` 加在页面根容器上（详见[快速开始 · 主题切换](./getting-started.md#主题切换)）。

| 待办 · 浅色 | 待办 · 深色 |
|---|---|
| ![待办浅色](./images/preview-todo-light.png) | ![待办深色](./images/preview-todo-dark.png) |

---

## 预设背景

> 以下背景样式**只存在于示例小程序**（`demo/app.wxss`），不属于组件库产物，可按需复制进你的页面。

| class | 名称 | 说明 |
|---|---|---|
| `.bg-blueprint` | 蓝图日光 | 双层 24px / 120px 蓝图网格 + 右上角暖光径向渐变 + 纵向浅蓝渐变，配合浅色主题 |
| `.bg-dusk` | 暮色工地 | 深蓝 → 紫灰 → 暖橙的纵向渐变 + 底部橙色径向光晕，配合深色主题 |

两个类名互斥使用（示例里写为 `theme === 'dark' ? 'bg-dusk' : 'bg-blueprint'`）。因为玻璃组件是半透明的，背景越有层次，Dock 的磨砂与滑块高光越明显。

---

## 五屏预设

示例小程序 `demo/pages/` 下有 5 个 Tab 预设页，底部 `c-dock` 的 `change` 事件通过 `wx.redirectTo` 互相切换。

### 1. 待办 · 首页指标（`pages/index`）

![待办](./images/preview-todo-light.png)

| 区块 | 使用的组件 | 要点 |
|---|---|---|
| 顶部导航 | `c-nav-bar` | 液态玻璃汉堡按钮 + 项目名 + 下拉箭头；右侧主题切换按钮（示例） |
| 日期行 | 页面样式 + `cell-ic--cal` | 次要文字色 12.5px 居中 |
| 大数字指标 | `c-hero-stat` | `3 项待你处理` + 圆形箭头 + 底部三列小指标（待验收 2 / 待整改 1 / 已完成 4） |
| 待办列表 | `c-sheet` + `c-cell` | 珊瑚三角 = 紧急（25 分钟后）、蓝三角 = 待验收、朝下灰三角 = 待办；点击单元格切换完成态，标题划线、三角变绿、Hero 数字与 Dock 角标实时联动 |
| 底部 Dock | `c-dock` | `fixed` 吸底，角标显示剩余待办数 |

**交互演示**：点任意待办行 → 行变「已完成」划线、`c-hero-stat` 数字减 1、「已完成」指标加 1、Dock 角标同步。

### 2. 工作记录（`pages/work`）

![工作记录](./images/preview-work-light.png)

| 区块 | 使用的组件 | 要点 |
|---|---|---|
| 日期行 | 页面样式 | 本周日期区间 |
| 周期切换 | `c-segmented` | 本周 / 本月 / 本季 / 全部，白色滑块弹性滑动 |
| 隐患趋势 | 页面 CSS 柱状图 | 仅当前周期染珊瑚色，其余中性灰（演示用，不属于组件库） |
| 记录列表 | `c-sheet` + `c-cell` | 绿三角=已归档、珊瑚三角=整改中、蓝三角=巡视；右侧状态文字用语义色 |
| 底部 Dock | `c-dock` | 选中「记录」 |

### 3. 工作台（`pages/agent`）

![工作台](./images/preview-agent-light.png)

| 区块 | 使用的组件 | 要点 |
|---|---|---|
| 空态大标题 | 页面样式 | `下午好，老周` 32px / 700 + 一句带品牌色数字的说明 |
| 下一项卡片 | `c-sheet` + `c-cell` | 珊瑚三角 + 蓝色箭头，`divider={{false}}` |
| 快捷建议 | 页面样式 | 三个胶囊按钮：记录旁站 / 巡视检查 / 拍张照片 |
| 消息列表 | `c-bubble` | 发送后 AI 气泡（扁平卡片）+ 用户气泡（品牌蓝实心）交替出现，输入第一条后空态隐藏 |
| 输入条 | `c-composer` | 固定在 Dock 上方 100px + 安全区；点发送或键盘「发送」触发 `send`；相机按钮触发 `camera` |
| 底部 Dock | `c-dock` | 选中「工作台」 |

### 4. 资料库（`pages/kb`）

![资料库](./images/preview-kb-light.png)

| 区块 | 使用的组件 | 要点 |
|---|---|---|
| 搜索框 | `c-search-bar` | `readonly` 作为入口，点击整条触发页面 `bindtap` 进入搜索页 |
| 文档分类 | `c-sheet` + `c-cell` | 监理规划 / 监理实施细则 / 施工图纸；朝下灰三角表示「可展开目录」 |
| 底部 Dock | `c-dock` | 选中「资料」 |

### 5. 我的（`pages/me`）

![我的](./images/preview-me-light.png)

| 区块 | 使用的组件 | 要点 |
|---|---|---|
| 资料卡 | 页面样式 | 圆头像 + 姓名 + 岗位/项目，扁平卡片 26px 圆角 |
| 设置列表 | `c-sheet` + `c-cell` | 同步状态（绿字「已同步」）、设置、组件实验室入口 |
| 底部 Dock | `c-dock` | 选中「我」 |

---

## 组件实验室

入口：**我的 → 组件实验室**（`pages/lab`）。把全部 10 个组件按材质、状态、主题平铺在一页，是验证主题定制 / 令牌覆盖是否生效的最快方式。

- 右上角切换浅色 / 深色，所有组件实时跟随令牌。
- 「降级为实心表面（fallback）」开关演示低端机 / 减弱透明度下的实心表面。
- 包含：`c-glass` 三种材质、`c-nav-bar` 两种形态、`c-hero-stat`、`c-segmented`、`c-sheet + c-cell` 六种状态（默认 / 朝下 / 珊瑚 / 绿 / 无三角 / 完成划线）、`c-search-bar`（可清空）、`c-bubble` 双向、`c-composer` 可发送、`c-dock` 吸底。

| 组件实验室 · 浅色 | 组件实验室 · 深色 |
|---|---|
| ![组件实验室浅色](./images/preview-lab-light.png) | ![组件实验室深色](./images/preview-lab-dark.png) |

---

## 如何复用预设页

示例页面的代码就是最好的使用范例，可以直接拷贝改造：

1. 把 [`miniprogram_dist`](../miniprogram_dist) 拷为项目的 `components/cell/`（或使用 npm）。
2. 参考 `demo/app.wxss`：引入 `tokens.wxss` + `base.wxss`，按需拷走 `.bg-blueprint` / `.bg-dusk` / `.screen` / `.theme-toggle` 等页面级样式。
3. 参考 `demo/utils/dock.js`：Dock 路由切换、主题读取与 `applySystemTheme`（同步状态栏文字颜色）。
4. 参考 `demo/utils/icons.js`：把单线 SVG 转成 `data-uri` 并按主题 / 选中态换色，作为 `c-dock` 的 `icon` / `iconActive`。
5. 拷贝需要的页面（`demo/pages/index` 等）与 `demo/app.json` 中的页面注册，替换成你的业务数据。

> 示例里的「夜间 / 日间」主题切换按钮、柱状图、资料卡头像等属于页面级演示代码，不属于 10 个组件。
