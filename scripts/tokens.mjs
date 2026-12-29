/**
 * Cell UI · 设计令牌单一事实来源（Single Source of Truth）
 *
 * 由 scripts/build-tokens.mjs 读取，生成：
 *   - miniprogram_dist/tokens.wxss  （主题变量：浅色 / 深色）
 *   - miniprogram_dist/base.wxss    （图标 mask 与通用类）
 *
 * 数值全部取自 监理通 Liquid Glass 原型 v17（液态玻璃 × 磨砂玻璃）。
 * 改色 / 改圆角 / 改模糊，只改这里，然后 `npm run build:tokens`。
 */

export const PREFIX = '--cell-';

/** 浅色主题（蓝图日光） */
export const LIGHT = {
  // 文字与线条
  'ink-0': '#10151C',
  'ink-1': '#667689',
  'ink-2': '#93a1b2',
  'line': 'rgba(16, 21, 28, .08)',

  // 品牌与语义
  'brand': '#1F7AEC',
  'brand-soft': 'rgba(31, 122, 236, .12)',
  'brand-soft-line': 'rgba(31, 122, 236, .28)',
  'primary': '#1F7AEC',
  'primary-shadow': 'rgba(31, 122, 236, .22)',
  'on-primary': '#ffffff',
  'tone-blue': '#1F7AEC',
  'tone-amber': '#D98600',
  'tone-green': '#1E9E72',
  'coral': '#FF6B5E',
  'green': '#1E9E72',
  'danger': '#FF4D4F',
  'tri-blue': '#2F80ED',
  'tri-neutral': '#a9b7c8',

  // 扁平表面（v12 起除 Dock / 悬浮按钮外全部扁平无阴影）
  'flat-card': '#ffffff',
  'flat-line': 'rgba(16, 21, 28, .06)',
  'flat-sub': '#eef2f7',
  'flat-active': '#ffffff',
  'solid-bg': '#ffffff',
  'solid-line': 'rgba(16, 40, 80, .07)',

  // 液态玻璃（Liquid Glass）
  'liquid-a': 'rgba(255, 255, 255, .52)',
  'liquid-b': 'rgba(255, 255, 255, .16)',
  'liquid-c': 'rgba(255, 255, 255, .30)',
  'liquid-top': 'rgba(255, 255, 255, .98)',
  'liquid-bot': 'rgba(12, 40, 80, .08)',
  'liquid-edge': 'rgba(255, 255, 255, .55)',
  'liquid-hair': 'rgba(16, 40, 80, .05)',
  'liquid-shadow': 'rgba(20, 40, 80, .18)',

  // 磨砂玻璃（Frost）
  'frost-a': 'rgba(255, 255, 255, .58)',
  'frost-b': 'rgba(255, 255, 255, .34)',
  'frost-top': 'rgba(255, 255, 255, .85)',
  'frost-shadow': 'rgba(20, 40, 80, .12)',

  // 顶部圆形液态玻璃按钮（导航栏汉堡）
  'btn-a': 'rgba(255, 255, 255, .52)',
  'btn-b': 'rgba(255, 255, 255, .16)',
  'btn-c': 'rgba(255, 255, 255, .30)',
  'btn-top': 'rgba(255, 255, 255, .98)',
  'btn-bot': 'rgba(12, 40, 80, .08)',
  'btn-edge': 'rgba(255, 255, 255, .62)',
  'btn-hair': 'rgba(16, 40, 80, .05)',
  'btn-shadow': 'rgba(20, 40, 80, .16)',

  // 悬浮 Dock（磨砂底座 + 液态玻璃滑块）
  'dock-bg-a': 'rgba(255, 255, 255, .56)',
  'dock-bg-b': 'rgba(255, 255, 255, .30)',
  'dock-border': 'rgba(255, 255, 255, .65)',
  'dock-shadow': 'rgba(20, 40, 80, .16)',
  'dock-active': '#1F7AEC',
  'blob-a': 'rgba(255, 255, 255, .58)',
  'blob-b': 'rgba(255, 255, 255, .20)',
  'blob-c': 'rgba(255, 255, 255, .40)',
  'blob-top': 'rgba(255, 255, 255, .95)',
  'blob-bot': 'rgba(12, 40, 80, .08)',
  'blob-edge': 'rgba(255, 255, 255, .65)',
  'blob-hair': 'rgba(16, 40, 80, .05)',
  'blob-shadow': 'rgba(20, 40, 80, .10)',

  // 其它
  'badge-ring': '#ffffff',
  'bubble-shadow': 'rgba(31, 122, 236, .22)',
};

