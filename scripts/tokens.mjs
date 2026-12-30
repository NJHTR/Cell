/**
 * Cell UI · 设计令牌单一事实来源（Single Source of Truth）
 *
 * 由 scripts/build-tokens.mjs 读取，生成：
 *   - miniprogram_dist/tokens.wxss  （主题变量：浅色 / 深色）
 *   - miniprogram_dist/base.wxss    （图标 mask、动画关键帧与通用类）
 *
 * 改色 / 改圆角 / 改图标，只改这里，然后 `npm run build`。
 */

export const PREFIX = '--cell-';

/** 浅色主题（蓝图日光） */
export const LIGHT = {
  // 文字与线条
  'ink-0': '#10151C',
  'ink-1': '#667689',
  'ink-2': '#93a1b2',
  'ink-3': '#b4bfcd',
  'line': 'rgba(16, 21, 28, .08)',

  // 品牌与语义
  'brand': '#1F7AEC',
  'brand-soft': 'rgba(31, 122, 236, .12)',
  'brand-soft-line': 'rgba(31, 122, 236, .28)',
  'primary': '#1F7AEC',
  'primary-pressed': '#1866C9',
  'primary-shadow': 'rgba(31, 122, 236, .22)',
  'on-primary': '#ffffff',
  'tone-blue': '#1F7AEC',
  'tone-amber': '#D98600',
  'tone-green': '#1E9E72',
  'tone-blue-soft': 'rgba(31, 122, 236, .12)',
  'tone-amber-soft': 'rgba(217, 134, 0, .14)',
  'tone-green-soft': 'rgba(30, 158, 114, .14)',
  'coral': '#FF6B5E',
  'coral-soft': 'rgba(255, 107, 94, .14)',
  'green': '#1E9E72',
  'danger': '#FF4D4F',
  'danger-soft': 'rgba(255, 77, 79, .12)',
  'tri-blue': '#2F80ED',
  'tri-neutral': '#a9b7c8',

  // 表面
  'bg-page': '#EEF5FE',
  'flat-card': '#ffffff',
  'flat-line': 'rgba(16, 21, 28, .06)',
  'flat-sub': '#eef2f7',
  'flat-active': '#ffffff',
  'solid-bg': '#ffffff',
  'solid-line': 'rgba(16, 40, 80, .07)',
  'input-bg': 'rgba(255, 255, 255, .58)',
  'input-border': 'rgba(255, 255, 255, .72)',
  'switch-off': 'rgba(120, 120, 128, .20)',
  'switch-on': '#34C759',
  'slider-track': 'rgba(255, 255, 255, .52)',
  'slider-rail-line': 'rgba(255, 255, 255, .82)',
  'slider-fill-a': '#4BA3FF',
  'slider-fill-b': '#1477EF',
  'slider-thumb-a': '#ffffff',
  'slider-thumb-b': '#E9F0FA',
  'slider-lens-a': 'rgba(255, 255, 255, .72)',
  'slider-lens-b': 'rgba(255, 255, 255, .38)',
  'btn-glass-a': 'rgba(255, 255, 255, .72)',
  'btn-glass-b': 'rgba(255, 255, 255, .44)',
  'btn-fill-a': '#4BA3FF',
  'btn-fill-b': '#0F7BEF',
  'btn-danger-a': '#FF6B62',
  'btn-danger-b': '#EF3B36',
  'glass-a': 'rgba(255, 255, 255, .62)',
  'glass-b': 'rgba(255, 255, 255, .36)',
  'glass-border': 'rgba(255, 255, 255, .74)',
  'glass-highlight': 'rgba(255, 255, 255, .95)',
  'glass-rim-bot': 'rgba(16, 40, 80, .10)',
  'glass-shadow': '0 12px 32px rgba(31, 56, 102, .14), 0 2px 6px rgba(31, 56, 102, .06)',
  'glass-clear-a': 'rgba(255, 255, 255, .26)',
  'glass-clear-b': 'rgba(255, 255, 255, .08)',
  'glass-control-a': 'rgba(255, 255, 255, .74)',
  'glass-control-b': 'rgba(255, 255, 255, .50)',
  'mask': 'rgba(10, 16, 28, .32)',
  'toast-bg': 'rgba(28, 34, 46, .62)',
  'toast-fg': '#ffffff',
  'nav-bg': 'rgba(247, 250, 255, .64)',
  'thumb': '#ffffff',
  'thumb-shadow': 'rgba(16, 40, 80, .22)',
  'shadow-card': '0 8px 24px rgba(20, 40, 80, .08)',
  'shadow-float': '0 24px 64px rgba(15, 30, 60, .28), 0 4px 16px rgba(15, 30, 60, .12)',

  // 液态玻璃（CSS 近似材质，用于卡片 / 按钮等非 WebGL 元素）
  'liquid-a': 'rgba(255, 255, 255, .52)',
  'liquid-b': 'rgba(255, 255, 255, .16)',
  'liquid-c': 'rgba(255, 255, 255, .30)',
  'liquid-top': 'rgba(255, 255, 255, .98)',
  'liquid-bot': 'rgba(12, 40, 80, .08)',
  'liquid-edge': 'rgba(255, 255, 255, .55)',
  'liquid-hair': 'rgba(16, 40, 80, .05)',
  'liquid-shadow': 'rgba(20, 40, 80, .18)',

  // 磨砂玻璃
  'frost-a': 'rgba(255, 255, 255, .58)',
  'frost-b': 'rgba(255, 255, 255, .34)',
  'frost-top': 'rgba(255, 255, 255, .85)',
  'frost-shadow': 'rgba(20, 40, 80, .12)',

  // 其它
  'badge-ring': '#ffffff',
  'bubble-shadow': 'rgba(31, 122, 236, .22)',
};

