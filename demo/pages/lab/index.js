const app = getApp();
const { navigateByKey, themeOf, buildDockItems, applySystemTheme } = require('../../utils/dock');

let seq = 0;

Page({
  data: {
    theme: 'light',
    statusBarHeight: 20,
    dockItems: [],
    fallback: false,
    segOptions: ['本周', '本月', '本季', '全部'],
    segValue: '本周',
    metrics: [
      { label: '待验收', value: 2, tone: 'blue' },
      { label: '待整改', value: 1, tone: 'amber' },
      { label: '已完成', value: 4, tone: 'green' },
    ],
    searchValue: '',
    input: '',
    bubbles: [
      { id: 'b1', role: 'ai', text: '你好，我是 c-bubble，默认 AI 样式是扁平卡片细线。' },
      { id: 'b2', role: 'user', text: '收到，用户气泡是品牌蓝实心 + 右下小尖角。' },
    ],
    cells: [
      { id: 'c1', title: '默认三角 · 蓝', meta: '需要推进 / 待验收', status: 'default', tone: 'blue', right: '待验收', chevron: true },
      { id: 'c2', title: '朝下 · 等待中', meta: '灰蓝朝下表示等对方回复', status: 'down', tone: 'gray', right: '待办', chevron: false },
      { id: 'c3', title: '紧急 · 珊瑚', meta: '临近截止，需要立即处理', status: 'coral', tone: 'amber', right: '25 分钟后', chevron: true },
      { id: 'c4', title: '完成 · 绿', meta: '已归档 / 已处理', status: 'green', tone: 'green', right: '已归档', chevron: false },
      { id: 'c5', title: '无三角 · 纯列表', meta: 'status="none"', status: 'none', tone: 'none', right: '普通行', chevron: false },
      { id: 'c6', title: '完成态 · 划线', meta: 'done + clickable', status: 'green', tone: 'green', right: '已完成', chevron: false, done: true },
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
    navigateByKey('me', e.detail.key);
  },

  onToggleTheme() {
    app.toggleTheme(this);
  },

  onMenuTap() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.redirectTo({ url: '/pages/me/index' });
    }
  },

  onFallbackChange(e) {
    this.setData({ fallback: e.detail.value });
  },

  onSegChange(e) {
    this.setData({ segValue: e.detail.value });
  },

  onArrowTap() {
    wx.showToast({ title: '查看全部（示例）', icon: 'none' });
  },

  onSearchInput(e) {
    this.setData({ searchValue: e.detail.value });
  },

  onSearch(e) {
    wx.showToast({ title: '搜索：' + (e.detail.value || '（空）'), icon: 'none' });
  },

  onComposerInput(e) {
    this.setData({ input: e.detail.value });
  },

  onComposerSend(e) {
    const text = e.detail.value;
    const bubbles = this.data.bubbles.concat([{ id: 'u' + ++seq, role: 'user', text: text }]);
    this.setData({ bubbles: bubbles, input: '' });
    setTimeout(() => {
      const next = this.data.bubbles.concat([{ id: 'a' + ++seq, role: 'ai', text: '收到：「' + text + '」。这是示例回复。' }]);
      this.setData({ bubbles: next });
    }, 360);
  },

  onComposerCam() {
    wx.showToast({ title: '相机（示例）', icon: 'none' });
  },
});
