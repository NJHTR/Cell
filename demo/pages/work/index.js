const app = getApp();
const { navigateByKey, themeOf, buildDockItems, applySystemTheme } = require('../../utils/dock');

Page({
  data: {
    theme: 'light',
    statusBarHeight: 20,
    dockItems: [],
    segOptions: ['本周', '本月', '本季', '全部'],
    segValue: '本周',
    bars: [
      { label: 'W44', value: 6, h: 72 },
      { label: 'W45', value: 3, h: 38 },
      { label: 'W46', value: 7, h: 86 },
      { label: 'W47', value: 2, h: 26 },
      { label: '本周', value: 5, h: 60, current: true },
    ],
    records: [
      { id: 'r1', status: 'green', title: '旁站 · 梁板砼浇筑', meta: '今天 09:20 · 3号楼 4层 · 3 张照片', tone: 'green', right: '已归档' },
      { id: 'r2', status: 'coral', title: '隐患 · 临边防护缺失', meta: '11-27 · 2号楼 3层东侧', tone: 'amber', right: '整改中' },
      { id: 'r3', status: 'default', title: '巡视 · 基坑支护', meta: '今天 08:30 · 1号楼 · 5 张照片', tone: 'green', right: '已归档' },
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

  onSegChange(e) {
    this.setData({ segValue: e.detail.value });
  },

  onDockChange(e) {
    navigateByKey('work', e.detail.key);
  },

  onToggleTheme() {
    app.toggleTheme(this);
  },

  onRecordTap() {
    wx.showToast({ title: '查看记录（示例）', icon: 'none' });
  },

  onMenuTap() {
    wx.showToast({ title: '菜单（示例）', icon: 'none' });
  },
});