/** 深色主题（暮色工地） */
export const DARK = {
  'ink-0': '#F3F8FF',
  'ink-1': 'rgba(214, 232, 255, .68)',
  'ink-2': 'rgba(190, 212, 240, .46)',
  'ink-3': 'rgba(190, 212, 240, .32)',
  'line': 'rgba(165, 205, 255, .14)',

  'brand': '#8FC6FF',
  'brand-soft': 'rgba(74, 163, 255, .18)',
  'brand-soft-line': 'rgba(93, 174, 255, .35)',
  'primary': '#2B86F0',
  'primary-pressed': '#1F7AEC',
  'primary-shadow': 'rgba(0, 6, 18, .35)',
  'on-primary': '#ffffff',
  'tone-blue': '#5DAEFF',
  'tone-amber': '#FFB454',
  'tone-green': '#5AD3A4',
  'tone-blue-soft': 'rgba(93, 174, 255, .18)',
  'tone-amber-soft': 'rgba(255, 180, 84, .18)',
  'tone-green-soft': 'rgba(90, 211, 164, .18)',
  'coral': '#FF6B5E',
  'coral-soft': 'rgba(255, 107, 94, .20)',
  'green': '#5AD3A4',
  'danger': '#FF5C5E',
  'danger-soft': 'rgba(255, 77, 79, .20)',
  'tri-blue': '#4EA8F5',
  'tri-neutral': '#a9b7c8',

  'bg-page': '#0B1E3E',
  'flat-card': 'rgba(13, 30, 56, .80)',
  'flat-line': 'rgba(190, 215, 250, .12)',
  'flat-sub': 'rgba(255, 255, 255, .08)',
  'flat-active': 'rgba(255, 255, 255, .16)',
  'solid-bg': '#173252',
  'solid-line': 'rgba(176, 212, 255, .16)',
  'input-bg': 'rgba(255, 255, 255, .10)',
  'input-border': 'rgba(255, 255, 255, .16)',
  'switch-off': 'rgba(255, 255, 255, .20)',
  'switch-on': '#30D158',
  'slider-track': 'rgba(255, 255, 255, .18)',
  'slider-rail-line': 'rgba(255, 255, 255, .30)',
  'slider-fill-a': '#5BB4FF',
  'slider-fill-b': '#2B86F0',
  'slider-thumb-a': '#F7FAFF',
  'slider-thumb-b': '#D9E6F8',
  'slider-lens-a': 'rgba(180, 215, 255, .42)',
  'slider-lens-b': 'rgba(90, 140, 210, .26)',
  'btn-glass-a': 'rgba(74, 110, 166, .58)',
  'btn-glass-b': 'rgba(34, 62, 106, .46)',
  'btn-fill-a': '#3B9BFF',
  'btn-fill-b': '#1F7AEC',
  'btn-danger-a': '#FF6B62',
  'btn-danger-b': '#E2352F',
  'glass-a': 'rgba(56, 86, 136, .52)',
  'glass-b': 'rgba(20, 40, 76, .38)',
  'glass-border': 'rgba(190, 220, 255, .26)',
  'glass-highlight': 'rgba(255, 255, 255, .32)',
  'glass-rim-bot': 'rgba(0, 6, 18, .30)',
  'glass-shadow': '0 14px 36px rgba(0, 4, 14, .48), 0 2px 8px rgba(0, 4, 14, .3)',
  'glass-clear-a': 'rgba(70, 110, 170, .28)',
  'glass-clear-b': 'rgba(24, 48, 88, .14)',
  'glass-control-a': 'rgba(62, 96, 150, .62)',
  'glass-control-b': 'rgba(28, 52, 92, .50)',
  'mask': 'rgba(0, 0, 0, .52)',
  'toast-bg': 'rgba(238, 245, 255, .72)',
  'toast-fg': '#10151C',
  'nav-bg': 'rgba(10, 24, 48, .62)',
  'thumb': '#F3F8FF',
  'thumb-shadow': 'rgba(0, 6, 18, .45)',
  'shadow-card': '0 10px 28px rgba(0, 6, 18, .35)',
  'shadow-float': '0 26px 70px rgba(0, 4, 14, .60), 0 4px 18px rgba(0, 4, 14, .35)',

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

  'badge-ring': '#0e2342',
  'bubble-shadow': 'rgba(0, 6, 18, .35)',
};