/** 深色主题（暮色工地） */
export const DARK = {
  'ink-0': '#F3F8FF',
  'ink-1': 'rgba(214, 232, 255, .68)',
  'ink-2': 'rgba(190, 212, 240, .46)',
  'line': 'rgba(165, 205, 255, .14)',

  'brand': '#8FC6FF',
  'brand-soft': 'rgba(74, 163, 255, .18)',
  'brand-soft-line': 'rgba(93, 174, 255, .35)',
  'primary': '#1F7AEC',
  'primary-shadow': 'rgba(0, 6, 18, .35)',
  'on-primary': '#ffffff',
  'tone-blue': '#5DAEFF',
  'tone-amber': '#FFB454',
  'tone-green': '#5AD3A4',
  'coral': '#FF6B5E',
  'green': '#5AD3A4',
  'danger': '#FF4D4F',
  'tri-blue': '#4EA8F5',
  'tri-neutral': '#a9b7c8',

  'flat-card': 'rgba(13, 30, 56, .80)',
  'flat-line': 'rgba(190, 215, 250, .12)',
  'flat-sub': 'rgba(255, 255, 255, .08)',
  'flat-active': 'rgba(255, 255, 255, .16)',
  'solid-bg': '#173252',
  'solid-line': 'rgba(176, 212, 255, .16)',

  'liquid-a': 'rgba(132, 176, 228, .28)',
  'liquid-b': 'rgba(48, 88, 140, .26)',
  'liquid-c': 'rgba(16, 38, 70, .34)',
  'liquid-top': 'rgba(255, 255, 255, .34)',
  'liquid-bot': 'rgba(110, 160, 220, .10)',
  'liquid-edge': 'rgba(186, 220, 255, .26)',
  'liquid-hair': 'rgba(176, 212, 255, .08)',
  'liquid-shadow': 'rgba(0, 6, 18, .42)',

  'frost-a': 'rgba(94, 136, 190, .24)',
  'frost-b': 'rgba(24, 50, 88, .32)',
  'frost-top': 'rgba(255, 255, 255, .22)',
  'frost-shadow': 'rgba(0, 6, 18, .36)',

  'btn-a': 'rgba(132, 176, 228, .28)',
  'btn-b': 'rgba(48, 88, 140, .26)',
  'btn-c': 'rgba(16, 38, 70, .34)',
  'btn-top': 'rgba(255, 255, 255, .34)',
  'btn-bot': 'rgba(110, 160, 220, .10)',
  'btn-edge': 'rgba(186, 220, 255, .26)',
  'btn-hair': 'rgba(176, 212, 255, .08)',
  'btn-shadow': 'rgba(0, 6, 18, .42)',

  'dock-bg-a': 'rgba(102, 142, 198, .30)',
  'dock-bg-b': 'rgba(16, 38, 70, .30)',
  'dock-border': 'rgba(190, 220, 255, .26)',
  'dock-shadow': 'rgba(0, 6, 18, .40)',
  'dock-active': '#A8D2FF',
  'blob-a': 'rgba(150, 190, 240, .32)',
  'blob-b': 'rgba(70, 110, 165, .20)',
  'blob-c': 'rgba(40, 76, 128, .28)',
  'blob-top': 'rgba(255, 255, 255, .40)',
  'blob-bot': 'rgba(0, 8, 20, .25)',
  'blob-edge': 'rgba(196, 226, 255, .34)',
  'blob-hair': 'rgba(10, 26, 50, .16)',
  'blob-shadow': 'rgba(0, 6, 18, .30)',

  'badge-ring': '#0e2342',
  'bubble-shadow': 'rgba(0, 6, 18, .35)',
};

/** 尺寸 / 动效 / 字体等两套主题共用的令牌 */
export const SHARED = {
  'font': '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',

  'squircle': '1.35',

  'dock-h': '58px',
  'dock-pad': '2px',
  'dock-radius': '29px',
  'dock-item-h': '54px',
  'dock-item-radius': '27px',

  'sheet-radius': '28px',
  'sheet-pad-x': '18px',

  'seg-h': '38px',
  'seg-pad': '3px',
  'seg-radius': '14px',
  'seg-item-h': '30px',
  'seg-item-radius': '11px',

  'search-h': '44px',
  'search-radius': '16px',

  'composer-h': '54px',
  'composer-radius': '27px',

  'bubble-radius': '20px',
  'bubble-tail': '7px',

  'nav-h': '44px',
  'nav-btn': '46px',

  'blur-liquid': '0px',
  'blur-frost': '26px',
  'blur-dock': '18px',
  'saturate': '160%',
  'saturate-frost': '130%',

  'ease-spring': 'cubic-bezier(.34, 1.56, .64, 1)',
  'ease-out': 'cubic-bezier(.22, .61, .36, 1)',
  'dur': '.26s',
};

/**
 * 图标：24 网格 / 圆头端点 / 单线描边。
 * 统一用 CSS mask 渲染，颜色跟随 currentColor（自动适配主题、语义色）。
 */
export const ICONS = {
  menu: { sw: 1.7, body: '<path d="M4 7h16M4 12h16M4 17h10"/>' },
  caret: { sw: 2, body: '<path d="M6 9l6 6 6-6"/>' },
  chev: { sw: 2, body: '<path d="M9 6l6 6-6 6"/>' },
  search: { sw: 1.8, body: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>' },
  cam: {
    sw: 1.7,
    body: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.2"/>',
  },
  'arrow-up': { sw: 2, body: '<path d="M12 19V5M6 11l6-6 6 6"/>' },
  shield: { sw: 1.7, body: '<path d="M12 3l8 4v6c0 4.5-3 7.5-8 9-5-1.5-8-4.5-8-9V7z"/><path d="M9 12l2 2 4-4"/>' },
  alert: { sw: 1.7, body: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5h.01"/>' },
  'check-circle': { sw: 1.7, body: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>' },
  close: { sw: 1.8, body: '<path d="M6 6l12 12M18 6L6 18"/>' },
  cal: { sw: 1.7, body: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>' },
};

/** 把图标定义转成 data-uri（WXSS url() 内可用的编码形式） */
export function iconDataUri(name) {
  const { sw, body } = ICONS[name];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ` +
    `stroke="#000" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
}
