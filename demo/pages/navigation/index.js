const { readTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    lineTabs: ['全部', '待办', '已完成', '已逾期'],
    lineValue: '全部',
    longTabs: ['本周', '本月', '本季', '本年', '近 7 天', '近 30 天', '全部记录', '已归档'],
    longValue: '本周',
    pillTabs: [
      { label: '待处理', value: 'todo', badge: 3 },
      { label: '已归档', value: 'done' },
      { label: '抄送我的', value: 'cc', badge: 12 },
    ],
    pillValue: 'todo',
    tabItems: [
      { key: 'home', label: '首页', icon: 'home' },
      { key: 'chat', label: '消息', icon: 'chat', badge: 3 },
      { key: 'doc', label: '记录', icon: 'doc' },
      { key: 'book', label: '资料', icon: 'book' },
      { key: 'user', label: '我', icon: 'user' },
    ],
    tabValue: 'home',
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar(theme);
    if (theme !== this.data.theme) this.setData({ theme });
  },

  onLineTabChange(e) {
    this.setData({ lineValue: e.detail.value });
  },

  onLongTabChange(e) {
    this.setData({ longValue: e.detail.value });
  },

  onPillTabChange(e) {
    this.setData({ pillValue: e.detail.value });
  },

  onTabBarChange(e) {
    this.setData({ tabValue: e.detail.key });
  },

  onMenuTap() {
    wx.showToast({ title: '点击了菜单按钮', icon: 'none' });
  },

  onInlineBack() {
    wx.showToast({ title: '点击了返回按钮', icon: 'none' });
  },

  onGlassTap() {
    wx.navigateTo({ url: '/pages/glass/index' });
  },
});
