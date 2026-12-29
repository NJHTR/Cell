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

function vars(map) {
  return Object.entries(map)
    .map(([k, v]) => `  ${PREFIX}${k}: ${v};`)
    .join('\n');
}

function section(title) {
  return `\n  /* ---- ${title} ---- */\n`;
}

/** 按语义分组输出浅色 / 深色变量，便于阅读与覆盖 */
function themedVars(theme, shared) {
  const src = Object.assign({}, SHARED, theme, shared || {});
  const g = (keys) =>
    keys
      .map((k) => `  ${PREFIX}${k}: ${src[k]};`)
      .join('\n');

  const groups = [
    ['文字与线条', ['ink-0', 'ink-1', 'ink-2', 'line']],
    ['品牌与语义色', ['brand', 'brand-soft', 'brand-soft-line', 'primary', 'primary-shadow', 'on-primary', 'tone-blue', 'tone-amber', 'tone-green', 'coral', 'green', 'danger', 'tri-blue', 'tri-neutral']],
    ['扁平表面', ['flat-card', 'flat-line', 'flat-sub', 'flat-active', 'solid-bg', 'solid-line']],
    ['液态玻璃', ['liquid-a', 'liquid-b', 'liquid-c', 'liquid-top', 'liquid-bot', 'liquid-edge', 'liquid-hair', 'liquid-shadow']],
    ['磨砂玻璃', ['frost-a', 'frost-b', 'frost-top', 'frost-shadow']],
    ['圆形玻璃按钮', ['btn-a', 'btn-b', 'btn-c', 'btn-top', 'btn-bot', 'btn-edge', 'btn-hair', 'btn-shadow']],
    ['悬浮 Dock 与滑块', ['dock-bg-a', 'dock-bg-b', 'dock-border', 'dock-shadow', 'dock-active', 'blob-a', 'blob-b', 'blob-c', 'blob-top', 'blob-bot', 'blob-edge', 'blob-hair', 'blob-shadow']],
    ['其它', ['badge-ring', 'bubble-shadow']],
  ];

  let out = '';
  for (const [title, keys] of groups) {
    const used = keys.filter((k) => k in theme);
    if (!used.length) continue;
    out += section(title) + g(used) + '\n';
  }
  if (shared) out += section('尺寸') + g(shared.dims) + '\n' + section('模糊') + g(shared.blur) + '\n' + section('动效') + g(shared.motion) + '\n' + section('字体') + g(['font']) + '\n';
  return out;
}

const dims = ['squircle', 'dock-h', 'dock-pad', 'dock-radius', 'dock-item-h', 'dock-item-radius', 'sheet-radius', 'sheet-pad-x', 'seg-h', 'seg-pad', 'seg-radius', 'seg-item-h', 'seg-item-radius', 'search-h', 'search-radius', 'composer-h', 'composer-radius', 'bubble-radius', 'bubble-tail', 'nav-h', 'nav-btn'];
const blur = ['blur-liquid', 'blur-frost', 'blur-dock', 'saturate', 'saturate-frost'];
const motion = ['ease-spring', 'ease-out', 'dur'];

const tokensWxss = `/* ============================================================
 * Cell UI · tokens.wxss
 * 由 scripts/build-tokens.mjs 自动生成，请勿手改；改 scripts/tokens.mjs 后重跑 npm run build:tokens
 *
 * 用法：在小程序 app.wxss 中引入
 *   @import "./components/cell/tokens.wxss";
 * 主题切换：在页面根节点加 class="cell-theme-dark"（或 cell-theme-light）即可整体切换。
 * ============================================================ */
page,
.cell-theme-light {${themedVars(LIGHT, { dims, blur, motion })}
}

.cell-theme-dark {${section('深色主题 · 暮色工地')}
${themedVars(DARK, null)}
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

/* 按压态：整块轻微变淡（原型 .task-row:active） */
.cell-pressed {
  opacity: .76;
}
`;

writeFileSync(resolve(OUT, 'base.wxss'), baseWxss, 'utf8');

console.log('✓ miniprogram_dist/tokens.wxss');
console.log('✓ miniprogram_dist/base.wxss');
console.log(`  浅色 ${Object.keys(LIGHT).length} 项 / 深色 ${Object.keys(DARK).length} 项 / 共用 ${Object.keys(SHARED).length} 项 / 图标 ${Object.keys(ICONS).length} 个`);
