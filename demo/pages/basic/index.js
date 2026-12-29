const { readTheme, syncSystemBar } = require('../../utils/theme');

const ICON_NAMES = [
  'home', 'chat', 'doc', 'book', 'user', 'bell', 'star', 'heart', 'grid', 'search',
  'settings', 'check', 'plus', 'minus', 'mail', 'cal', 'clock', 'shield', 'alert', 'cam',
  'location', 'phone', 'image', 'download', 'upload', 'share', 'edit', 'trash', 'lock', 'more',
  'filter', 'refresh', 'eye', 'eye-off', 'info', 'check-circle', 'close', 'menu', 'back', 'chev',
  'caret', 'arrow-right', 'arrow-up', 'arrow-down', 'sparkle',
];

Page({
  data: {
    theme: 'light',
    iconNames: ICON_NAMES,
    loadingBtn: false,
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar(theme);
    if (theme !== this.data.theme) this.setData({ theme });
  },

  onBtnTap(e) {
    const name = e.currentTarget.dataset.name || '按钮';
    wx.showToast({ title: '点击了：' + name, icon: 'none' });
  },

  onLoadingTap() {
    if (this.data.loadingBtn) return;
    this.setData({ loadingBtn: true });
    setTimeout(() => {
      this.setData({ loadingBtn: false });
    }, 1600);
  },

  onCellTap() {
    wx.showToast({ title: '点击了单元格', icon: 'none' });
  },
});
