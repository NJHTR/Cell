const { readTheme, writeTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    groups: [
      {
        title: '基础组件',
        items: [
          { name: 'Icon 图标', icon: 'star', desc: '45 个单线内置图标 + 图片图标', url: '/pages/basic/index' },
          { name: 'Button 按钮', icon: 'check-circle', desc: '4 种类型 · 3 种尺寸 · 加载态', url: '/pages/basic/index' },
          { name: 'Cell 单元格', icon: 'grid', desc: '单元格 / 单元格组 / 分割线', url: '/pages/basic/index' },
        ],
      },
      {
        title: '表单组件',
        items: [
          { name: 'Form 表单', icon: 'doc', desc: '校验规则 · 错误提示 · 统一提交', url: '/pages/form/index' },
          { name: 'Input 输入框 · Switch 开关', icon: 'edit', desc: '受控输入 / 清空 / 密码 / 开关', url: '/pages/form/index' },
          { name: 'Slider 滑块 · Checkbox · Radio', icon: 'settings', desc: '拖动滑块 / 复选 / 单选', url: '/pages/form/index' },
        ],
      },
      {
        title: '数据展示',
        items: [
          { name: 'Card 卡片', icon: 'book', desc: '标题 / 附加操作 / 三种阴影 / 玻璃材质', url: '/pages/data/index' },
          { name: 'Tag 标签 · Badge 徽标', icon: 'star', desc: '5 种语义 × 3 种效果', url: '/pages/data/index' },
          { name: 'Avatar 头像 · Progress 进度条', icon: 'image', desc: '头像 / 四种状态进度', url: '/pages/data/index' },
        ],
      },
      {
        title: '反馈组件',
        items: [
          { name: 'Dialog 弹窗 · Popup 弹出层', icon: 'chat', desc: '中心弹窗 / 五个方向弹出', url: '/pages/feedback/index' },
          { name: 'ActionSheet 动作面板', icon: 'filter', desc: '底部操作列表', url: '/pages/feedback/index' },
          { name: 'Toast 轻提示 · Loading 加载', icon: 'refresh', desc: '函数式调用 / 转圈', url: '/pages/feedback/index' },
        ],
      },
      {
        title: '导航组件',
        items: [
          { name: 'NavBar 顶部导航', icon: 'menu', desc: '自动状态栏 / 返回 / 插槽', url: '/pages/navigation/index' },
          { name: 'Tabs 标签页', icon: 'grid', desc: 'line / pill · 滑动指示器', url: '/pages/navigation/index' },
          { name: 'TabBar 底部标签栏', icon: 'home', desc: 'WebGL 液态玻璃 Dock + CSS 降级', url: '/pages/glass/index' },
        ],
      },
      {
        title: '液态玻璃（WebGL）',
        items: [
          { name: 'LiquidGlass 液态玻璃容器', icon: 'sparkle', desc: 'WebGL 真折射 + 可拖动凸透镜', url: '/pages/glass/index' },
          { name: 'TabBar WebGL 液态玻璃 Dock', icon: 'star', desc: '按下升起透镜 / 拖动跟手 / 松手回弹', url: '/pages/glass/index' },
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
    if (url === '/pages/glass/index') {
      wx.navigateTo({ url });
    } else {
      wx.navigateTo({ url });
    }
  },

  onGlassTap() {
    wx.navigateTo({ url: '/pages/glass/index' });
  },
});
