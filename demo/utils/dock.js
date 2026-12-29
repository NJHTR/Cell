const { buildDockItems } = require('./icons');

const ROUTES = {
  todo: '/pages/index/index',
  work: '/pages/work/index',
  agent: '/pages/agent/index',
  kb: '/pages/kb/index',
  me: '/pages/me/index',
};

/** Dock 切换：直接 redirectTo 对应预设页（示例项目没有用原生 tabBar） */
function navigateByKey(current, key) {
  if (!key || key === current) return;
  const url = ROUTES[key];
  if (url) wx.redirectTo({ url: url });
}

function themeOf(app) {
  return app && app.globalData && app.globalData.theme === 'dark' ? 'dark' : 'light';
}

/** 自定义导航栏下，同步状态栏文字颜色（深色主题 → 白色文字） */
function applySystemTheme(theme) {
  try {
    wx.setNavigationBarColor({
      frontColor: theme === 'dark' ? '#ffffff' : '#000000',
      backgroundColor: theme === 'dark' ? '#0B1E3E' : '#F9FCFF',
      animation: { duration: 0, timingFunc: 'linear' },
    });
  } catch (e) {
    // 忽略低版本 / 非真机环境
  }
}

module.exports = {
  ROUTES: ROUTES,
  navigateByKey: navigateByKey,
  themeOf: themeOf,
  buildDockItems: buildDockItems,
  applySystemTheme: applySystemTheme,
};
