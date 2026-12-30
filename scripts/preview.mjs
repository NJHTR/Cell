/**
 * 生成文档截图（scripts/preview.mjs）
 *
 * 1) 常规组件页：抽取 miniprogram_dist 里真实的 WXSS，配一份等价 HTML 结构，
 *    用 Playwright 以 375 宽 @2x 截图 → docs/images/preview-*.png
 * 2) 液态玻璃页：在浏览器里直接运行 miniprogram_dist/glass/*.js 的 WebGL 引擎
 *    （注入 wx.createOffscreenCanvas 等最小适配层），真实渲染 Dock / 液态玻璃容器 / 玻璃滑块并截图。
 *
 * 用法：node scripts/preview.mjs [all|pages|glass]
 * 依赖：playwright（或设置环境变量 PLAYWRIGHT_PATH 指向 playwright/index.mjs；本机有 Chrome/Edge 亦可）
 */
import { readFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(ROOT, 'miniprogram_dist');
const OUT = resolve(ROOT, 'docs/images');
mkdirSync(OUT, { recursive: true });

let playwright;
try {
  playwright = await import('playwright');
} catch {
  const fallback = process.env.PLAYWRIGHT_PATH || 'D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs';
  playwright = await import(pathToFileURL(fallback).href);
}
const { chromium } = playwright;

const resolveBrowser = async () => {
  try {
    return await chromium.launch();
  } catch {
    for (const channel of ['chrome', 'msedge']) {
      try {
        return await chromium.launch({ channel });
      } catch {
        // 继续尝试
      }
    }
    throw new Error('找不到可用浏览器：请执行 npx playwright install chromium，或安装 Chrome / Edge');
  }
};

/* ---------------- 样式拼装：与组件同源 ---------------- */
const stripImports = (css) => css.replace(/@import\s+["'][^"']+["'];?/g, '');
const stripHost = (css) => css.replace(/:host\s*\{[^}]*\}/g, '');

const comps = readdirSync(DIST).filter((n) => n.startsWith('c-'));
let css = readFileSync(resolve(DIST, 'tokens.wxss'), 'utf8');
css += '\n' + readFileSync(resolve(DIST, 'base.wxss'), 'utf8');
for (const c of comps) {
  css += `\n/* ${c} */\n` + stripHost(stripImports(readFileSync(resolve(DIST, c, 'index.wxss'), 'utf8')));
}
css += '\n/* demo app */\n' + stripImports(readFileSync(resolve(ROOT, 'demo/app.wxss'), 'utf8'));
for (const p of ['index', 'basic', 'form', 'data', 'feedback', 'navigation']) {
  css += `\n/* demo ${p} */\n` + readFileSync(resolve(ROOT, 'demo/pages', p, 'index.wxss'), 'utf8');
}
// 浏览器不识别 rpx：按 375 设计稿 1rpx = 0.5px 换算
css = css.replace(/([\d.]+)rpx/g, (m, n) => parseFloat(n) / 2 + 'px');

