const THEME_KEY = 'cell_demo_theme';

App({
  globalData: {
    statusBarHeight: 20,
    theme: 'light',
  },

  onLaunch() {
    try {
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      this.globalData.statusBarHeight = info.statusBarHeight || 20;
    } catch (e) {
      this.globalData.statusBarHeight = 20;
    }
    try {
      const saved = wx.getStorageSync(THEME_KEY);
      if (saved === 'dark' || saved === 'light') this.globalData.theme = saved;
    } catch (e) {
      // 忽略存储异常
    }
  },

  /** 切换浅色 / 深色主题，并通知当前页面刷新 */
  toggleTheme(page) {
    const theme = this.globalData.theme === 'dark' ? 'light' : 'dark';
    this.globalData.theme = theme;
    try {
      wx.setStorageSync(THEME_KEY, theme);
    } catch (e) {
      // 忽略存储异常
    }
    if (page && typeof page.applyTheme === 'function') page.applyTheme(theme);
  },
});