/** 尺寸 / 动效 / 字体等两套主题共用的令牌 */
export const SHARED = {
  'font': '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", sans-serif',

  'radius-sm': '8px',
  'radius-md': '12px',
  'radius-lg': '16px',
  'radius-xl': '24px',
  'radius-pill': '999px',
  'squircle': '1.35',

  'card-radius': '24px',
  'sheet-radius': '24px',
  'sheet-pad-x': '16px',

  'nav-h': '44px',
  'btn-h': '44px',
  'btn-h-sm': '36px',
  'btn-h-lg': '52px',
  'input-h': '46px',
  'switch-w': '56px',
  'switch-h': '32px',
  'switch-w-sm': '44px',
  'switch-h-sm': '26px',
  'slider-h': '44px',
  'slider-thumb': '28px',
  'dialog-radius': '28px',
  'popup-radius': '28px',
  'tabbar-h': '116rpx',

  'blur-liquid': '0px',
  'blur-frost': '26px',
  'blur-nav': '20px',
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
  back: { sw: 2, body: '<path d="M15 6l-6 6 6 6"/>' },
  chev: { sw: 2, body: '<path d="M9 6l6 6-6 6"/>' },
  caret: { sw: 2, body: '<path d="M6 9l6 6 6-6"/>' },
  'arrow-right': { sw: 2, body: '<path d="M5 12h14M13 6l6 6-6 6"/>' },
  'arrow-up': { sw: 2, body: '<path d="M12 19V5M6 11l6-6 6 6"/>' },
  'arrow-down': { sw: 2, body: '<path d="M12 5v14M6 13l6 6 6-6"/>' },
  search: { sw: 1.8, body: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>' },
  close: { sw: 1.8, body: '<path d="M6 6l12 12M18 6L6 18"/>' },
  plus: { sw: 1.8, body: '<path d="M12 5v14M5 12h14"/>' },
  minus: { sw: 1.8, body: '<path d="M5 12h14"/>' },
  check: { sw: 2.2, body: '<path d="M5 12.5l4.5 4.5L19 6.5"/>' },
  'check-circle': { sw: 1.7, body: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>' },
  shield: { sw: 1.7, body: '<path d="M12 3l8 4v6c0 4.5-3 7.5-8 9-5-1.5-8-4.5-8-9V7z"/><path d="M9 12l2 2 4-4"/>' },
  alert: { sw: 1.7, body: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5h.01"/>' },
  info: { sw: 1.7, body: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>' },
  star: { sw: 1.7, body: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17.1 6.4 20l1.2-6.2L3 9.5l6.3-.8z"/>' },
  heart: { sw: 1.7, body: '<path d="M12 20s-7-4.4-7-9.5A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.5C19 15.6 12 20 12 20z"/>' },
  home: { sw: 1.7, body: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>' },
  user: { sw: 1.7, body: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>' },
  bell: { sw: 1.7, body: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>' },
  settings: { sw: 1.7, body: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>' },
  edit: { sw: 1.7, body: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>' },
  trash: { sw: 1.7, body: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>' },
  lock: { sw: 1.7, body: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>' },
  more: { sw: 2.6, body: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>' },
  grid: { sw: 1.7, body: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>' },
  doc: { sw: 1.7, body: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M14 3v5h5"/>' },
  chat: { sw: 1.8, body: '<path d="M5 4h14a1 1 0 0 1 1 1v14l-4-3H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 9h8M8 13h5"/>' },
  book: { sw: 1.7, body: '<path d="M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 1-2-2z"/><path d="M13 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5z"/>' },
  sparkle: { sw: 1.7, body: '<path d="M12 3l2.2 5.6L20 10l-5.8 1.4L12 17l-2.2-5.6L4 10l5.8-1.4z"/>' },
  refresh: { sw: 1.8, body: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>' },
  eye: { sw: 1.7, body: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' },
  'eye-off': { sw: 1.7, body: '<path d="M4 4l16 16"/><path d="M9.9 5.6A9.6 9.6 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a17 17 0 0 1-3.2 4M6.4 7.6A16.4 16.4 0 0 0 2 12s3.5 6.5 10 6.5c1.6 0 3-.3 4.3-.8"/>' },
  clock: { sw: 1.7, body: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>' },
  cal: { sw: 1.7, body: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>' },
  cam: {
    sw: 1.7,
    body: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.2"/>',
  },
  location: { sw: 1.7, body: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>' },
  phone: { sw: 1.7, body: '<path d="M6 3h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>' },
  mail: { sw: 1.7, body: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>' },
  image: { sw: 1.7, body: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 16l-5-5-9 9"/>' },
  download: { sw: 1.8, body: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>' },
  upload: { sw: 1.8, body: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>' },
  share: { sw: 1.7, body: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"/>' },
  filter: { sw: 1.7, body: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>' },
};

/** 把图标定义转成 data-uri（WXSS url() 内可用的编码形式） */
export function iconDataUri(name) {
  const { sw, body } = ICONS[name];
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ` +
    `stroke="#000" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
}
