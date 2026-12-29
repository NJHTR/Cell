const app = getApp();
const { navigateByKey, themeOf, buildDockItems, applySystemTheme } = require('../../utils/dock');

Page({
  data: {
    theme: 'light',
    statusBarHeight: 20,
    dockItems: [],
  },

  onLoad() {
    this.setData({ statusBarHeight: app.globalData.statusBarHeight });
  },

  onShow() {
    this.applyTheme(themeOf(app));
  },

  applyTheme(theme) {
    applySystemTheme(theme);
    this.setData({ theme, dockItems: buildDockItems(theme, { todo: 3 }) });
  },

  onDockChange(e) {
    navigateByKey('me', e.detail.key);
  },

  onToggleTheme() {
    app.toggleTheme(this);
  },

  onSettingTap() {
    wx.showToast({ title: '设置（示例）', icon: 'none' });
  },

  onLabTap() {
    wx.navigateTo({ url: '/pages/lab/index' });
  },

  onMenuTap() {
    wx.showToast({ title: '菜单（示例）', icon: 'none' });
  },
});