const previewCss = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #ffffff; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; -webkit-font-smoothing: antialiased; }
input { border: 0; outline: 0; background: transparent; padding: 0; font-family: inherit; }
input::placeholder { color: var(--cell-ink-2, #93a1b2); }
img { display: block; }
.phone { position: relative; width: 375px; height: 812px; overflow: hidden; background: #F5F5F7; transform: translateZ(0); }
.phone--tall { height: auto; min-height: 812px; }
.phone .page { min-height: 812px; }
.mock-status { position: absolute; top: 0; left: 0; right: 0; height: 44px; z-index: 60; display: flex; align-items: center; justify-content: space-between; padding: 10px 28px 0; color: #1D1D1F; pointer-events: none; }
.mock-status__time { font-size: 15px; font-weight: 600; letter-spacing: .3px; }
.mock-status__icons { display: flex; align-items: center; gap: 6px; opacity: .92; }
`;

const BG_BASE64 = readFileSync(resolve(ROOT, 'demo/assets/bg-scene.jpg')).toString('base64');
const BG_SRC = `data:image/jpeg;base64,${BG_BASE64}`;

/* ---------------- HTML 片段（等价于组件 WXML 结构） ---------------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attrs = (s) => String(s || '').replace(/"/g, '&quot;');

const statusBar = () => `
<div class="mock-status">
  <span class="mock-status__time">9:41</span>
  <span class="mock-status__icons">
    <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>
    <svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M1 4.2a10 10 0 0 1 14 0"/><path d="M3.6 6.9a6.3 6.3 0 0 1 8.8 0"/><circle cx="8" cy="9.6" r="1" fill="currentColor" stroke="none"/></svg>
    <svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-opacity=".45" stroke-width="1.2"/><rect x="2.4" y="2.4" width="17.6" height="7.2" rx="1.8" fill="currentColor"/><path d="M23 4.2v3.6a2 2 0 0 0 0-3.6z" fill="currentColor" fill-opacity=".6"/></svg>
  </span>
</div>`;

const navBar = (title, opts = {}) => {
  const left = opts.left === undefined ? 'back' : opts.left;
  const icon = left === 'menu' ? 'menu' : left === 'back' ? 'back' : '';
  return `
<div class="cell-nav-bar is-fixed has-border" style="z-index:100;padding-top:44px">
  <div class="cell-nav-bar__inner" style="height:44px">
    <div class="cell-nav-bar__left">${icon ? `<div class="cell-nav-bar__btn"><div class="cell-ic cell-ic--${icon} cell-nav-bar__icon"></div></div>` : ''}</div>
    <div class="cell-nav-bar__title"><span class="cell-nav-bar__title-text">${esc(title)}</span></div>
    <div class="cell-nav-bar__right"></div>
  </div>
  <div class="cell-nav-bar__border"></div>
</div>
<div style="height:88px"></div>`;
};

const iconHtml = (name, size = 20, color = '') =>
  `<div class="cell-ic cell-ic--${name}" style="width:${size}px;height:${size}px;${color ? 'color:' + color + ';' : ''}"></div>`;

const btn = (text, o = {}) => {
  const cls = `cell-btn cell-btn--${o.type || 'default'} cell-btn--${o.size || 'default'} ${o.plain ? 'is-plain' : ''} ${o.block ? 'is-block' : ''} ${o.circle ? 'is-circle' : ''} ${o.disabled ? 'is-disabled' : ''}`;
  const lead = o.loading
    ? '<div class="cell-btn__spinner"></div>'
    : o.icon
      ? `<div class="cell-ic cell-ic--${o.icon} cell-btn__icon"></div>`
      : '';
  return `<div class="${cls}">${lead}${o.circle ? '' : `<div class="cell-btn__text">${esc(text)}</div>`}</div>`;
};

const cell = (o) => {
  const arrows = o.arrow ? '<div class="cell-ic cell-ic--chev cell-cell__arrow"></div>' : '';
  const tri = o.status && o.status !== 'none' ? `<div class="cell-cell__tri cell-cell__tri--${o.status}"></div>` : '';
  return `
<div class="cell-cell ${o.border === false ? '' : 'has-border'} is-center">
  ${o.icon ? `<div class="cell-ic cell-ic--${o.icon} cell-cell__icon"></div>` : ''}
  ${tri}
  <div class="cell-cell__main">
    <div class="cell-cell__title"><span class="cell-cell__title-text">${esc(o.title)}</span></div>
    ${o.label ? `<div class="cell-cell__label">${esc(o.label)}</div>` : ''}
  </div>
  <div class="cell-cell__value cell-cell__value--${o.tone || 'none'}">
    ${o.value ? `<span class="cell-cell__value-text">${esc(o.value)}</span>` : ''}
    ${arrows}
  </div>
</div>`;
};

const cellGroup = (title, inner) => `
<div class="cell-cell-group">
  ${title ? `<div class="cell-cell-group__title"><span>${esc(title)}</span></div>` : ''}
  <div class="cell-cell-group__body">${inner}</div>
</div>`;

const group = (title, inner, desc) => `<div class="section"><div class="section__title">${esc(title)}</div>${desc ? `<div class="section__desc">${esc(desc)}</div>` : ''}${inner}</div>`;

const tag = (type, effect, text, o = {}) =>
  `<div class="cell-tag cell-tag--${type} cell-tag--${effect} cell-tag--${o.size || 'default'} ${o.round ? 'is-round' : ''}"><span class="cell-tag__text">${esc(text)}</span>${o.closable ? '<div class="cell-ic cell-ic--close cell-tag__close"></div>' : ''}</div>`;

const inputHtml = (o = {}) => `
<div class="cell-input ${o.size === 'large' ? 'cell-input--large' : ''} ${o.disabled ? 'is-disabled' : ''}">
  ${o.prefix ? `<div class="cell-ic cell-ic--${o.prefix} cell-input__icon"></div>` : ''}
  <input class="cell-input__inner cell-input__inner--${o.align || 'left'}" value="${attrs(o.value || '')}" placeholder="${attrs(o.placeholder || '')}" />
  ${o.clearable ? '<div class="cell-ic cell-ic--close cell-input__clear"></div>' : ''}
</div>`;

const textareaHtml = (o = {}) => {
  const v = o.value || '';
  const max = o.maxlength === undefined ? 200 : o.maxlength;
  return `
<div class="cell-textarea ${o.disabled ? 'is-disabled' : ''}">
  <textarea class="cell-textarea__inner" placeholder="${attrs(o.placeholder || '请输入')}" ${max > 0 ? `maxlength="${max}"` : ''} style="${o.autoHeight ? '' : "height:" + (o.height || '96px')}">${esc(v)}</textarea>
  ${o.showCount ? `<div class="cell-textarea__count">${max > 0 ? v.length + '/' + max : v.length}</div>` : ''}
</div>`;
};

const codeInputHtml = (o = {}) => {
  const length = o.length || 6;
  const v = String(o.value || '').slice(0, length);
  let boxes = '';
  for (let i = 0; i < length; i++) {
    const ch = v[i] || '';
    const active = !o.disabled && v.length < length && i === v.length;
    boxes += `<div class="cell-code__box ${ch ? 'is-filled' : ''} ${active ? 'is-active' : ''}">${ch ? `<span class="cell-code__char">${o.mask ? '•' : esc(ch)}</span>` : active ? '<div class="cell-code__cursor"></div>' : ''}</div>`;
  }
  return `<div class="cell-code ${o.disabled ? 'is-disabled' : ''}"><div class="cell-code__boxes">${boxes}</div></div>`;
};

const searchBarHtml = (o = {}) => `
<div class="cell-search">
  <div class="cell-search__field">
    <div class="cell-ic cell-ic--search cell-search__icon"></div>
    <input class="cell-search__inner" value="${attrs(o.value || '')}" placeholder="${attrs(o.placeholder || '搜索')}" />
    ${o.clearable ? '<div class="cell-ic cell-ic--close cell-search__clear"></div>' : ''}
  </div>
  ${o.showCancel ? '<div class="cell-search__cancel">取消</div>' : ''}
</div>`;

const stepperHtml = (o = {}) => {
  const min = o.min === undefined ? 0 : o.min;
  const max = o.max === undefined ? 99 : o.max;
  const val = o.value === undefined ? 0 : o.value;
  return `
<div class="cell-stepper ${o.disabled ? 'is-disabled' : ''}">
  <div class="cell-stepper__btn ${val <= min || o.disabled ? 'is-disabled' : ''}"><div class="cell-ic cell-ic--minus cell-stepper__ic"></div></div>
  <span class="cell-stepper__value">${val}</span>
  <div class="cell-stepper__btn ${val >= max || o.disabled ? 'is-disabled' : ''}"><div class="cell-ic cell-ic--plus cell-stepper__ic"></div></div>
</div>`;
};

const selectHtml = (o = {}) => `
<div class="cell-select ${o.disabled ? 'is-disabled' : ''}">
  <span class="cell-select__value ${o.value ? '' : 'is-placeholder'}">${esc(o.value || o.placeholder || '请选择')}</span>
  <div class="cell-ic cell-ic--arrow-down cell-select__caret"></div>
</div>`;

const segmentedHtml = (o = {}) => {
  const items = o.items || [{ label: '全部' }, { label: '进行中' }, { label: '已完成' }];
  const active = o.active === undefined ? 0 : o.active;
  const count = items.length;
  const w = (100 / count).toFixed(4);
  return `<div class="cell-segmented ${o.size === 'small' ? 'cell-segmented--small' : ''} ${o.disabled ? 'is-disabled' : ''}">
    <div class="cell-segmented__track">
      <div class="cell-segmented__lens" style="left:${(active * 100 / count).toFixed(4)}%;width:${w}%"></div>
      ${items.map((it, i) => `<div class="cell-segmented__item ${i === active ? 'is-active' : ''}"><span class="cell-segmented__label">${esc(it.label)}</span></div>`).join('')}
    </div></div>`;
};

const tableHtml = (o = {}) => {
  const cols = (o.columns || []).map((c, i) => ({ ...c, key: c.key || 'c' + i, align: c.align === 'center' || c.align === 'right' ? c.align : 'left', style: c.width ? `width:${c.width}px;flex:none;` : `flex:${c.flex || 1};min-width:0;` }));
  const head = `<div class="cell-table__row cell-table__row--header">${cols.map((c) => `<div class="cell-table__cell cell-table__cell--${c.align}" style="${c.style}"><span class="cell-table__text ${c.ellipsis ? 'is-ellipsis' : ''}">${esc(c.title)}</span></div>`).join('')}</div>`;
  const rows = (o.data || []).map((row, ri) => `<div class="cell-table__row cell-table__row--body ${o.striped && ri % 2 === 1 ? 'is-striped' : ''}">${cols.map((c) => { const raw = row[c.key]; return `<div class="cell-table__cell cell-table__cell--${c.align}" style="${c.style}"><span class="cell-table__text ${c.ellipsis ? 'is-ellipsis' : ''}">${esc(raw === null || raw === undefined ? '' : raw)}</span></div>`; }).join('')}</div>`).join('');
  return `<div class="cell-table cell-table--${o.size || 'default'} ${o.border !== false ? 'is-border' : ''}">${head}${rows || `<div class="cell-table__empty">${esc(o.emptyText || '暂无数据')}</div>`}</div>`;
};

const alertHtml = (o = {}) => {
  const icons = { primary: 'info', success: 'check-circle', warning: 'alert', danger: 'alert' };
  const iconName = o.icon || icons[o.type || 'primary'];
  return `
<div class="cell-alert cell-alert--${o.type || 'primary'}">
  ${o.showIcon === false ? '' : `<div class="cell-ic cell-ic--${iconName} cell-alert__icon"></div>`}
  <div class="cell-alert__body">
    ${o.title ? `<span class="cell-alert__title">${esc(o.title)}</span>` : ''}
    ${o.description ? `<span class="cell-alert__desc">${esc(o.description)}</span>` : ''}
  </div>
  ${o.closable ? '<div class="cell-alert__close"><div class="cell-ic cell-ic--close cell-alert__close-ic"></div></div>' : ''}
</div>`;
};

const switchHtml = (o = {}) =>
  `<div class="cell-switch ${o.size === 'small' ? 'cell-switch--small' : ''} ${o.on ? 'is-on' : ''} ${o.disabled ? 'is-disabled' : ''}" style="${o.on && o.color ? 'background:' + o.color + ';' : ''}"><div class="cell-switch__knob"></div></div>`;

const sliderHtml = (percent, value, o = {}) => `
<div class="cell-slider ${o.disabled ? 'is-disabled' : ''} ${o.dragging ? 'is-dragging' : ''}">
  <div class="cell-slider__wrap">
    <div class="cell-slider__track"><div class="cell-slider__fill" style="width:${percent}%;${o.color ? 'background:' + o.color + ';' : ''}"></div></div>
    <div class="cell-slider__thumb" style="left:calc(13px + (100% - 26px) * ${percent / 100});"></div>
  </div>
  ${o.showValue ? `<span class="cell-slider__value">${value}</span>` : ''}
</div>`;

const menuHtml = (items, active) => `
<div class="cell-menu">
  ${items.map((it) => it.group
    ? `<div class="cell-menu__group"><div class="cell-menu__group-label"><span class="cell-menu__group-text">${esc(it.label)}</span></div>${it.extra ? `<span class="cell-menu__group-extra">${esc(it.extra)}</span>` : ''}</div>`
    : `<div class="cell-menu__item ${it.value === active ? 'is-active' : ''} ${it.disabled ? 'is-disabled' : ''}">${it.icon ? `<div class="cell-ic cell-ic--${it.icon} cell-menu__icon"></div>` : ''}<div class="cell-menu__main"><div class="cell-menu__row"><span class="cell-menu__label">${esc(it.label)}</span>${it.badge ? `<span class="cell-menu__badge">${it.badge}</span>` : ''}</div>${it.desc ? `<span class="cell-menu__desc">${esc(it.desc)}</span>` : ''}</div>${it.tag ? `<span class="cell-menu__tag">${esc(it.tag)}</span>` : ''}${it.extra ? `<span class="cell-menu__extra">${esc(it.extra)}</span>` : ''}</div>`
  ).join('')}
</div>`;

const breadcrumbHtml = (items, sep = '/', small) => `
<div class="cell-breadcrumb ${small ? 'cell-breadcrumb--small' : ''}">
  ${items.map((it, i) => `<div class="cell-breadcrumb__item ${i === items.length - 1 ? 'is-current' : ''} ${it.disabled ? 'is-disabled' : ''}">${it.icon ? `<div class="cell-ic cell-ic--${it.icon} cell-breadcrumb__icon"></div>` : ''}<span class="cell-breadcrumb__label">${esc(it.label)}</span></div>${i < items.length - 1 ? `<span class="cell-breadcrumb__sep">${esc(sep)}</span>` : ''}`).join('')}
</div>`;

const codeBlockHtml = (o) => `
<div class="cell-code-block">
  ${(o.title || o.lang || o.copyable !== false) ? `<div class="cell-code-block__head"><div class="cell-code-block__title">${o.title ? `<div class="cell-ic cell-ic--doc cell-code-block__file-ic"></div><span class="cell-code-block__file">${esc(o.title)}</span>` : ''}${o.lang ? `<span class="cell-code-block__lang">${esc(o.lang)}</span>` : ''}</div>${o.copyable !== false ? `<div class="cell-code-block__copy"><div class="cell-ic cell-ic--copy cell-code-block__copy-ic"></div><span class="cell-code-block__copy-text">复制</span></div>` : ''}</div>` : ''}
  <div class="cell-code-block__pre"><span class="cell-code-block__code">${esc(o.code)}</span></div>
</div>`;

const checkboxHtml = (label, checked, disabled) =>
  `<div class="cell-checkbox ${checked ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}"><div class="cell-checkbox__box">${checked ? '<div class="cell-ic cell-ic--check cell-checkbox__mark"></div>' : ''}</div><div class="cell-checkbox__label">${esc(label)}</div></div>`;

const radioHtml = (label, checked, disabled) =>
  `<div class="cell-radio ${checked ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}"><div class="cell-radio__box">${checked ? '<div class="cell-radio__dot"></div>' : ''}</div><div class="cell-radio__label">${esc(label)}</div></div>`;

const cardHtml = (o, inner) => `
<div class="cell-card cell-card--${o.glass || 'regular'}" ${o.radius ? `style="border-radius:${o.radius}px"` : ''}>
  ${o.title || o.extra ? `<div class="cell-card__header"><span class="cell-card__title">${esc(o.title || '')}</span><div class="cell-card__extra"><span>${esc(o.extra || '')}</span></div></div>` : ''}
  <div class="cell-card__body">${inner}</div>
</div>`;

const tabsHtml = (type, list, activeIndex, scrollable) => `
<div class="cell-tabs cell-tabs--${type} ${scrollable ? 'is-scrollable' : ''}">
  <div class="cell-tabs__scroll">
    <div class="cell-tabs__inner">
      <div class="cell-tabs__indicator"></div>
      ${list
        .map(
          (t, i) =>
            `<div class="cell-tabs__item ${i === activeIndex ? 'is-active' : ''}"><span class="cell-tabs__label">${esc(t.label)}</span>${
              t.badge ? `<span class="cell-tabs__badge">${t.badge}</span>` : ''
            }</div>`
        )
        .join('')}
    </div>
  </div>
</div>`;

const cssTabBar = (items, activeIndex) => `
<div class="cell-tab-bar">
  <div class="cell-tab-bar__css">
    ${items
      .map(
        (it, i) => `
      <div class="cell-tab-bar__item ${i === activeIndex ? 'is-active' : ''}">
        <div class="cell-ic cell-ic--${it.icon} cell-tab-bar__ic"></div>
        <span class="cell-tab-bar__label">${esc(it.label)}</span>
        ${it.badge ? `<div class="cell-tab-bar__badge cell-tab-bar__badge--css">${it.badge}</div>` : ''}
      </div>`
      )
      .join('')}
  </div>
</div>`;

/* ---------------- 各页面 HTML ---------------- */
function pageShell(nav, body, tall) {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8" /><style>${previewCss}\n${css}</style></head>
<body>
<div class="phone ${tall ? 'phone--tall' : ''}">
  ${statusBar()}
  <div class="page">
    ${nav}
    ${body}
  </div>
</div>
<script>
(function () {
  document.querySelectorAll('.cell-tabs').forEach(function (tabs) {
    var inner = tabs.querySelector('.cell-tabs__inner');
    var active = tabs.querySelector('.cell-tabs__item.is-active');
    var ind = tabs.querySelector('.cell-tabs__indicator');
    if (!inner || !active || !ind) return;
    var ir = inner.getBoundingClientRect();
    var ar = active.getBoundingClientRect();
    var x = ar.left - ir.left;
    if (tabs.classList.contains('cell-tabs--pill')) {
      ind.style.width = ar.width + 'px';
      ind.style.height = '32px';
      ind.style.transform = 'translateX(' + x + 'px)';
      ind.style.opacity = '1';
    } else {
      var w = Math.max(16, Math.min(28, ar.width * 0.42));
      ind.style.width = w + 'px';
      ind.style.transform = 'translateX(' + (x + (ar.width - w) / 2) + 'px)';
      ind.style.opacity = '1';
    }
  });
})();
</script>
</body></html>`;
}

function homePage() {
  const groups = [
    ['基础', [['Icon 图标', 'star', '48 个内置单线图标 · 支持图片 src'], ['Button 按钮', 'check-circle', '4 种类型 · 3 种尺寸 · 朴素 / 圆形 / 加载 / 禁用'], ['Divider 分割线 · Cell 单元格', 'grid', '内容位置 / 虚线 / 单元格组']]],
    ['表单输入', [['Input 输入框', 'edit', '文本 / 密码 / 数字 · 图标 / 清空 / 对齐'], ['Textarea 文本域 · CodeInput 验证码', 'doc', '多行文本 · 字数统计 / 分格验证码'], ['SearchBar 搜索栏 · Stepper 步进器', 'search', '胶囊搜索框 / 数字加减'], ['Select 选择器 · Segmented · Switch · Slider', 'filter', '底部选项面板 / 可拖动分段 / 开关 / 滑块'], ['Checkbox · Radio · Form', 'settings', '复选 / 单选 / 表单校验']]],
    ['数据展示', [['Card 卡片', 'book', 'regular / clear / control / none'], ['Table 表格', 'grid', '列定义 · 斑马纹 · 可点击行 · 空状态'], ['Tag 标签 · Badge 徽标', 'star', '5 种语义 × 3 种效果'], ['Avatar 头像 · Progress 进度条', 'image', '头像 / 四种状态进度'], ['CodeBlock 代码块', 'copy', '文件名 / 语言 / 复制 / 横向滚动']]],
    ['反馈', [['Dialog 弹窗 · Popup 弹出层', 'chat', '中心弹窗 / 五个方向弹出'], ['ActionSheet · Drawer 抽屉', 'menu', '动作面板 / 左右侧边抽屉'], ['Alert 提示条', 'alert', '4 种语义 · 可关闭 · 自定义图标'], ['Toast 轻提示 · Loading 加载', 'refresh', '函数式调用 / 转圈']]],
    ['导航与液态玻璃', [['NavBar 顶部导航 · Tabs 标签页', 'back', '状态栏 / 返回 / 滑动指示器'], ['Menu 垂直菜单 · Breadcrumb 面包屑', 'menu', '分组导航 / 层级路径'], ['TabBar 底部标签栏 · LiquidGlass', 'home', 'WebGL 液态玻璃 Dock / 玻璃容器']]],
  ];
  const body = `
  <div class="page-body">
    <div class="hero">
      <div class="hero__title">Cell UI</div>
      <div class="hero__sub">微信小程序 · Liquid Glass 液态玻璃组件库</div>
      <div class="hero__tags">${tag('primary', 'light', '40 个组件')}${tag('success', 'light', 'WebGL 真折射')}${tag('warning', 'light', '深浅双主题')}${tag('info', 'light', '零依赖')}</div>
    </div>
    <div class="demo-box stats mt-16">
      <div class="stats__item"><div class="stats__num">40</div><div class="stats__label">组件</div></div>
      <div class="stats__item"><div class="stats__num">48</div><div class="stats__label">内置图标</div></div>
      <div class="stats__item"><div class="stats__num">3</div><div class="stats__label">WebGL 引擎</div></div>
      <div class="stats__item"><div class="stats__num">2</div><div class="stats__label">主题</div></div>
    </div>
    <div class="demo-box row row--between mt-12">
      <div><div class="switch-title">深色主题</div><div class="muted mt-4">所有组件通过令牌自动切换</div></div>
      ${switchHtml({ on: false })}
    </div>
    <div class="mt-12">${btn('体验 WebGL 液态玻璃', { type: 'primary', block: true, round: true, icon: 'sparkle' })}</div>
    ${groups
      .map(
        ([title, items]) =>
          cellGroup(
            title,
            items.map((it, i) => cell({ title: it[0], label: it[2], icon: it[1], arrow: true, border: i !== items.length - 1 })).join('')
          )
      )
      .join('')}
  </div>`;
  const nav = `
<div class="cell-nav-bar is-fixed has-border" style="z-index:100;padding-top:44px">
  <div class="cell-nav-bar__inner" style="height:44px">
    <div class="cell-nav-bar__left"></div>
    <div class="cell-nav-bar__title"><span class="cell-nav-bar__title-text">Cell UI</span></div>
    <div class="cell-nav-bar__right"></div>
  </div>
  <div class="cell-nav-bar__border"></div>
</div>
<div style="height:88px"></div>`;
  return pageShell(nav, body, true);
}

function basicPage() {
  const icons = ['home', 'chat', 'doc', 'book', 'user', 'bell', 'star', 'heart', 'grid', 'search', 'settings', 'check', 'plus', 'minus', 'mail', 'cal', 'clock', 'shield', 'alert', 'cam', 'location', 'phone', 'image', 'download', 'upload', 'share', 'edit', 'trash', 'lock', 'more', 'filter', 'refresh', 'eye', 'eye-off', 'info', 'check-circle', 'close', 'menu', 'back', 'chev', 'caret', 'arrow-right', 'arrow-up', 'arrow-down', 'sparkle'];
  const body = `
  <div class="page-body">
    ${group(
      'Icon 图标',
      `<div class="demo-box">
        <div class="icon-grid">${icons.map((n) => `<div class="icon-cell"><div class="cell-ic cell-ic--${n}" style="width:22px;height:22px"></div></div>`).join('')}</div>
        <div class="row mt-12">${iconHtml('heart', 20, '#FF6B5E')}${iconHtml('star', 26, '#D98600')}${iconHtml('sparkle', 30, '#1F7AEC')}${iconHtml('search', 22, '#1E9E72')}${iconHtml('bell', 24, '#8FC6FF')}${iconHtml('refresh', 24)}</div>
      </div>`,
      '48 个内置单线图标（name），支持 size / color / spin / 图片 src'
    )}
    ${group(
      'Button 按钮',
      `<div class="demo-box col">
        <div class="row">${btn('主要按钮', { type: 'primary' })}${btn('次要按钮')}${btn('文字按钮', { type: 'ghost' })}${btn('危险按钮', { type: 'danger' })}</div>
        <div class="row">${btn('大按钮', { type: 'primary', size: 'large' })}${btn('默认', { type: 'primary' })}${btn('小按钮', { type: 'primary', size: 'small' })}</div>
        <div class="row">${btn('带图标', { type: 'primary', icon: 'check' })}${btn('朴素主要', { type: 'primary', plain: true })}${btn('朴素次要', { plain: true })}${btn('朴素危险', { type: 'danger', plain: true })}</div>
        <div class="row">${btn('', { type: 'primary', circle: true, icon: 'plus' })}${btn('', { circle: true, icon: 'search' })}${btn('', { circle: true, icon: 'bell' })}${btn('', { type: 'danger', circle: true, icon: 'trash' })}${btn('', { type: 'ghost', circle: true, icon: 'share' })}</div>
        <div class="row">${btn('禁用', { disabled: true })}${btn('加载中', { type: 'primary', loading: true })}</div>
        ${btn('占满整行', { type: 'primary', block: true, icon: 'plus' })}
      </div>`,
      'type: primary / default / ghost / danger · size: large / default / small · circle 圆形图标按钮'
    )}
    ${group(
      'Divider 分割线',
      `<div class="demo-box">
        <div class="cell-divider cell-divider--center"><div class="cell-divider__line"></div><span class="cell-divider__text">文字分割线</span><div class="cell-divider__line"></div></div>
        <div class="mt-12"><div class="cell-divider cell-divider--left"><div class="cell-divider__line"></div><span class="cell-divider__text">左侧文字</span><div class="cell-divider__line"></div></div></div>
        <div class="mt-12"><div class="cell-divider cell-divider--center" style="padding:0 16px"><div class="cell-divider__line is-dashed"></div><span class="cell-divider__text">虚线</span><div class="cell-divider__line is-dashed"></div></div></div>
      </div>`
    )}
    ${group(
      'Cell 单元格 / CellGroup 单元格组',
      cellGroup(
        '状态三角与语义色',
        cell({ title: '带图标 · 可点击', icon: 'settings', arrow: true }) +
          cell({ title: '紧急 · 珊瑚三角', label: 'status=coral / tone=amber', status: 'coral', value: '25 分钟后', tone: 'amber' }) +
          cell({ title: '完成 · 绿色三角', label: 'status=green / tone=green', status: 'green', value: '已归档', tone: 'green' }) +
          cell({ title: '等待 · 朝下灰三角', label: 'status=down / tone=gray', status: 'down', value: '待办', tone: 'gray' }) +
          cell({ title: '默认 · 蓝色三角', label: 'status=default / tone=blue', status: 'default', value: '进行中', tone: 'blue' }) +
          cell({ title: '普通行', value: '说明', border: false })
      ) +
        `<div class="mt-16">${cellGroup(
          '其它状态',
          cell({ title: '禁用', label: 'disabled', icon: 'lock', disabled: true, arrow: true }) +
            cell({ title: '带图标与值', icon: 'bell', value: '3 条新消息', tone: 'blue', arrow: true, border: false })
        )}</div>`
    )}
  </div>`;
  return pageShell(navBar('基础组件'), body, true);
}

function formPage() {
  const formItem = (label, required, fieldHtml) => `
  <div class="cell-form-item cell-form-item--left">
    <div class="cell-form-item__label" style="width:76px">${required ? '<span class="cell-form-item__req">*</span>' : ''}<span class="cell-form-item__label-text">${esc(label)}</span></div>
    <div class="cell-form-item__content">${fieldHtml}</div>
  </div>`;
  const body = `
  <div class="page-body">
    ${group(
      'Form 表单 · Input 输入框',
      `<div class="demo-box">
        ${formItem('姓名', true, inputHtml({ value: '陈晓', clearable: true }))}
        ${formItem('手机号', true, inputHtml({ placeholder: '请输入手机号', clearable: true }))}
        <div class="cell-form-item cell-form-item--left">
          <div class="cell-form-item__label" style="width:76px"><span class="cell-form-item__req">*</span><span class="cell-form-item__label-text">手机号</span></div>
          <div class="cell-form-item__content">${inputHtml({ placeholder: '请输入手机号', value: '1380013', clearable: true })}<div class="cell-form-item__error">手机号格式不正确</div></div>
        </div>
        ${formItem('邮箱', false, inputHtml({ placeholder: '选填', clearable: true }))}
        ${formItem('密码', true, inputHtml({ type: 'password', placeholder: '至少 6 位' }))}
        <div class="row mt-12">${btn('提交校验', { type: 'primary' })}${btn('清除校验')}</div>
      </div>`,
      'model + rules 统一校验；错误提示显示在字段下方'
    )}
    ${group(
      'Input 输入框 · 基础形态',
      `<div class="col">
        ${inputHtml({ placeholder: '基础输入', prefix: 'user', clearable: true })}
        ${inputHtml({ placeholder: '密码输入', prefix: 'lock' })}
        ${inputHtml({ placeholder: '数字键盘', prefix: 'phone' })}
        ${inputHtml({ placeholder: '禁用状态', disabled: true, value: '不可编辑' })}
        ${inputHtml({ placeholder: '只读状态', value: '只读内容' })}
        ${inputHtml({ placeholder: '右对齐', align: 'right', value: '188.00' })}
        ${inputHtml({ placeholder: '大尺寸', size: 'large', prefix: 'search', clearable: true })}
      </div>`
    )}
    ${group(
      'Textarea 文本域',
      `<div class="col">
        ${textareaHtml({ value: '玻璃材质的多行文本域，适合评论、备注与说明。', placeholder: '介绍一下自己…', showCount: true })}
        ${textareaHtml({ placeholder: '自动高度：随内容增长', autoHeight: true, maxlength: 120 })}
        ${textareaHtml({ placeholder: '禁用状态', disabled: true, value: '不可编辑的多行文本' })}
      </div>`
    )}
    ${group(
      'CodeInput 验证码输入',
      `<div class="demo-box col">
        <div class="row row--between"><span class="muted">6 位数字验证码</span><span class="value">123</span></div>
        ${codeInputHtml({ length: 6, value: '123' })}
      </div>
      <div class="demo-box col mt-12">
        <div class="row row--between"><span class="muted">4 位 · 掩码显示</span><span class="value">2 / 4</span></div>
        ${codeInputHtml({ length: 4, mask: true, value: '82' })}
      </div>
      <div class="mt-12">${codeInputHtml({ length: 6, value: '123456', disabled: true })}</div>`
    )}
    ${group(
      'SearchBar 搜索栏',
      `<div class="demo-box col">
        ${searchBarHtml({ placeholder: '搜索组件、文档或示例', clearable: true, showCancel: true })}
        ${searchBarHtml({ value: '只读关键词', placeholder: '搜索' })}
      </div>`
    )}
    ${group(
      'Stepper 步进器',
      `<div class="demo-box col">
        <div class="row row--between"><span class="muted">数量（1 - 10）</span>${stepperHtml({ value: 3, min: 1, max: 10 })}</div>
        <div class="row row--between"><span class="muted">步长 5（0 - 50）</span>${stepperHtml({ value: 20, min: 0, max: 50 })}</div>
        <div class="row row--between"><span class="muted">禁用</span>${stepperHtml({ value: 2, disabled: true })}</div>
      </div>`
    )}
    ${group(
      'Select 选择器',
      `<div class="col">
        ${selectHtml({ value: '杭州' })}
        ${selectHtml({ placeholder: '请选择套餐' })}
        ${selectHtml({ placeholder: '禁用状态', disabled: true })}
      </div>`
    )}
    ${group(
      'Segmented 分段控件',
      `<div class="demo-box col">
        <div class="row row--between"><span class="muted">内容筛选（按住选中项可拖动切换）</span></div>
        ${segmentedHtml({ items: [{ label: '全部' }, { label: '进行中' }, { label: '已完成' }, { label: '已归档' }] })}
        <div class="row row--between mt-8"><span class="muted">小尺寸 · 整组禁用</span></div>
        <div class="row">${segmentedHtml({ size: 'small', items: [{ label: '列表' }, { label: '卡片' }, { label: '统计' }], active: 1 })}${segmentedHtml({ disabled: true, items: [{ label: '全部' }, { label: '进行中' }, { label: '已完成' }] })}</div>
      </div>`,
      '2–5 个互斥选项的玻璃分段控件：按住当前选中项左右拖动（1:1 跟手、跨段即选中），松手弹性吸附；也可直接点击'
    )}
    ${group(
      'Switch 开关',
      `<div class="demo-box col">
        <div class="row row--between"><span class="muted">消息通知</span>${switchHtml({ on: true })}</div>
        <div class="row row--between"><span class="muted">小尺寸</span>${switchHtml({ on: true, size: 'small' })}</div>
        <div class="row row--between"><span class="muted">自定义颜色</span>${switchHtml({ on: true, color: '#0A84FF' })}</div>
        <div class="row row--between"><span class="muted">禁用</span>${switchHtml({ on: true, disabled: true })}</div>
      </div>`
    )}
    ${group(
      'Slider 滑块',
      `<div class="demo-box col">
        <div class="row row--between"><span class="muted">步长 5（拖动后松手触发 change）</span><span class="value">40</span></div>
        ${sliderHtml(40, 40)}
        <div class="row row--between mt-8"><span class="muted">0-10 · 自定义颜色</span><span class="value">6</span></div>
        ${sliderHtml(60, 6, { color: '#34C759' })}
        <div class="row row--between mt-8"><span class="muted">按住 / 拖动时（玻璃透镜形态）</span><span class="value">55</span></div>
        ${sliderHtml(55, 55, { dragging: true })}
        <div class="row row--between mt-8"><span class="muted">禁用</span></div>
        ${sliderHtml(60, 60, { disabled: true, showValue: true })}
      </div>`,
      '6px 中性轨道 + 实心强调色填充 + 纯白圆钮；按住 / 拖动时圆钮弹起为透明玻璃透镜'
    )}
    ${group(
      'Checkbox 复选框 / Radio 单选框',
      `<div class="demo-box">
        <div class="cell-checkbox-group">${checkboxHtml('阅读', true)}${checkboxHtml('音乐', true)}${checkboxHtml('旅行', false)}${checkboxHtml('摄影', false)}${checkboxHtml('游戏（禁用）', false, true)}</div>
        <div class="muted mt-8">已选：reading、music</div>
        <div class="cell-radio-group mt-12">${radioHtml('初级', false)}${radioHtml('中级', true)}${radioHtml('高级', false)}${radioHtml('专家（禁用）', false, true)}</div>
      </div>`
    )}
  </div>`;
  return pageShell(navBar('表单组件'), body, true);
}

function dataPage() {
  const badge = (val, iconName, dot, color) => `
  <div class="cell-badge">
    <div class="badge-box"><div class="cell-ic cell-ic--${iconName}" style="width:24px;height:24px"></div></div>
    <div class="cell-badge__tag ${dot ? 'is-dot' : ''}" style="${color ? 'background:' + color + ';' : ''}">${dot ? '' : val}</div>
  </div>`;
  const progress = (p, status, color, noText, stroke) => `
  <div class="cell-progress">
    <div class="cell-progress__track" style="height:${stroke || 8}px;border-radius:${stroke || 8}px"><div class="cell-progress__inner cell-progress__inner--${status || 'normal'}" style="width:${p}%;${color ? 'background:' + color + ';' : ''}"></div></div>
    ${noText ? '' : `<span class="cell-progress__text">${p}%</span>`}
  </div>`;
  const avatar = (inner, size, style) => `<div class="cell-avatar" style="width:${size}px;height:${size}px;border-radius:${style && style.includes('square') ? '10px' : '50%'};${style && !style.includes('square') ? style : ''}">${inner}</div>`;

  const statCard = cardHtml(
    { glass: 'regular', title: '存储概览', extra: '管理' },
    `<div class="stat-row">
      <div class="stat-icon"><div class="cell-ic cell-ic--doc" style="width:24px;height:24px;color:#fff"></div></div>
      <div class="stat-main">
        <div class="stat-name">云存储空间</div>
        <div class="stat-sub">已用 78.4 GB · 共 100 GB</div>
      </div>
      <div class="stat-val">78<span class="stat-unit">%</span></div>
    </div>
    <div class="mt-12">${progress(78, 'normal', '', true)}</div>
    <div class="stat-metrics">
      <div class="stat-metric"><span class="stat-metric__num">2,340</span><span class="stat-metric__label">图片</span></div>
      <div class="stat-metric"><span class="stat-metric__num stat-metric__num--amber">86</span><span class="stat-metric__label">视频</span></div>
      <div class="stat-metric"><span class="stat-metric__num stat-metric__num--green">512</span><span class="stat-metric__label">文档</span></div>
    </div>`
  );
  const tableSection = `<div class="col">${tableHtml({
    columns: [
      { key: 'name', title: '名称', flex: 2, ellipsis: true },
      { key: 'status', title: '状态', flex: 1, align: 'center' },
      { key: 'updated', title: '更新时间', flex: 1.2, align: 'right' },
    ],
    data: [
      { name: '设计规范 v2.1', status: '已发布', updated: '12-28' },
      { name: '组件文档', status: '审核中', updated: '12-29' },
      { name: '图标库更新', status: '草稿', updated: '12-30' },
      { name: '深色主题适配', status: '已发布', updated: '12-30' },
    ],
  })}${tableHtml({
    striped: true,
    size: 'small',
    columns: [
      { key: 'order', title: '订单号', flex: 1.4 },
      { key: 'amount', title: '金额', flex: 1, align: 'right' },
      { key: 'state', title: '状态', flex: 1, align: 'center' },
    ],
    data: [
      { order: '#1024', amount: '¥ 128.00', state: '已完成' },
      { order: '#1025', amount: '¥ 56.00', state: '处理中' },
      { order: '#1026', amount: '¥ 392.00', state: '已完成' },
    ],
  })}${tableHtml({ columns: [{ key: 'name', title: '名称', flex: 2 }, { key: 'status', title: '状态', flex: 1, align: 'center' }], data: [], emptyText: '暂无记录' })}</div>`;
  const photoCard = `<div class="photo-wrap" style="background-image:url('${BG_SRC}')">${cardHtml(
    { glass: 'clear', radius: 24, title: 'Liquid Glass', extra: '现在播放' },
    `<div class="photo-desc">清透玻璃（clear）几乎不改动背景画面，适合压在照片上的少量白色文字。</div>
     <div class="photo-tags">${tag('primary', 'dark', 'WebGL 真折射', { size: 'small' })}${tag('info', 'dark', 'iOS 26 风格', { size: 'small' })}</div>`
  )}</div>`;
  const toolCard = cardHtml(
    { glass: 'control', title: '工具条', extra: 'control' },
    `<div class="toolbar">${['search', 'bell', 'share', 'star', 'more'].map((n) => `<div class="tool-btn"><div class="cell-ic cell-ic--${n}" style="width:20px;height:20px"></div></div>`).join('')}</div>`
  );
  const flatCard = cardHtml(
    { glass: 'none', title: '扁平卡片', extra: 'glass=none' },
    '<div class="card-text">白底 + 1px 细线，无模糊无投影，适合信息密度高的列表场景。</div>'
  );

  const body = `
  <div class="page-body">
    ${group(
      'Card 卡片',
      `<div class="col">${statCard}${photoCard}${toolCard}${flatCard}</div>`,
      '默认 regular 磨砂玻璃卡片；clear 压在图片上；control 小面板；none 扁平卡片'
    )}
    ${group(
      'Table 表格',
      tableSection,
      'columns + data 数据驱动；列支持 flex 权重 / 对齐 / 省略；可点击行、斑马纹、小尺寸与空状态'
    )}
    ${group(
      'Tag 标签',
      `<div class="demo-box col">
        <div class="row">${['primary', 'success', 'warning', 'danger', 'info'].map((t) => tag(t, 'light', { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' }[t])).join('')}</div>
        <div class="row">${['primary', 'success', 'warning', 'danger', 'info'].map((t) => tag(t, 'dark', { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' }[t])).join('')}</div>
        <div class="row">${['primary', 'success', 'warning', 'danger', 'info'].map((t) => tag(t, 'plain', { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' }[t])).join('')}</div>
        <div class="row">${tag('success', 'light', '小尺寸', { size: 'small' })}${tag('primary', 'light', '进行中', { closable: true })}${tag('success', 'light', '已完成', { closable: true })}${tag('warning', 'light', '待处理', { closable: true })}</div>
      </div>`
    )}
    ${group(
      'Badge 徽标',
      `<div class="demo-box row badge-row">${badge('3', 'bell')}${badge('99+', 'chat')}${badge('8', 'mail')}${badge('', 'star', true)}${badge('0', 'heart')}${badge('VIP', 'shield', false, '#34C759')}</div>`
    )}
    ${group(
      'Avatar 头像',
      `<div class="demo-box row">
        ${avatar('<span class="cell-avatar__text" style="font-size:15px">林</span>', 36)}
        ${avatar('<span class="cell-avatar__text" style="font-size:20px">林</span>', 48)}
        ${avatar('<div class="cell-ic cell-ic--user cell-avatar__icon" style="width:22px;height:22px"></div>', 44)}
        ${avatar('<span class="cell-avatar__text" style="font-size:17px">A</span>', 40, 'square')}
        ${avatar('<div class="cell-ic cell-ic--star cell-avatar__icon" style="width:20px;height:20px"></div>', 40, 'background:#FF9F0A;box-shadow:none')}
      </div>`
    )}
    ${group(
      'Progress 进度条',
      `<div class="demo-box col">
        ${progress(36, 'normal')}
        ${progress(64, 'success')}
        ${progress(82, 'warning')}
        ${progress(100, 'exception')}
        ${progress(45, 'normal', '#7C5CFF', false, 10)}
        ${progress(70, 'success', '', true)}
      </div>`
    )}
    ${group(
      'CodeBlock 代码块',
      `<div class="demo-box col">
        ${codeBlockHtml({ title: 'index.wxml', lang: 'WXML', code: '<c-slider value="{{value}}" min="0" max="100" bind:change="onChange" />' })}
        ${codeBlockHtml({ title: 'index.js', lang: 'JavaScript', code: "Page({\n  data: { value: 40 },\n  onChange(e) {\n    this.setData({ value: e.detail.value });\n  },\n});" })}
      </div>`
    )}
  </div>`;
  return pageShell(navBar('数据展示'), body, true);
}

function feedbackPage(dialogOpen) {
  const body = `
  <div class="page-body">
    ${group('Dialog 弹窗', `<div class="demo-box row">${btn('基础弹窗', { type: 'primary' })}${btn('自定义内容')}</div>`, 'iOS 26 玻璃 Alert：面板为玻璃材质，底部文字按钮由发丝线分隔')}
    ${group(
      'Popup 弹出层',
      `<div class="demo-box row">${['底部', '居中', '顶部', '左侧', '右侧'].map((t) => btn(t, { size: 'small' })).join('')}</div>`,
      'position: bottom（默认）/ center / top / left / right'
    )}
    ${group('Drawer 侧边抽屉', `<div class="demo-box row">${btn('右侧抽屉', { round: true })}${btn('左侧抽屉', { round: true })}</div>`, '从左侧或右侧滑出的玻璃面板；支持标题、关闭按钮与标题 / 默认 / 底部插槽')}
    ${group('ActionSheet 动作面板', `<div class="demo-box row">${btn('选择操作方式')}</div>`)}
    ${group(
      'Alert 提示条',
      `<div class="demo-box col">
        ${alertHtml({ type: 'primary', title: '提示', description: '这是一条默认提示信息。' })}
        ${alertHtml({ type: 'success', title: '操作成功', description: '更改已保存，将在下次启动时生效。' })}
        ${alertHtml({ type: 'warning', title: '注意', description: '当前网络不稳定，请检查连接后重试。' })}
        ${alertHtml({ type: 'danger', title: '错误', description: '请求失败，请稍后重试。' })}
        ${alertHtml({ type: 'success', icon: 'star', title: '自定义图标', description: '传入 icon=star 覆盖默认图标' })}
        ${alertHtml({ type: 'primary', closable: true, title: '可关闭提示', description: '点击右侧关闭按钮' })}
      </div>`,
      'primary / success / warning / danger 四种语义；可关闭、可自定义图标，默认插槽可放操作'
    )}
    ${group(
      'Toast 轻提示',
      `<div class="demo-box row">${['文本', '成功', '失败', '警告', '加载中'].map((t) => btn(t, { size: 'small' })).join('')}</div>`,
      '页面放一个 <c-toast id="toast" />，调用 this.selectComponent(\'#toast\').success(...)'
    )}
    ${group(
      'Loading 加载',
      `<div class="demo-box col">
        <div class="row">
          <div class="cell-loading"><div class="cell-loading__spinner" style="width:20px;height:20px;border-width:2px"></div></div>
          <div class="cell-loading"><div class="cell-loading__spinner" style="width:28px;height:28px;border-width:3px"></div><span class="cell-loading__text">加载中…</span></div>
          <div class="cell-loading" style="color:#1E9E72"><div class="cell-loading__spinner" style="width:18px;height:18px;border-width:2px"></div></div>
        </div>
        <div class="cell-loading is-vertical"><div class="cell-loading__spinner" style="width:30px;height:30px;border-width:3px"></div><span class="cell-loading__text">正在同步数据…</span></div>
      </div>`
    )}
  </div>`;
  const dialog = dialogOpen
    ? `
  <div class="cell-dialog" style="z-index:1000">
    <div class="cell-dialog__mask"></div>
    <div class="cell-dialog__panel">
      <div class="cell-dialog__content">
        <div class="cell-dialog__title">删除这条记录？</div>
        <div class="cell-dialog__body"><span class="cell-dialog__text">删除后无法恢复，请确认是否继续。</span></div>
      </div>
      <div class="cell-dialog__footer">
        <div class="cell-dialog__btn cell-dialog__btn--cancel">取消</div>
        <div class="cell-dialog__btn cell-dialog__btn--confirm">删除</div>
      </div>
    </div>
  </div>`
    : '';
  return pageShell(navBar('反馈组件'), body + dialog, true);
}

function navigationPage() {
  const inlineNav = (title, left, border = true) => `
  <div class="demo-box demo-nav">
    <div class="cell-nav-bar ${border ? 'has-border' : ''}">
      <div class="cell-nav-bar__inner" style="height:44px">
        <div class="cell-nav-bar__left">${left !== 'none' ? `<div class="cell-nav-bar__btn"><div class="cell-ic ${left === 'menu' ? 'cell-ic--menu' : 'cell-ic--back'} cell-nav-bar__icon"></div></div>` : ''}</div>
        <div class="cell-nav-bar__title"><span class="cell-nav-bar__title-text">${esc(title)}</span></div>
        <div class="cell-nav-bar__right">${border ? '' : '<div class="nav-right-icon"><div class="cell-ic cell-ic--bell" style="width:20px;height:20px"></div></div>'}</div>
      </div>
      ${border ? '<div class="cell-nav-bar__border"></div>' : ''}
    </div>
  </div>`;
  const lineTabs = tabsHtml('line', ['全部', '待办', '已完成', '已逾期'].map((l) => ({ label: l })), 0, false);
  const pillTabs = tabsHtml('pill', [{ label: '待处理', badge: 3 }, { label: '已归档' }, { label: '抄送我的', badge: 12 }], 0, false);
  const longTabs = tabsHtml('line', ['本周', '本月', '本季', '本年', '近 7 天', '近 30 天'].map((l) => ({ label: l })), 0, true);
  const body = `
  <div class="page-body">
    ${group('NavBar 顶部导航', inlineNav('内联导航 · 左侧菜单', 'menu') + `<div class="mt-12">${inlineNav('无左侧按钮', 'none')}</div><div class="mt-12">${inlineNav('右侧插槽', 'back', false)}</div>`, '页面顶部这一条就是默认形态（fixed + 自动状态栏 + 返回）。下面是内联变体：')}
    ${group('Tabs 标签页', `<div class="demo-box">${lineTabs}<div class="muted mt-12">line 类型 · 当前：全部</div></div><div class="demo-box mt-12">${pillTabs}<div class="muted mt-12">pill 类型（玻璃分段控件，支持角标）· 当前：todo</div></div><div class="demo-box mt-12">${longTabs}<div class="muted mt-12">scrollable · 当前：本周</div></div>`)}
    ${group(
      'Menu 垂直菜单',
      `<div class="demo-box">${menuHtml([
        { group: true, label: '基础', extra: '5' },
        { label: '图标', value: 'icon', icon: 'star', extra: 'Icon' },
        { label: '按钮', value: 'button', icon: 'grid', extra: 'Button' },
        { group: true, label: '表单输入', extra: '15' },
        { label: '滑块', value: 'slider', icon: 'settings', extra: 'Slider' },
      ], 'button')}</div>
      <div class="demo-box mt-12">${menuHtml([
        { label: '消息中心', value: 'msg', icon: 'bell', desc: '3 条未读通知', badge: 3, tag: '新' },
        { label: '资料库', value: 'docs', icon: 'book', desc: '设计规范与组件文档', extra: '128' },
        { label: '暂不可用', value: 'locked', icon: 'lock', desc: '即将开放', disabled: true },
      ], 'msg')}</div>`,
      '分组标题 + 图标 / 说明 / 角标 / 标签 / 附加文本；受控 value 高亮当前项'
    )}
    ${group(
      'Breadcrumb 面包屑',
      `<div class="demo-box">${breadcrumbHtml([{ label: '首页', icon: 'home' }, { label: '导航' }, { label: '面包屑' }])}</div>
      <div class="demo-box mt-12">${breadcrumbHtml([{ label: '工作台', icon: 'grid' }, { label: '归档', disabled: true }, { label: '详情' }], '›', true)}</div>`,
      '最后一项为当前页不可点；支持图标、分隔符、禁用项与 small 尺寸'
    )}
    ${group(
      'TabBar 底部标签栏',
      `<div class="tabbar-demo">${cssTabBar([{ icon: 'home', label: '首页' }, { icon: 'chat', label: '消息', badge: 3 }, { icon: 'doc', label: '记录' }, { icon: 'book', label: '资料' }, { icon: 'user', label: '我' }], 0)}</div>
      <div class="muted mt-8">CSS 降级版（未传 src 时自动使用）</div>
      <div class="mt-12">${btn('查看 WebGL 液态玻璃 Dock', { type: 'primary', block: true, icon: 'sparkle' })}</div>`,
      'WebGL 液态玻璃 Dock：按下选中项升起为液态透镜、拖动跟手、松手回弹；没传 src 时自动使用 CSS 磨砂降级版。'
    )}
  </div>`;
  return pageShell(navBar('导航组件'), body, true);
}

/* ---------------- WebGL 液态玻璃页（在浏览器里运行真实引擎） ---------------- */
function bundleGlassEngine() {
  const files = {
    core: resolve(DIST, 'glass/core.js'),
    icons: resolve(DIST, 'glass/icons.js'),
    material: resolve(DIST, 'glass/material.js'),
    'dock-engine': resolve(DIST, 'glass/dock-engine.js'),
    'surface-engine': resolve(DIST, 'glass/surface-engine.js'),
    'slider-engine': resolve(DIST, 'glass/slider-engine.js'),
  };
  const parts = [];
  for (const [id, file] of Object.entries(files)) {
    const code = readFileSync(file, 'utf8')
      .replace(/require\('\.\/core'\)/g, "require('core')")
      .replace(/require\('\.\/icons'\)/g, "require('icons')")
      .replace(/require\('\.\/material'\)/g, "require('material')");
    parts.push(`modules[${JSON.stringify(id)}] = function (module, exports, require) {\n${code}\n};`);
  }
  return `
(function () {
  var modules = {}, cache = {};
  function require(id) {
    if (cache[id]) return cache[id].exports;
    var m = { exports: {} };
    cache[id] = m;
    modules[id](m, m.exports, require);
    return m.exports;
  }
  ${parts.join('\n')}
  window.__glass = {
    core: require('core'),
    DockRenderer: require('dock-engine').DockRenderer,
    SurfaceRenderer: require('surface-engine').SurfaceRenderer,
    SliderRenderer: require('slider-engine').SliderRenderer
  };
})();`;
}

function glassHarnessHtml() {
  const pageCss = stripImports(readFileSync(resolve(ROOT, 'demo/pages/glass/index.wxss'), 'utf8')).replace(/([\d.]+)rpx/g, (m, n) => parseFloat(n) / 2 + 'px');
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8" /><style>${previewCss}\n${css}\n${pageCss}
.phone .glass-page { position: absolute; left: 0; top: 0; width: 375px; height: 812px; }
.glass-bg { position: absolute; left: 0; top: 0; width: 375px; height: 812px; object-fit: fill; z-index: 0; }
</style></head>
<body>
<div class="phone">
  <div class="glass-page">
    <img class="glass-bg" src="${BG_SRC}" />
    <div class="glass-top" style="padding-top: 88px">
      <div class="row">
        <div class="cell-tag cell-tag--primary cell-tag--dark cell-tag--default"><span class="cell-tag__text">WebGL 液态玻璃</span></div>
        <div class="cell-tag cell-tag--success cell-tag--dark cell-tag--default"><span class="cell-tag__text">真折射</span></div>
      </div>
      <div class="glass-title">拖动透镜 · 按住 Dock</div>
      <div class="glass-hint" id="hint">正在初始化 WebGL…</div>
    </div>

    <div class="glass-card" style="position: absolute; left: 20px; top: 206px; width: 335px; height: 210px; margin: 0;">
      <canvas id="surfaceCanvas" style="position: absolute; left: -18px; top: -18px; width: 371px; height: 246px; background: transparent;"></canvas>
      <div class="glass-card__inner" style="position: relative; z-index: 1; height: 100%;">
        <div class="glass-card__title">Liquid Glass</div>
        <div class="glass-card__desc">玻璃面板真实折射背景；拖动凸透镜可放大并弯曲下方的雪山、冷杉林与湖面波纹。</div>
      </div>
    </div>

    <div class="glass-slider" style="position: absolute; left: 20px; right: 20px; top: 444px; margin: 0;">
      <div class="glass-slider__head">
        <span class="glass-slider__label">亮度 · <span id="brightVal">60</span>%</span>
        <span class="glass-slider__sub">WebGL 液态玻璃滑块 · 按住拖动</span>
      </div>
      <canvas id="sliderCanvas" style="display: block; width: 335px; height: 48px; background: transparent;"></canvas>
    </div>

    <canvas id="dockCanvas" style="position: absolute; left: 6px; bottom: 2px; width: 363px; height: 98px; z-index: 5; background: transparent;"></canvas>
  </div>
</div>
<script>${bundleGlassEngine()}</script>
<script>
window.wx = {
  createOffscreenCanvas: function (o) {
    var c = document.createElement('canvas');
    c.width = o.width; c.height = o.height;
    c.createImage = function () { return new Image(); };
    return c;
  }
};
window.__errors = [];
window.__initGlass = function (bgSrc) {
  var surfaceCanvas = document.getElementById('surfaceCanvas');
  var dockCanvas = document.getElementById('dockCanvas');
  var sliderCanvas = document.getElementById('sliderCanvas');
  [surfaceCanvas, dockCanvas, sliderCanvas].forEach(function (c) {
    c.createImage = function () { return new Image(); };
  });

  var sr = surfaceCanvas.getBoundingClientRect();
  window.__surface = new __glass.SurfaceRenderer({
    canvas: surfaceCanvas,
    rect: { left: sr.left, top: sr.top, width: sr.width, height: sr.height },
    pad: 18, windowWidth: 375, windowHeight: 812, pixelRatio: 2,
    src: bgSrc, radius: 26, blur: 5, refraction: 34, tintAlpha: 0.03,
    lens: true, lensSize: 86, lensZoom: 1.14,
    onReady: function () { window.__surfaceReady = true; },
    onError: function (m) { window.__errors.push('surface: ' + m); }
  });

  var slr = sliderCanvas.getBoundingClientRect();
  window.__sliderRect = { left: slr.left, top: slr.top, width: slr.width, height: slr.height };
  window.__slider = new __glass.SliderRenderer({
    canvas: sliderCanvas,
    rect: { left: slr.left, top: slr.top, width: slr.width, height: slr.height },
    windowWidth: 375, windowHeight: 812, pixelRatio: 2,
    src: bgSrc, min: 0, max: 100, step: 5, value: 60, accent: '', theme: 'dark',
    onInput: function (v) { var el = document.getElementById('brightVal'); if (el) el.textContent = v; },
    onChange: function () {},
    onReady: function () { window.__sliderReady = true; },
    onError: function (m) { window.__errors.push('slider: ' + m); }
  });

  var dr = dockCanvas.getBoundingClientRect();
  window.__dock = new __glass.DockRenderer({
    canvas: dockCanvas,
    rect: { left: dr.left, top: dr.top, width: dr.width, height: dr.height },
    windowWidth: 375, windowHeight: 812, pixelRatio: 2,
    items: [
      { key: 'home', label: '首页', icon: 'home' },
      { key: 'chat', label: '消息', icon: 'chat' },
      { key: 'doc', label: '记录', icon: 'doc' },
      { key: 'book', label: '资料', icon: 'book' },
      { key: 'user', label: '我', icon: 'user' }
    ],
    active: 0, src: bgSrc, theme: 'dark',
    onChange: function () {},
    onReady: function () { window.__dockReady = true; },
    onError: function (m) { window.__errors.push('dock: ' + m); }
  });
  if (window.__surface) window.__surface.placeLens(246, 284);
};
window.__pressDock = function () {
  var d = window.__dock;
  if (!d) return;
  d.touchStart({ x: d.padX + d.pad + d.slotW * 2.5, y: d.padY + d.dockH / 2 });
};
window.__pressSlider = function () {
  var s = window.__slider;
  if (!s) return;
  var r = window.__sliderRect;
  var x0 = 13;
  var x1 = r.width - 13;
  var thumbX = x0 + 0.6 * (x1 - x0);
  s.touchStart({ x: thumbX, y: r.height / 2 });
  window.__sliderDragTo = function (ratio) {
    s.touchMove({ x: x0 + ratio * (x1 - x0), y: r.height / 2 });
  };
};
</script>
</body></html>`;
}

/* ---------------- 截图 ---------------- */
const browser = await resolveBrowser();
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));

async function shootHtml(html, file, tall) {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.setContent(html, { waitUntil: 'load' });
  if (tall) {
    const h = await page.evaluate(() => document.querySelector('.phone').scrollHeight);
    await page.setViewportSize({ width: 375, height: Math.ceil(h) });
    await page.setContent(html, { waitUntil: 'load' });
  }
  await page.waitForTimeout(350);
  await page.locator('.phone').screenshot({ path: file });
  console.log('✓', file.replace(ROOT, '.').replace(/\\/g, '/'));
}

async function shootGlass() {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.setContent(glassHarnessHtml(), { waitUntil: 'load' });
  await page.evaluate((bg) => window.__initGlass(bg), BG_SRC);
  try {
    await page.waitForFunction(
      () => (window.__dockReady && window.__surfaceReady && window.__sliderReady) || window.__errors.length > 0,
      null,
      { timeout: 20000 }
    );
  } catch (e) {
    console.log('[glass] wait timeout');
  }
  const errs = await page.evaluate(() => window.__errors.slice());
  const flags = await page.evaluate(() => ({ dockReady: !!window.__dockReady, surfaceReady: !!window.__surfaceReady, sliderReady: !!window.__sliderReady }));
  console.log('[glass]', JSON.stringify(flags), errs.length ? 'errors=' + JSON.stringify(errs) : 'no errors');
  await page.evaluate(() => {
    var el = document.getElementById('hint');
    if (el) el.textContent = '液态玻璃已就绪 · 拖动玻璃里的凸透镜试试折射';
  });
  await page.waitForTimeout(700);
  await page.locator('.phone').screenshot({ path: resolve(OUT, 'preview-glass.png') });
  console.log('✓ ./docs/images/preview-glass.png');

  // 按住 Dock 中间项 → 升起液态透镜
  await page.evaluate(() => window.__pressDock());
  await page.evaluate(() => {
    var el = document.getElementById('hint');
    if (el) el.textContent = '按住 Dock 选中项升起透镜 · 拖动跟手 · 松手吸附';
  });
  await page.waitForTimeout(320);
  await page.locator('.phone').screenshot({ path: resolve(OUT, 'preview-glass-press.png') });
  console.log('✓ ./docs/images/preview-glass-press.png');

  // 按住滑块并拖动 → 滑块升起为透镜形态
  await page.evaluate(() => window.__pressSlider());
  await page.waitForTimeout(260);
  await page.evaluate(() => window.__sliderDragTo && window.__sliderDragTo(0.78));
  await page.waitForTimeout(420);
  await page.evaluate(() => {
    var el = document.getElementById('hint');
    if (el) el.textContent = '按住滑块拖动：升起为透明透镜，折射下方的轨道与湖面';
  });
  await page.locator('.phone').screenshot({ path: resolve(OUT, 'preview-glass-slider.png') });
  console.log('✓ ./docs/images/preview-glass-slider.png');
}

const only = process.argv[2] || 'all';
if (only === 'all' || only === 'pages') {
  await shootHtml(homePage(), resolve(OUT, 'preview-home.png'), true);
  await shootHtml(basicPage(), resolve(OUT, 'preview-basic.png'), true);
  await shootHtml(formPage(), resolve(OUT, 'preview-form.png'), true);
  await shootHtml(dataPage(), resolve(OUT, 'preview-data.png'), true);
  await shootHtml(feedbackPage(false), resolve(OUT, 'preview-feedback.png'), true);
  await shootHtml(feedbackPage(true), resolve(OUT, 'preview-dialog.png'), false);
  await shootHtml(navigationPage(), resolve(OUT, 'preview-navigation.png'), true);
}
if (only === 'all' || only === 'glass') {
  await shootGlass();
}
await browser.close();
console.log('完成。');
