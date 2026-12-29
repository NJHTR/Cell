/** 示例小程序的主题持久化与状态栏同步 */
const KEY = 'cell_demo_theme';

function readTheme() {
  try {
    const t = wx.getStorageSync(KEY);
    return t === 'dark' ? 'dark' : 'light';
  } catch (e) {
    return 'light';
  }
}

function writeTheme(theme) {
  try {
    wx.setStorageSync(KEY, theme === 'dark' ? 'dark' : 'light');
  } catch (e) {
    // 忽略存储异常
  }
}

function syncSystemBar(theme) {
  try {
    wx.setNavigationBarColor({
      frontColor: theme === 'dark' ? '#ffffff' : '#000000',
      backgroundColor: theme === 'dark' ? '#0B1E3E' : '#EEF5FE',
      animation: { duration: 0, timingFunc: 'linear' },
    });
  } catch (e) {
    // 非真机 / 低版本忽略
  }
}

module.exports = {
  readTheme: readTheme,
  writeTheme: writeTheme,
  syncSystemBar: syncSystemBar,
};
