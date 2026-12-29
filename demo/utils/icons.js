/**
 * 示例用 Dock 图标：把单线 SVG 转成 data-uri，按主题 / 选中态换描边颜色。
 * 真实项目里可以换成设计师给的 PNG / SVG 资源或 iconfont。
 */
function toUri(body, color, sw) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + color +
    '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27');
}

const DOCK_ICONS = [
  {
    key: 'todo',
    label: '待办',
    sw: 1.8,
    body: '<path d="M5 4h14a1 1 0 0 1 1 1v14l-4-3H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 9h8M8 13h5"/>',
  },
  {
    key: 'work',
    label: '记录',
    sw: 1.7,
    body: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M14 3v5h5"/>',
  },
  {
    key: 'agent',
    label: '工作台',
    sw: 1.7,
    body: '<path d="M12 3l2.2 5.6L20 10l-5.8 1.4L12 17l-2.2-5.6L4 10l5.8-1.4z"/><path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
  },
  {
    key: 'kb',
    label: '资料',
    sw: 1.7,
    body: '<path d="M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 1-2-2z"/><path d="M13 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5z"/>',
  },
  {
    key: 'me',
    label: '我',
    sw: 1.7,
    body: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  },
];

function buildDockItems(theme, badges) {
  const dark = theme === 'dark';
  const idle = dark ? '#9FB6D4' : '#667689';
  const active = dark ? '#A8D2FF' : '#1F7AEC';
  const b = badges || {};
  return DOCK_ICONS.map(function (it) {
    return {
      key: it.key,
      label: it.label,
      icon: toUri(it.body, idle, it.sw),
      iconActive: toUri(it.body, active, it.sw),
      badge: b[it.key] || 0,
    };
  });
}

module.exports = {
  buildDockItems: buildDockItems,
  toUri: toUri,
};
