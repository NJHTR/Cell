/**
 * 生成 miniprogram_dist/tokens.wxss 与 miniprogram_dist/base.wxss。
 * 用法：npm run build:tokens
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PREFIX, LIGHT, DARK, SHARED, ICONS, iconDataUri } from './tokens.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'miniprogram_dist');
mkdirSync(OUT, { recursive: true });

const section = (title) => `\n  /* ---- ${title} ---- */\n`;

const GROUPS = [
  ['文字与线条', ['ink-0', 'ink-1', 'ink-2', 'ink-3', 'line']],
  ['品牌与语义色', ['brand', 'brand-soft', 'brand-soft-line', 'primary', 'primary-pressed', 'primary-shadow', 'on-primary', 'tone-blue', 'tone-amber', 'tone-green', 'tone-blue-soft', 'tone-amber-soft', 'tone-green-soft', 'coral', 'coral-soft', 'green', 'danger', 'danger-soft', 'tri-blue', 'tri-neutral']],
  ['表面与交互', ['bg-page', 'flat-card', 'flat-line', 'flat-sub', 'flat-active', 'solid-bg', 'solid-line', 'input-bg', 'input-border', 'switch-off', 'switch-on', 'seg-well', 'seg-lens-bg', 'seg-lens-border', 'seg-lens-shadow', 'seg-lens-shadow-held', 'slider-track', 'slider-rail-line', 'slider-fill-a', 'slider-fill-b', 'slider-thumb-a', 'slider-thumb-b', 'slider-lens-a', 'slider-lens-b', 'btn-glass-a', 'btn-glass-b', 'btn-fill-a', 'btn-fill-b', 'btn-danger-a', 'btn-danger-b', 'mask', 'toast-bg', 'toast-fg', 'nav-bg', 'thumb', 'thumb-shadow', 'shadow-card', 'shadow-float']],
  ['玻璃材质（CSS）', ['glass-a', 'glass-b', 'glass-border', 'glass-highlight', 'glass-rim-bot', 'glass-shadow', 'glass-clear-a', 'glass-clear-b', 'glass-control-a', 'glass-control-b']],
  ['液态玻璃（CSS 近似）', ['liquid-a', 'liquid-b', 'liquid-c', 'liquid-top', 'liquid-bot', 'liquid-edge', 'liquid-hair', 'liquid-shadow']],
  ['磨砂玻璃（CSS 近似）', ['frost-a', 'frost-b', 'frost-top', 'frost-shadow']],
  ['其它', ['badge-ring', 'bubble-shadow']],
];

const SECTIONS = {
  '圆角与尺寸': ['radius-sm', 'radius-md', 'radius-lg', 'radius-xl', 'radius-pill', 'squircle', 'card-radius', 'sheet-radius', 'sheet-pad-x', 'nav-h', 'btn-h', 'btn-h-sm', 'btn-h-lg', 'input-h', 'switch-w', 'switch-h', 'switch-w-sm', 'switch-h-sm', 'slider-h', 'slider-thumb', 'dialog-radius', 'popup-radius', 'tabbar-h'],
  '模糊': ['blur-liquid', 'blur-frost', 'blur-nav', 'saturate', 'saturate-frost'],
  '动效': ['ease-spring', 'ease-out', 'dur'],
  '字体': ['font'],
};

function themedVars(theme, withShared) {
  let out = '';
  for (const [title, keys] of GROUPS) {
    const used = keys.filter((k) => k in theme);
    if (!used.length) continue;
    out += section(title) + used.map((k) => `  ${PREFIX}${k}: ${theme[k]};`).join('\n') + '\n';
  }
  if (withShared) {
    for (const [title, keys] of Object.entries(SECTIONS)) {
      out += section(title) + keys.map((k) => `  ${PREFIX}${k}: ${SHARED[k]};`).join('\n') + '\n';
    }
  }
  return out;
}

const tokensWxss = `/* ============================================================
 * Cell UI · tokens.wxss
 * 由 scripts/build-tokens.mjs 自动生成，请勿手改；改 scripts/tokens.mjs 后重跑 npm run build
 *
 * 用法：在小程序 app.wxss 中引入
 *   @import "./components/cell/tokens.wxss";
 * 主题切换：在页面根节点加 class="cell-theme-dark"（或 cell-theme-light）即可整体切换。
 * ============================================================ */
page,
.cell-theme-light {${themedVars(LIGHT, true)}
}

.cell-theme-dark {${section('深色主题 · 中性')}
${themedVars(DARK, false)}
}
`;

writeFileSync(resolve(OUT, 'tokens.wxss'), tokensWxss, 'utf8');

const iconRules = Object.keys(ICONS)
  .map((name) => {
    const uri = iconDataUri(name);
    return `.cell-ic--${name} {\n  -webkit-mask-image: ${uri};\n  mask-image: ${uri};\n}`;
  })
  .join('\n');

const baseWxss = `/* ============================================================
 * Cell UI · base.wxss
 * 由 scripts/build-tokens.mjs 自动生成，请勿手改。
 * 图标统一使用 CSS mask 渲染：背景色 = currentColor，自动跟随主题与语义色。
 * 各组件 wxss 顶部以 @import "../base.wxss"; 引入。
 * ============================================================ */
.cell-ic {
  display: inline-block;
  flex: none;
  width: 20px;
  height: 20px;
  background-color: currentColor;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
  -webkit-mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  mask-size: contain;
}

${iconRules}

/* 按压态：整块轻微变淡 */
.cell-pressed {
  opacity: .76;
}

/* 通用旋转动画（按钮 loading / 加载中 / Toast loading） */
@keyframes cell-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes cell-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes cell-pop-in {
  from { opacity: 0; transform: scale(.92); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes cell-slide-up {
  from { opacity: 0; transform: translate3d(0, 24px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes cell-slide-down {
  from { opacity: 0; transform: translate3d(0, -24px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes cell-pop-center {
  from { opacity: 0; transform: translate(-50%, -50%) scale(.92); }
  to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}

@keyframes cell-slide-in-left {
  from { opacity: 0; transform: translate3d(-24px, 0, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

@keyframes cell-slide-in-right {
  from { opacity: 0; transform: translate3d(24px, 0, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

/* 减少动效：尊重系统偏好，关闭过渡与动画（吸收自 Apple HIG / liquid-glass-react） */
@media (prefers-reduced-motion: reduce) {
  .cell-btn, .cell-btn *, .cell-switch, .cell-switch *, .cell-slider, .cell-slider *,
  .cell-tabs, .cell-tabs *, .cell-tab-bar, .cell-tab-bar *, .cell-tag, .cell-tag *,
  .cell-cell, .cell-cell *, .cell-popup__mask, .cell-popup__panel, .cell-dialog__mask,
  .cell-dialog__panel, .cell-action-sheet__mask, .cell-action-sheet__panel,
  .cell-drawer__mask, .cell-drawer__panel, .cell-select__mask, .cell-select__panel,
  .cell-toast__box, .cell-code__cursor, .cell-segmented, .cell-segmented *,
  .cell-loading__spinner, .cell-progress__inner {
    animation: none !important;
    transition: none !important;
  }
}
`;

writeFileSync(resolve(OUT, 'base.wxss'), baseWxss, 'utf8');

console.log('✓ miniprogram_dist/tokens.wxss');
console.log('✓ miniprogram_dist/base.wxss');
console.log(`  浅色 ${Object.keys(LIGHT).length} 项 / 深色 ${Object.keys(DARK).length} 项 / 共用 ${Object.keys(SHARED).length} 项 / 图标 ${Object.keys(ICONS).length} 个`);
