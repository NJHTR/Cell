const app = getApp();
const { navigateByKey, themeOf, buildDockItems, applySystemTheme } = require('../../utils/dock');

let msgSeq = 0;

Page({
  data: {
    theme: 'light',
    statusBarHeight: 20,
    dockItems: [],
    input: '',
    started: false,
    messages: [],
    suggestions: ['记录旁站', '巡视检查', '拍张照片'],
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
    navigateByKey('agent', e.detail.key);
  },

  onToggleTheme() {
    app.toggleTheme(this);
  },

  onComposerInput(e) {
    this.setData({ input: e.detail.value });
  },

  onComposerSend(e) {
    this._send(e.detail.value);
  },

  onSuggestTap(e) {
    this._send(e.currentTarget.dataset.text);
  },

  onCamera() {
    wx.showToast({ title: '打开相机（示例）', icon: 'none' });
  },

  onNextTap() {
    wx.showToast({ title: '进入旁站记录（示例）', icon: 'none' });
  },

  onMenuTap() {
    wx.showToast({ title: '菜单（示例）', icon: 'none' });
  },

  onTitleTap() {
    wx.showToast({ title: '切换项目（示例）', icon: 'none' });
  },

  _send(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    this._push('user', text);
    this.setData({ input: '' });
    const reply =
      text.indexOf('旁站') >= 0
        ? '好的，已为你新建「3号楼 5层梁板砼浇筑旁站」记录草稿，可以补充开始时间和现场照片。'
        : text.indexOf('巡视') >= 0
          ? '收到，巡视记录已准备：请选择部位，或直接拍摄现场照片，我会自动整理成巡视记录。'
          : text.indexOf('照片') >= 0 || text.indexOf('拍照') >= 0
            ? '可以直接点左下角相机拍照，拍完我会识别水印与施工部位，并帮你归档。'
            : '收到：「' + text + '」。我会按现场记录格式帮你整理，还需要部位、时间或照片吗？';
    setTimeout(() => {
      this._push('ai', reply);
    }, 520);
  },

  _push(role, text) {
    const messages = this.data.messages.concat({ id: 'm' + ++msgSeq, role: role, text: text });
    this.setData({ started: true, messages: messages }, () => {
      wx.pageScrollTo({ scrollTop: 99999, duration: 180 });
    });
  },
});
