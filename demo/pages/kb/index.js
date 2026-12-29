const app = getApp();
const { navigateByKey, themeOf, buildDockItems, applySystemTheme } = require('../../utils/dock');

Page({
  data: {
    theme: 'light',
    statusBarHeight: 20,
    dockItems: [],
    docs: [
      { id: 'd1', status: 'default', title: '监理规划', meta: '常用 · 已签认 · 2026-09', tone: 'gray' },
      { id: 'd2', status: 'default', title: '监理实施细则', meta: '12 份 · 高大模板等', tone: 'gray' },
      { id: 'd3', status: 'down', title: '施工图纸', meta: '48 份 · 结构 / 建筑', tone: 'gray' },
    ],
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
    navigateByKey('kb', e.detail.key);
  },

  onToggleTheme() {
    app.toggleTheme(this);
  },

  onSearchTap() {
    wx.showToast({ title: '进入搜索页（示例）', icon: 'none' });
  },

  onCellTap() {
    wx.showToast({ title: '打开文档（示例）', icon: 'none' });
  },

  onMenuTap() {
    wx.showToast({ title: '菜单（示例）', icon: 'none' });
  },
});
