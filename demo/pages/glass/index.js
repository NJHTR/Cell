const { readTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    statusBarHeight: 20,
    topPad: 110,
    active: 'home',
    brightness: 60,
    hint: '正在初始化 WebGL…',
    items: [
      { key: 'home', label: '首页', icon: 'home' },
      { key: 'chat', label: '消息', icon: 'chat', badge: 3 },
      { key: 'doc', label: '记录', icon: 'doc' },
      { key: 'book', label: '资料', icon: 'book' },
      { key: 'user', label: '我', icon: 'user' },
    ],
  },

  onLoad() {
    try {
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      const sb = info.statusBarHeight || 20;
      this.setData({ statusBarHeight: sb, topPad: sb + 62 });
    } catch (e) {
      // 使用默认值
    }
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar('dark');
    if (theme !== this.data.theme) this.setData({ theme });
  },

  onGlassReady() {
    this.setData({ hint: '液态玻璃已就绪 · 拖动玻璃里的凸透镜试试折射' });
  },

  onGlassError(e) {
    const msg = (e && e.detail && e.detail.message) || '';
    this.setData({ hint: 'WebGL 不可用，已降级为 CSS 玻璃' + (msg ? '：' + msg : '') });
  },

  onTabReady() {
    if (this.data.hint.indexOf('正在初始化') === 0) {
      this.setData({ hint: '按住 Dock 选中项升起透镜 · 拖动跟手 · 松手吸附' });
    }
  },

  onTabError(e) {
    const msg = (e && e.detail && e.detail.message) || '';
    this.setData({ hint: 'Dock WebGL 不可用，已降级为 CSS 磨砂版' + (msg ? '：' + msg : '') });
  },

  onTabChange(e) {
    const item = e.detail.item || {};
    this.setData({
      active: e.detail.key,
      hint: '当前标签：' + (item.label || e.detail.key) + ' · 按住 Dock 再拖一次试试',
    });
  },

  onBrightnessInput(e) {
    this.setData({ brightness: e.detail.value });
    this.setData({ hint: '按住滑块拖动：它会升起为透明玻璃透镜，折射下方的轨道与湖面' });
  },

  onBrightnessChange(e) {
    this.setData({ brightness: e.detail.value });
  },

  onBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.redirectTo({ url: '/pages/index/index' });
    }
  },
});
