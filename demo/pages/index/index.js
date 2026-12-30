const { readTheme, writeTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    groups: [
      {
        title: '基础',
        items: [
          { name: 'Icon 图标', icon: 'star', desc: '48 个内置单线图标 · 支持图片 src', url: '/pages/basic/index' },
          { name: 'Button 按钮', icon: 'check-circle', desc: '4 种类型 · 3 种尺寸 · 朴素 / 圆形 / 加载 / 禁用', url: '/pages/basic/index' },
          { name: 'Divider 分割线 · Cell 单元格', icon: 'grid', desc: '内容位置 / 虚线 / 单元格组', url: '/pages/basic/index' },
        ],
      },
      {
        title: '表单输入',
        items: [
          { name: 'Input 输入框', icon: 'edit', desc: '文本 / 密码 / 数字 · 图标 / 清空 / 对齐', url: '/pages/form/index' },
          { name: 'Textarea 文本域', icon: 'doc', desc: '多行文本 · 字数统计 · 自动高度', url: '/pages/form/index' },
          { name: 'CodeInput 验证码输入', icon: 'shield', desc: '分格输入 · 4 / 6 位 · 掩码', url: '/pages/form/index' },
          { name: 'SearchBar 搜索栏 · Stepper 步进器', icon: 'search', desc: '胶囊搜索框 / 数字加减', url: '/pages/form/index' },
          { name: 'Select 选择器 · Segmented 分段控件', icon: 'filter', desc: '底部选项面板 / 可拖动分段控件', url: '/pages/form/index' },
          { name: 'Switch · Slider · Checkbox · Radio', icon: 'settings', desc: '开关 / 滑块 / 复选 / 单选', url: '/pages/form/index' },
          { name: 'Form 表单', icon: 'check-circle', desc: '校验规则 · 错误提示 · 统一提交', url: '/pages/form/index' },
        ],
      },
      {
        title: '数据展示',
        items: [
          { name: 'Card 卡片', icon: 'book', desc: 'regular / clear / control / none 四种材质', url: '/pages/data/index' },
          { name: 'Table 表格', icon: 'grid', desc: '列定义 · 斑马纹 · 可点击行 · 空状态', url: '/pages/data/index' },
          { name: 'Tag 标签 · Badge 徽标', icon: 'star', desc: '5 种语义 × 3 种效果', url: '/pages/data/index' },
          { name: 'Avatar 头像 · Progress 进度条', icon: 'image', desc: '头像 / 四种状态进度', url: '/pages/data/index' },
          { name: 'CodeBlock 代码块', icon: 'copy', desc: '文件名 / 语言 / 复制 / 横向滚动', url: '/pages/data/index' },
        ],
      },
      {
        title: '反馈',
        items: [
          { name: 'Dialog 弹窗 · Popup 弹出层', icon: 'chat', desc: '中心弹窗 / 五个方向弹出', url: '/pages/feedback/index' },
          { name: 'ActionSheet 动作面板 · Drawer 抽屉', icon: 'menu', desc: '底部操作列表 / 左右侧边抽屉', url: '/pages/feedback/index' },
          { name: 'Alert 提示条', icon: 'alert', desc: '4 种语义 · 可关闭 · 自定义图标', url: '/pages/feedback/index' },
          { name: 'Toast 轻提示 · Loading 加载', icon: 'refresh', desc: '函数式调用 / 转圈', url: '/pages/feedback/index' },
        ],
      },
      {
        title: '导航',
        items: [
          { name: 'NavBar 顶部导航', icon: 'back', desc: '自动状态栏 / 返回 / 插槽', url: '/pages/navigation/index' },
          { name: 'Tabs 标签页', icon: 'grid', desc: 'line / pill · 滑动指示器', url: '/pages/navigation/index' },
          { name: 'Menu 垂直菜单 · Breadcrumb 面包屑', icon: 'menu', desc: '分组导航 / 层级路径', url: '/pages/navigation/index' },
          { name: 'TabBar 底部标签栏', icon: 'home', desc: 'WebGL 液态玻璃 Dock + CSS 降级', url: '/pages/glass/index' },
        ],
      },
      {
        title: '液态玻璃（WebGL）',
        items: [
          { name: 'LiquidGlass 液态玻璃容器', icon: 'sparkle', desc: 'WebGL 真折射 + 可拖动凸透镜', url: '/pages/glass/index' },
          { name: 'WebGL TabBar · Slider', icon: 'star', desc: '液态透镜 Dock / 透镜滑块', url: '/pages/glass/index' },
        ],
      },
    ],
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar(theme);
    if (theme !== this.data.theme) this.setData({ theme });
  },

  onThemeChange(e) {
    const theme = e.detail.value ? 'dark' : 'light';
    writeTheme(theme);
    syncSystemBar(theme);
    this.setData({ theme });
  },

  onNavTap(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    wx.navigateTo({ url });
  },

  onGlassTap() {
    wx.navigateTo({ url: '/pages/glass/index' });
  },
});
