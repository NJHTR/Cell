/**
 * 生成文档截图（scripts/preview.mjs）
 *
 * 1) 常规组件页：抽取 miniprogram_dist 里真实的 WXSS，配一份等价 HTML 结构，
 *    用 Playwright 以 375 宽 @2x 截图 → docs/images/preview-*.png
 * 2) 液态玻璃页：在浏览器里直接运行 miniprogram_dist/glass/*.js 的 WebGL 引擎
 *    （注入 wx.createOffscreenCanvas 等最小适配层），真实渲染 Dock 与液态玻璃容器并截图。
 *
 * 用法：node scripts/preview.mjs
 * 依赖：playwright（或设置环境变量 PLAYWRIGHT_PATH 指向 playwright/index.mjs；本机有 Chrome/Edge 亦可）
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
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
// 浏览器不识别 rpx：按 375 设计稿 1rpx = 0.5px 换算，保证预览与小程序一致
css = css.replace(/([\d.]+)rpx/g, (m, n) => parseFloat(n) / 2 + 'px');

const previewCss = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #ffffff; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; -webkit-font-smoothing: antialiased; }
input { border: 0; outline: 0; background: transparent; padding: 0; font-family: inherit; }
input::placeholder { color: var(--cell-ink-2, #93a1b2); }
img { display: block; }
.phone { position: relative; width: 375px; height: 812px; overflow: hidden; background: #EEF5FE; transform: translateZ(0); }
.phone--tall { height: auto; min-height: 812px; }
.phone .page { min-height: 812px; }
.mock-status { position: absolute; top: 0; left: 0; right: 0; height: 44px; z-index: 60; display: flex; align-items: center; justify-content: space-between; padding: 10px 28px 0; color: #10151C; pointer-events: none; }
.mock-status__time { font-size: 15px; font-weight: 600; letter-spacing: .3px; }
.mock-status__icons { display: flex; align-items: center; gap: 6px; opacity: .92; }
`;

const BG_BASE64 = readFileSync(resolve(ROOT, 'demo/assets/bg-sky.jpg')).toString('base64');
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
  const cls = `cell-btn cell-btn--${o.type || 'default'} cell-btn--${o.size || 'default'} ${o.round ? 'is-round' : ''} ${o.plain ? 'is-plain' : ''} ${o.block ? 'is-block' : ''} ${o.disabled ? 'is-disabled' : ''}`;
  const lead = o.loading
    ? '<div class="cell-btn__spinner"></div>'
    : o.icon
      ? `<div class="cell-ic cell-ic--${o.icon} cell-btn__icon"></div>`
      : '';
  return `<div class="${cls}">${lead}<div class="cell-btn__text">${esc(text)}</div></div>`;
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

const group = (title, inner) => `<div class="section"><div class="section__title">${esc(title)}</div>${inner}</div>`;

const tag = (type, effect, text, o = {}) =>
  `<div class="cell-tag cell-tag--${type} cell-tag--${effect} cell-tag--${o.size || 'default'} ${o.round ? 'is-round' : ''}"><span class="cell-tag__text">${esc(text)}</span>${o.closable ? '<div class="cell-ic cell-ic--close cell-tag__close"></div>' : ''}</div>`;

const inputHtml = (o = {}) => `
<div class="cell-input ${o.size === 'large' ? 'cell-input--large' : ''} ${o.disabled ? 'is-disabled' : ''}">
  ${o.prefix ? `<div class="cell-ic cell-ic--${o.prefix} cell-input__icon"></div>` : ''}
  <input class="cell-input__inner cell-input__inner--${o.align || 'left'}" value="${attrs(o.value || '')}" placeholder="${attrs(o.placeholder || '')}" />
  ${o.clearable ? '<div class="cell-ic cell-ic--close cell-input__clear"></div>' : ''}
</div>`;

const switchHtml = (o = {}) =>
  `<div class="cell-switch ${o.size === 'small' ? 'cell-switch--small' : ''} ${o.on ? 'is-on' : ''} ${o.disabled ? 'is-disabled' : ''}" style="${o.on && o.color ? 'background:' + o.color + ';' : ''}"><div class="cell-switch__knob"></div></div>`;

const sliderHtml = (percent, value, o = {}) => `
<div class="cell-slider ${o.disabled ? 'is-disabled' : ''}">
  <div class="cell-slider__wrap">
    <div class="cell-slider__track"><div class="cell-slider__fill" style="width:${percent}%;${o.color ? 'background:' + o.color : ''}"></div></div>
    <div class="cell-slider__thumb" style="left:${percent}%;${o.color ? 'border-color:' + o.color : ''}"></div>
  </div>
  ${o.showValue ? `<span class="cell-slider__value">${value}</span>` : ''}
</div>`;

const checkboxHtml = (label, checked, disabled) =>
  `<div class="cell-checkbox ${checked ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}"><div class="cell-checkbox__box">${checked ? '<div class="cell-ic cell-ic--check cell-checkbox__mark"></div>' : ''}</div><div class="cell-checkbox__label">${esc(label)}</div></div>`;

const radioHtml = (label, checked, disabled) =>
  `<div class="cell-radio ${checked ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}"><div class="cell-radio__box">${checked ? '<div class="cell-radio__dot"></div>' : ''}</div><div class="cell-radio__label">${esc(label)}</div></div>`;

const tabsHtml = (type, list, activeIndex, scrollable) => `
<div class="cell-tabs cell-tabs--${type} ${scrollable ? 'is-scrollable' : ''}">
  <div class="cell-tabs__scroll">
    <div class="cell-tabs__inner">
      <div class="cell-tabs__indicator" style=""></div>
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
function homePage() {
  const groups = [
    ['基础组件', [['Icon 图标', 'star', '45 个单线内置图标 + 图片图标'], ['Button 按钮', 'check-circle', '4 种类型 · 3 种尺寸 · 加载态'], ['Cell 单元格', 'grid', '单元格 / 单元格组 / 分割线']]],
    ['表单组件', [['Form 表单', 'doc', '校验规则 · 错误提示 · 统一提交'], ['Input 输入框 · Switch 开关', 'edit', '受控输入 / 清空 / 密码 / 开关'], ['Slider 滑块 · Checkbox · Radio', 'settings', '拖动滑块 / 复选 / 单选']]],
    ['数据展示', [['Card 卡片', 'book', '标题 / 附加操作 / 三种阴影 / 玻璃材质'], ['Tag 标签 · Badge 徽标', 'star', '5 种语义 × 3 种效果'], ['Avatar 头像 · Progress 进度条', 'image', '头像 / 四种状态进度']]],
  ];
  const body = `
  <div class="page-body">
    <div class="hero">
      <div class="hero__title">Cell UI</div>
      <div class="hero__sub">微信小程序 · 液态玻璃 × 磨砂玻璃组件库</div>
      <div class="hero__tags">${tag('primary', 'light', '28 个组件')}${tag('success', 'light', 'WebGL 真折射')}${tag('warning', 'light', '深浅双主题')}${tag('info', 'light', '零依赖')}</div>
    </div>
    <div class="demo-box row row--between mt-16">
      <div><div class="switch-title">深色主题</div><div class="muted mt-4">所有组件通过令牌自动切换</div></div>
      ${switchHtml({ on: false })}
    </div>
    <div class="mt-16">${btn('体验 WebGL 液态玻璃', { type: 'primary', round: true, block: true, icon: 'sparkle' })}</div>
    ${groups
      .map(
        ([title, items]) =>
          cellGroup(
            title,
            items
              .map((it, i) => cell({ title: it[0], label: it[2], icon: it[1], arrow: true, border: i !== items.length - 1 }))
              .join('')
          )
      )
      .join('')}
  </div>`;
  return pageShell(null, homeNav(), body, true);
}

function homeNav() {
  return `
<div class="cell-nav-bar is-fixed has-border" style="z-index:100;padding-top:44px">
  <div class="cell-nav-bar__inner" style="height:44px">
    <div class="cell-nav-bar__left"></div>
    <div class="cell-nav-bar__title"><span class="cell-nav-bar__title-text">Cell UI</span></div>
    <div class="cell-nav-bar__right"></div>
  </div>
  <div class="cell-nav-bar__border"></div>
</div>
<div style="height:88px"></div>`;
}

function basicPage() {
  const icons = ['home', 'chat', 'doc', 'book', 'user', 'bell', 'star', 'heart', 'grid', 'search', 'settings', 'check', 'plus', 'minus', 'mail', 'cal', 'clock', 'shield', 'alert', 'cam', 'location', 'phone', 'image', 'download', 'upload', 'share', 'edit', 'trash', 'lock', 'more', 'filter', 'coin', 'eye', 'eye-off', 'info', 'check-circle', 'close', 'menu', 'back', 'chev', 'caret', 'arrow-right', 'arrow-up', 'arrow-down', 'sparkle'].filter((n) => n !== 'coin');
  const body = `
  <div class="page-body">
    ${group(
      'Icon 图标',
      `<div class="demo-box">
        <div class="icon-grid">${icons.map((n) => `<div class="icon-cell"><div class="cell-ic cell-ic--${n}" style="width:22px;height:22px"></div></div>`).join('')}</div>
        <div class="row mt-12">${iconHtml('heart', 20, '#FF6B5E')}${iconHtml('star', 26, '#D98600')}${iconHtml('sparkle', 30, '#1F7AEC')}${iconHtml('search', 22, '#1E9E72')}${iconHtml('bell', 24, '#8FC6FF')}${iconHtml('refresh', 24)}</div>
      </div>`
    )}
    ${group(
      'Button 按钮',
      `<div class="demo-box col">
        <div class="row">${btn('主要按钮', { type: 'primary' })}${btn('次要按钮')}${btn('文字按钮', { type: 'ghost' })}${btn('危险按钮', { type: 'danger' })}</div>
        <div class="row">${btn('大按钮', { type: 'primary', size: 'large' })}${btn('默认', { type: 'primary' })}${btn('小按钮', { type: 'primary', size: 'small' })}</div>
        <div class="row">${btn('胶囊圆角', { type: 'primary', round: true, icon: 'check' })}${btn('朴素主要', { type: 'primary', plain: true })}${btn('朴素次要', { plain: true })}${btn('朴素危险', { type: 'danger', plain: true })}</div>
        <div class="row">${btn('禁用', { disabled: true })}${btn('加载中', { type: 'primary', loading: true })}</div>
        ${btn('占满整行', { type: 'primary', round: true, block: true, icon: 'plus' })}
      </div>`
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
          cell({ title: '默认 · 蓝色三角', label: 'status=default / tone=blue', status: 'default', value: '待验收', tone: 'blue' }) +
          cell({ title: '普通行', value: '说明', border: false })
      ) +
        `<div class="mt-16">${cellGroup(
          '其它状态',
          cell({ title: '禁用', label: 'disabled', icon: 'lock', disabled: true, arrow: true }) +
            cell({ title: '带图标与值', icon: 'bell', value: '3 条新消息', tone: 'blue', arrow: true, border: false })
        )}</div>`
    )}
  </div>`;
  return pageShell('基础组件', navBar('基础组件'), body, true);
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
        ${formItem('姓名', true, inputHtml({ value: '周建国', clearable: true }))}
        ${formItem('手机号', true, inputHtml({ placeholder: '请输入手机号', clearable: true }))}
        <div class="cell-form-item cell-form-item--left">
          <div class="cell-form-item__label" style="width:76px"><span class="cell-form-item__req">*</span><span class="cell-form-item__label-text">手机号</span></div>
          <div class="cell-form-item__content">${inputHtml({ placeholder: '请输入手机号', value: '1380013', clearable: true })}<div class="cell-form-item__error">手机号格式不正确</div></div>
        </div>
        ${formItem('邮箱', false, inputHtml({ placeholder: '选填', clearable: true }))}
        ${formItem('密码', true, inputHtml({ type: 'password', placeholder: '至少 6 位' }))}
        <div class="row mt-12">${btn('提交校验', { type: 'primary', round: true })}${btn('清除校验', { round: true })}</div>
      </div>`
    )}
    ${group(
      'Input 输入框',
      `<div class="col">
        ${inputHtml({ placeholder: '基础输入', prefix: 'user', clearable: true })}
        ${inputHtml({ placeholder: '禁用状态', disabled: true, value: '不可编辑' })}
        ${inputHtml({ placeholder: '只读状态', value: '只读内容' })}
        ${inputHtml({ placeholder: '右对齐', align: 'right', value: '188.00' })}
        ${inputHtml({ placeholder: '大尺寸', size: 'large', prefix: 'search', clearable: true })}
      </div>`
    )}
    ${group(
      'Switch 开关',
      `<div class="demo-box col">
        <div class="row row--between"><span class="muted">消息通知</span>${switchHtml({ on: true })}</div>
        <div class="row row--between"><span class="muted">小尺寸</span>${switchHtml({ on: true, size: 'small' })}</div>
        <div class="row row--between"><span class="muted">自定义颜色</span>${switchHtml({ on: true, color: '#1E9E72' })}</div>
        <div class="row row--between"><span class="muted">禁用</span>${switchHtml({ on: true, disabled: true })}</div>
      </div>`
    )}
    ${group(
      'Slider 滑块',
      `<div class="demo-box col">
        <div class="row row--between"><span class="muted">步长 5（拖动后松手触发 change）</span><span class="value">40</span></div>
        ${sliderHtml(40, 40)}
        <div class="row row--between mt-8"><span class="muted">0-10 · 自定义颜色</span><span class="value">6</span></div>
        ${sliderHtml(60, 6, { color: '#1E9E72' })}
        <div class="row row--between mt-8"><span class="muted">禁用</span></div>
        ${sliderHtml(60, 60, { disabled: true, showValue: true })}
      </div>`
    )}
    ${group(
      'Checkbox 复选框 / Radio 单选框',
      `<div class="demo-box">
        <div class="cell-checkbox-group">${checkboxHtml('巡视检查', true)}${checkboxHtml('旁站', false)}${checkboxHtml('验收', false)}${checkboxHtml('见证', false)}${checkboxHtml('禁用项', false, true)}</div>
        <div class="muted mt-8">已选：inspect</div>
        <div class="cell-radio-group mt-12">${radioHtml('初级', false)}${radioHtml('中级', true)}${radioHtml('高级', false)}${radioHtml('专家（禁用）', false, true)}</div>
      </div>`
    )}
  </div>`;
  return pageShell('表单组件', navBar('表单组件'), body, true);
}

function dataPage() {
  const card = (title, extra, text, cls = '') => `
  <div class="cell-card ${cls}">
    <div class="cell-card__header"><span class="cell-card__title">${esc(title)}</span><div class="cell-card__extra"><span>${esc(extra || '')}</span></div></div>
    <div class="cell-card__body"><div class="card-text">${esc(text)}</div></div>
  </div>`;
  const badge = (val, iconName, dot, color) => `
  <div class="cell-badge">
    <div class="badge-box"><div class="cell-ic cell-ic--${iconName}" style="width:24px;height:24px"></div></div>
    <div class="cell-badge__tag ${dot ? 'is-dot' : ''}" style="${color ? 'background:' + color + ';' : ''}">${dot ? '' : val}</div>
  </div>`;
  const progress = (p, status, color, noText, stroke) => `
  <div class="cell-progress">
    <div class="cell-progress__track" style="height:${stroke || 6}px;border-radius:${stroke || 6}px"><div class="cell-progress__inner cell-progress__inner--${status || 'normal'}" style="width:${p}%;${color ? 'background:' + color + ';' : ''}"></div></div>
    ${noText ? '' : `<span class="cell-progress__text">${p}%</span>`}
  </div>`;
  const avatar = (inner, size, style) => `<div class="cell-avatar" style="width:${size}px;height:${size}px;border-radius:50%;${style || ''}">${inner}</div>`;
  const body = `
  <div class="page-body">
    ${group(
      'Card 卡片',
      `<div class="col">
        ${card('默认卡片', '查看全部', '圆角 16px、白底、1px 细线、默认带柔和阴影（shadow="always"）。', 'cell-card--always has-border')}
        ${card('无阴影卡片', '', 'shadow="never" · 只有 1px 细线，适合嵌套在其它卡片内。', 'has-border')}
        <div class="glass-bg">
          ${card('磨砂玻璃卡片', '', 'glass="frost" · CSS 近似磨砂（WebGL 真折射请用 c-liquid-glass）。', 'cell-card--frost')}
          <div class="mt-12">${card('液态玻璃卡片', '', 'glass="liquid" · 渐变 + 内高光 + 双层描边。', 'cell-card--liquid')}</div>
        </div>
      </div>`
    )}
    ${group(
      'Tag 标签',
      `<div class="demo-box col">
        <div class="row">${['primary', 'success', 'warning', 'danger', 'info'].map((t) => tag(t, 'light', { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' }[t])).join('')}</div>
        <div class="row">${['primary', 'success', 'warning', 'danger', 'info'].map((t) => tag(t, 'dark', { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' }[t])).join('')}</div>
        <div class="row">${['primary', 'success', 'warning', 'danger', 'info'].map((t) => tag(t, 'plain', { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' }[t])).join('')}</div>
        <div class="row">${tag('primary', 'light', '胶囊圆角', { round: true })}${tag('success', 'light', '小尺寸', { size: 'small' })}${tag('primary', 'light', '待验收', { closable: true })}${tag('success', 'light', '已归档', { closable: true })}${tag('warning', 'light', '整改中', { closable: true })}</div>
      </div>`
    )}
    ${group(
      'Badge 徽标',
      `<div class="demo-box row badge-row">${badge('3', 'bell')}${badge('99+', 'chat')}${badge('8', 'mail')}${badge('', 'star', true)}${badge('0', 'heart')}${badge('VIP', 'shield', false, '#1E9E72')}</div>`
    )}
    ${group(
      'Avatar 头像',
      `<div class="demo-box row">
        ${avatar('<span class="cell-avatar__text" style="font-size:13px">周</span>', 32)}
        ${avatar('<span class="cell-avatar__text" style="font-size:18px">周建国</span>', 44, 'background:#1F7AEC;color:#fff')}
        ${avatar('<div class="cell-ic cell-ic--user cell-avatar__icon" style="width:24px;height:24px"></div>', 48)}
        ${avatar('<span class="cell-avatar__text" style="font-size:17px">A</span>', 40, 'border-radius:10px !important')}
        ${avatar('<div class="cell-ic cell-ic--user cell-avatar__icon" style="width:20px;height:20px"></div>', 40, 'background:#1E9E72;color:#fff;border-radius:10px !important')}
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
  </div>`;
  return pageShell('数据展示', navBar('数据展示'), body, true);
}

function feedbackPage(dialogOpen) {
  const body = `
  <div class="page-body">
    ${group('Dialog 弹窗', `<div class="demo-box row">${btn('基础弹窗', { type: 'primary', round: true })}${btn('自定义内容', { round: true })}</div>`)}
    ${group(
      'Popup 弹出层',
      `<div class="demo-box row">${['底部', '居中', '顶部', '左侧', '右侧'].map((t) => btn(t, { size: 'small', round: true })).join('')}</div>`
    )}
    ${group('ActionSheet 动作面板', `<div class="demo-box row">${btn('选择操作方式', { round: true })}</div>`)}
    ${group(
      'Toast 轻提示',
      `<div class="demo-box row">${['文本', '成功', '失败', '警告', '加载中'].map((t) => btn(t, { size: 'small', round: true })).join('')}</div>`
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
      <div class="cell-dialog__title">删除这条记录？</div>
      <div class="cell-dialog__body"><span class="cell-dialog__text">删除后无法恢复，请确认是否继续。</span></div>
      <div class="cell-dialog__footer">
        <div class="cell-dialog__btn cell-dialog__btn--cancel">取消</div>
        <div class="cell-dialog__btn cell-dialog__btn--confirm">删除</div>
      </div>
    </div>
  </div>`
    : '';
  return pageShell('反馈组件', navBar('反馈组件'), body + dialog, !!dialogOpen ? true : true, dialogOpen);
}

function navigationPage() {
  const inlineNav = (title, left, border = true) => `
  <div class="demo-box demo-nav${border ? '' : ''}">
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
    ${group('NavBar 顶部导航', inlineNav('内联导航 · 左侧菜单', 'menu') + `<div class="mt-12">${inlineNav('无左侧按钮', 'none')}</div><div class="mt-12">${inlineNav('右侧插槽', 'back', false)}</div>`)}
    ${group('Tabs 标签页', `<div class="demo-box">${lineTabs}<div class="muted mt-12">line 类型 · 当前：全部</div></div><div class="demo-box mt-12">${pillTabs}<div class="muted mt-12">pill 类型（支持角标）· 当前：todo</div></div><div class="demo-box mt-12">${longTabs}<div class="muted mt-12">scrollable · 当前：本周</div></div>`)}
    ${group(
      'TabBar 底部标签栏',
      `<div class="tabbar-demo">${cssTabBar([{ icon: 'home', label: '首页' }, { icon: 'chat', label: '消息', badge: 3 }, { icon: 'doc', label: '记录' }, { icon: 'book', label: '资料' }, { icon: 'user', label: '我' }], 0)}</div>
      <div class="muted mt-8">CSS 降级版（未传 src 时自动使用）</div>
      <div class="mt-12">${btn('查看 WebGL 液态玻璃 Dock', { type: 'primary', round: true, block: true, icon: 'sparkle' })}</div>`
    )}
  </div>`;
  return pageShell('导航组件', navBar('导航组件'), body, true);
}

function pageShell(title, nav, body, tall, centerDialog) {
  // 为内联 tabs 指示器计算位置（浏览器里直接量一下更简单，这里用脚本在加载后测量）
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
  // 与组件 JS 相同的测量逻辑：定位 Tabs 指示器与 Slider 无需处理（已内联）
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

/* ---------------- WebGL 液态玻璃页（在浏览器里运行真实引擎） ---------------- */
function bundleGlassEngine() {
  const files = {
    core: resolve(DIST, 'glass/core.js'),
    icons: resolve(DIST, 'glass/icons.js'),
    'dock-engine': resolve(DIST, 'glass/dock-engine.js'),
    'surface-engine': resolve(DIST, 'glass/surface-engine.js'),
  };
  const parts = [];
  for (const [id, file] of Object.entries(files)) {
    const code = readFileSync(file, 'utf8')
      .replace(/require\('\.\/core'\)/g, "require('core')")
      .replace(/require\('\.\/icons'\)/g, "require('icons')");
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
    SurfaceRenderer: require('surface-engine').SurfaceRenderer
  };
})();`;
}

function glassHarnessHtml() {
  const pageCss = stripImports(readFileSync(resolve(ROOT, 'demo/pages/glass/index.wxss'), 'utf8'));
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8" /><style>${previewCss}\n${css}\n${pageCss}
.phone .glass-page { position: absolute; left: 0; top: 0; width: 375px; height: 812px; }
.glass-bg { position: absolute; left: 0; top: 0; width: 375px; height: 812px; object-fit: fill; z-index: 0; }
</style></head>
<body>
<div class="phone">
  <div class="glass-page">
    <img class="glass-bg" src="${BG_SRC}" />
    <div class="glass-top" style="padding-top: 84px">
      <div class="row">
        <div class="cell-tag cell-tag--primary cell-tag--dark cell-tag--default"><span class="cell-tag__text">WebGL 液态玻璃</span></div>
        <div class="cell-tag cell-tag--success cell-tag--dark cell-tag--default"><span class="cell-tag__text">真折射</span></div>
      </div>
      <div class="glass-title">拖动透镜 · 按压 Dock</div>
      <div class="glass-hint" id="hint">正在初始化 WebGL…</div>
    </div>

    <div class="glass-card" style="position: absolute; left: 20px; top: 212px; width: 335px; height: 220px; margin: 0;">
      <canvas id="surfaceCanvas" style="position: absolute; left: -18px; top: -18px; width: 371px; height: 256px; background: transparent;"></canvas>
      <div class="glass-card__inner" style="position: relative; z-index: 1; height: 100%;">
        <div class="glass-card__title">Liquid Glass</div>
        <div class="glass-card__desc">玻璃面板真实折射背景；拖动凸透镜可放大并弯曲下方天空与云层。</div>
      </div>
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
  surfaceCanvas.createImage = function () { return new Image(); };
  dockCanvas.createImage = function () { return new Image(); };
  var sr = surfaceCanvas.getBoundingClientRect();
  window.__surface = new __glass.SurfaceRenderer({
    canvas: surfaceCanvas,
    rect: { left: sr.left, top: sr.top, width: sr.width, height: sr.height },
    pad: 18, windowWidth: 375, windowHeight: 812, pixelRatio: 2,
    src: bgSrc, radius: 26, blur: 6, refraction: 16, tintAlpha: 0.06,
    lens: true, lensSize: 92, lensZoom: 1.18,
    onReady: function () { window.__surfaceReady = true; },
    onError: function (m) { window.__errors.push('surface: ' + m); }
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
    active: 0, src: bgSrc, theme: 'light',
    onChange: function () {},
    onReady: function () { window.__dockReady = true; },
    onError: function (m) { window.__errors.push('dock: ' + m); }
  });
  if (window.__surface) window.__surface.touchStart(246, 306);
};
window.__pressDock = function () {
  var d = window.__dock;
  if (!d) return;
  d.touchStart({ x: d.padX + d.pad + d.slotW * 2.5, y: d.padY + d.dockH / 2 });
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
    await page.waitForFunction(() => (window.__dockReady && window.__surfaceReady) || window.__errors.length > 0, null, { timeout: 20000 });
  } catch (e) {
    console.log('[glass] wait timeout');
  }
  const errs = await page.evaluate(() => window.__errors.slice());
  const flags = await page.evaluate(() => ({ dockReady: !!window.__dockReady, surfaceReady: !!window.__surfaceReady }));
  console.log('[glass]', JSON.stringify(flags), errs.length ? 'errors=' + JSON.stringify(errs) : 'no errors');
  await page.evaluate(() => {
    var el = document.getElementById('hint');
    if (el) el.textContent = '液态玻璃已就绪 · 拖动玻璃里的凸透镜试试折射';
  });
  await page.waitForTimeout(700);
  await page.locator('.phone').screenshot({ path: resolve(OUT, 'preview-glass.png') });
  console.log('✓ ./docs/images/preview-glass.png');

  // 按下 Dock 中间项 → 升起液态透镜
  await page.evaluate(() => window.__pressDock());
  await page.evaluate(() => {
    var el = document.getElementById('hint');
    if (el) el.textContent = '按住 Dock 选中项升起透镜 · 拖动跟手 · 松手吸附';
  });
  await page.waitForTimeout(320);
  await page.locator('.phone').screenshot({ path: resolve(OUT, 'preview-glass-press.png') });
  console.log('✓ ./docs/images/preview-glass-press.png');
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
