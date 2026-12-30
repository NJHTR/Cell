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
    menuItems: [
      { group: true, label: '基础', extra: '5' },
      { label: '图标', value: 'icon', icon: 'star', extra: 'Icon' },
      { label: '按钮', value: 'button', icon: 'grid', extra: 'Button' },
      { group: true, label: '表单输入', extra: '15' },
      { label: '滑块', value: 'slider', icon: 'settings', extra: 'Slider' },
      { label: '消息中心', value: 'msg', icon: 'bell', desc: '3 条未读通知', badge: 3, tag: '新' },
      { label: '暂不可用', value: 'locked', icon: 'lock', desc: '即将开放', disabled: true },
    ],
    menuActive: 'button',
    menuActive2: 'msg',
    menuSmall: false,
    crumbItems: [
      { label: '首页', icon: 'home', value: 'home' },
      { label: '导航', value: 'nav' },
      { label: '面包屑', value: 'breadcrumb' },
    ],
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

  onMenuChange(e) {
    this.setData({ menuActive: e.detail.value });
  },

  onMenuChange2(e) {
    this.setData({ menuActive2: e.detail.value });
  },

  onSmallMenuChange(e) {
    this.setData({ menuSmall: e.detail.value, menuActive: e.detail.value });
  },

  onCrumbSelect(e) {
    wx.showToast({ title: '点击了：' + e.detail.item.label, icon: 'none' });
  },

  onGlassTap() {
    wx.navigateTo({ url: '/pages/glass/index' });
  },
});
