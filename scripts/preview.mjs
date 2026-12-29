/**
 * 生成文档用的「预设效果」截图（scripts/preview.mjs）
 *
 * 做法：把 miniprogram_dist 里真实的 WXSS 抽出来，配一份等价 HTML 结构，
 * 用 Playwright 无头浏览器以 375×812 @2x 截图，输出到 docs/images/preview-*.png。
 * 这样文档里的截图和组件真实样式同源，改完样式重跑即可刷新截图。
 *
 * 依赖：playwright（本机未安装时可设环境变量 PLAYWRIGHT_PATH 指向 index.mjs）
 * 用法：node scripts/preview.mjs
 */
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const { buildDockItems } = require('../demo/utils/icons.js');

let playwright;
try {
  playwright = await import('playwright');
} catch {
  const fallback = process.env.PLAYWRIGHT_PATH || 'D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs';
  playwright = await import(pathToFileURL(fallback).href);
}
const { chromium } = playwright;

/* ---------------- 样式拼装：与组件同源 ---------------- */
const DIST = resolve(ROOT, 'miniprogram_dist');
const comps = ['c-glass', 'c-dock', 'c-nav-bar', 'c-sheet', 'c-cell', 'c-segmented', 'c-composer', 'c-bubble', 'c-hero-stat', 'c-search-bar'];

const stripImports = (css) => css.replace(/@import\s+["'][^"']+["'];?/g, '');
const stripHost = (css) => css.replace(/:host\s*\{[^}]*\}/g, '');

let css = readFileSync(resolve(DIST, 'tokens.wxss'), 'utf8');
css += '\n' + readFileSync(resolve(DIST, 'base.wxss'), 'utf8');
for (const c of comps) {
  css += `\n/* ${c} */\n` + stripHost(stripImports(readFileSync(resolve(DIST, c, 'index.wxss'), 'utf8')));
}
css += '\n/* demo app */\n' + stripImports(readFileSync(resolve(ROOT, 'demo/app.wxss'), 'utf8'));
for (const p of ['work', 'agent', 'me', 'lab']) {
  css += `\n/* demo ${p} */\n` + readFileSync(resolve(ROOT, 'demo/pages', p, 'index.wxss'), 'utf8');
}

/* 仅在预览页生效的浏览器重置 */
const previewCss = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #ffffff; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; -webkit-font-smoothing: antialiased; }
input { border: 0; outline: 0; background: transparent; padding: 0; font-family: inherit; }
input::placeholder { color: var(--cell-ink-2, #93a1b2); }
img { display: block; }
span { display: inline-block; }
.phone { position: relative; width: 375px; height: 812px; overflow: hidden; background: #EEF5FE; transform: translateZ(0); }
.phone--tall { height: auto; min-height: 812px; }
.phone .page { min-height: 812px; }
.mock-status { position: absolute; top: 0; left: 0; right: 0; height: 44px; z-index: 60; display: flex; align-items: center; justify-content: space-between; padding: 10px 28px 0; color: var(--cell-ink-0, #10151C); }
.mock-status__time { font-size: 15px; font-weight: 600; letter-spacing: .3px; }
.mock-status__icons { display: flex; align-items: center; gap: 6px; opacity: .92; }
`;

/* ---------------- HTML 片段（对应组件 WXML 的等价结构） ---------------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const statusBar = () => `
<div class="mock-status">
  <span class="mock-status__time">9:41</span>
  <span class="mock-status__icons">
    <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>
    <svg width="16" height="11" viewBox="0 0 16 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M1 4.2a10 10 0 0 1 14 0"/><path d="M3.6 6.9a6.3 6.3 0 0 1 8.8 0"/><circle cx="8" cy="9.6" r="1" fill="currentColor" stroke="none"/></svg>
    <svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-opacity=".45" stroke-width="1.2"/><rect x="2.4" y="2.4" width="17.6" height="7.2" rx="1.8" fill="currentColor"/><path d="M23 4.2v3.6a2 2 0 0 0 0-3.6z" fill="currentColor" fill-opacity=".6"/></svg>
  </span>
</div>`;

const themeToggle = (theme) => `<div class="theme-toggle">${theme === 'dark' ? '日间' : '夜间'}</div>`;

const navHtml = (theme, title, opts = {}) => `
<div class="cell-nav">
  <div class="cell-nav__left">
    ${opts.noMenu ? '' : '<div class="cell-nav__menu"><div class="cell-ic cell-ic--menu cell-nav__menu-ic"></div></div>'}
  </div>
  <div class="cell-nav__title">
    <span class="cell-nav__title-text">${esc(title)}</span>
    ${opts.noCaret ? '' : '<div class="cell-ic cell-ic--caret cell-nav__caret"></div>'}
  </div>
  <div class="cell-nav__right">${opts.noToggle ? '' : themeToggle(theme)}</div>
</div>`;

const cellHtml = (o) => `
<div class="cell-cell ${o.divider ? 'has-divider' : ''} ${o.clickable ? 'is-clickable' : ''} ${o.done ? 'is-done' : ''}">
  ${o.status && o.status !== 'none' ? `<div class="cell-cell__tri cell-cell__tri--${o.status}"></div>` : ''}
  <div class="cell-cell__main">
    <div class="cell-cell__title"><span class="cell-cell__title-text">${esc(o.title)}</span></div>
    ${o.meta ? `<div class="cell-cell__meta">${esc(o.meta)}</div>` : ''}
  </div>
  <div class="cell-cell__right cell-cell__right--${o.tone || 'none'}">
    ${o.right ? `<span class="cell-cell__right-text">${esc(o.right)}</span>` : ''}
    ${o.chevron ? '<div class="cell-ic cell-ic--chev cell-cell__chev"></div>' : ''}
  </div>
</div>`;

const sheetHtml = (inner, variant = 'flat') => `<div class="cell-sheet cell-sheet--${variant}">${inner}</div>`;

const heroHtml = (o) => `
<div class="cell-hero">
  <div class="cell-hero__top">
    <span class="cell-hero__num">${esc(o.value)}</span>
    <div class="cell-hero__arrow"><div class="cell-ic cell-ic--arrow-up cell-hero__arrow-ic"></div></div>
    <div class="cell-hero__side">
      <span class="cell-hero__label">${esc(o.label)}</span>
      <span class="cell-hero__sub">${esc(o.sub)}</span>
    </div>
  </div>
  <div class="cell-hero__metrics">
    ${o.metrics.map((m) => `
      <div class="cell-hero__metric cell-hero__metric--${m.tone}">
        <div class="cell-ic cell-ic--${m.tone === 'blue' ? 'shield' : m.tone === 'amber' ? 'alert' : 'check-circle'} cell-hero__metric-ic"></div>
        <span class="cell-hero__metric-label">${esc(m.label)}</span>
        <span class="cell-hero__metric-val">${esc(m.value)}</span>
      </div>`).join('')}
  </div>
</div>`;

const segmentedHtml = (options, activeIndex = 0) => `
<div class="cell-seg">
  <div class="cell-seg__blob"></div>
  ${options.map((label, i) => `<div class="cell-seg__item ${i === activeIndex ? 'is-active' : ''}"><span class="cell-seg__label">${esc(label)}</span></div>`).join('')}
</div>`;

const searchHtml = (placeholder) => `
<div class="cell-search">
  <div class="cell-ic cell-ic--search cell-search__icon"></div>
  <input class="cell-search__input" placeholder="${esc(placeholder)}" />
</div>`;

const composerHtml = (placeholder) => `
<div class="cell-composer">
  <div class="cell-ic cell-ic--cam cell-composer__cam"></div>
  <input class="cell-composer__input" placeholder="${esc(placeholder)}" />
  <div class="cell-composer__send"><div class="cell-ic cell-ic--arrow-up cell-composer__send-ic"></div></div>
</div>`;

const bubbleHtml = (role, text) => `<div class="cell-bubble cell-bubble--${role}"><span>${esc(text)}</span></div>`;

const dockHtml = (theme, active, badges) => {
  const items = buildDockItems(theme, badges || {});
  return `
<div class="cell-dock cell-dock--fixed">
  <div class="cell-dock__blob"></div>
  ${items.map((it) => `
    <div class="cell-dock__item ${it.key === active ? 'is-active' : ''}">
      ${it.badge ? `<div class="cell-dock__badge">${it.badge}</div>` : ''}
      <div class="cell-dock__icon-wrap"><img class="cell-dock__icon" src="${it.key === active && it.iconActive ? it.iconActive : it.icon}" /></div>
      <span class="cell-dock__label">${esc(it.label)}</span>
    </div>`).join('')}
</div>`;
};

const phonePage = (theme, content, extraClass = '') => `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8" /><style>${previewCss}\n${css}</style></head>
<body>
<div class="phone ${extraClass}">
  <div class="page ${theme === 'dark' ? 'cell-theme-dark bg-dusk' : 'bg-blueprint'}">
    ${statusBar()}
    <div style="height:44px"></div>
    ${content}
  </div>
</div>
</body></html>`;

/* ---------------- 五个预设页 ---------------- */
function todoScreen(theme) {
  const tasks = [
    { status: 'coral', title: '3号楼 5层梁板砼浇筑旁站', meta: '今天 14:00 · 3号楼 5层', tone: 'amber', right: '25 分钟后', chevron: true },
    { status: 'default', title: '2号楼钢筋隐蔽验收申请', meta: '张工 · 2 小时前 · 3 张现场照片', tone: 'blue', right: '待验收', chevron: true },
    { status: 'down', title: '回复：监理通知单 007 号', meta: '建设单位 · 昨天 16:20', tone: 'gray', right: '待办', chevron: true },
  ];
  return phonePage(
    theme,
    `<div class="screen">
      ${navHtml(theme, '滨江壹号院')}
      <div class="date-line"><div class="cell-ic cell-ic--cal date-line__ic"></div><span>今天 · 12月29日</span></div>
      <div class="gap-20">${heroHtml({ value: 3, label: '项待你处理', sub: '下一项 14:00 开始', metrics: [
        { label: '待验收', value: 2, tone: 'blue' },
        { label: '待整改', value: 1, tone: 'amber' },
        { label: '已完成', value: 4, tone: 'green' },
      ] })}</div>
      <div class="gap-16">${sheetHtml(tasks.map((t, i) => cellHtml({ ...t, divider: i !== 0, clickable: true })).join(''))}</div>
    </div>
    ${dockHtml(theme, 'todo', { todo: 3 })}`
  );
}

function workScreen(theme) {
  const bars = [
    { label: 'W44', value: 6, h: 72 },
    { label: 'W45', value: 3, h: 38 },
    { label: 'W46', value: 7, h: 86 },
    { label: 'W47', value: 2, h: 26 },
    { label: '本周', value: 5, h: 60, current: true },
  ];
  const records = [
    { status: 'green', title: '旁站 · 梁板砼浇筑', meta: '今天 09:20 · 3号楼 4层 · 3 张照片', tone: 'green', right: '已归档' },
    { status: 'coral', title: '隐患 · 临边防护缺失', meta: '11-27 · 2号楼 3层东侧', tone: 'amber', right: '整改中' },
    { status: 'default', title: '巡视 · 基坑支护', meta: '今天 08:30 · 1号楼 · 5 张照片', tone: 'green', right: '已归档' },
  ];
  return phonePage(
    theme,
    `<div class="screen">
      ${navHtml(theme, '工作记录')}
      <div class="date-line"><div class="cell-ic cell-ic--cal date-line__ic"></div><span>本周 · 12月23日 - 12月29日</span></div>
      <div class="gap-16">${segmentedHtml(['本周', '本月', '本季', '全部'], 0)}</div>
      <div class="curve-block">
        <div class="curve-head"><span class="curve-title">隐患趋势</span><span class="curve-sub">近 5 周 · 条</span></div>
        <div class="bars">
          ${bars.map((b) => `<div class="bars__col">
            <span class="bars__val ${b.current ? 'is-current' : ''}">${b.value}</span>
            <div class="bars__track"><div class="bars__fill ${b.current ? 'is-current' : ''}" style="height:${b.h}%"></div></div>
            <span class="bars__label ${b.current ? 'is-current' : ''}">${b.label}</span>
          </div>`).join('')}
        </div>
      </div>
      <div class="gap-16">${sheetHtml(records.map((r, i) => cellHtml({ ...r, divider: i !== 0, clickable: true })).join(''))}</div>
    </div>
    ${dockHtml(theme, 'work', { todo: 3 })}`
  );
}

function agentScreen(theme) {
  return phonePage(
    theme,
    `<div class="agent-screen">
      ${navHtml(theme, '滨江壹号院')}
      <div class="agent-landing">
        <div class="agent-landing__title">下午好，老周</div>
        <div class="agent-landing__desc">今天有 <span class="agent-landing__num">3</span> 项轮到你处理，直接告诉我你要做什么，或拍张现场照片。</div>
        <div class="agent-next">${sheetHtml(cellHtml({ title: '下一项 · 3号楼 5层梁板砼浇筑旁站', meta: '今天 14:00 · 还有 25 分钟', status: 'coral', tone: 'blue', chevron: true, divider: false, clickable: true }))}</div>
        <div class="suggest-row">
          <div class="suggest">记录旁站</div><div class="suggest">巡视检查</div><div class="suggest">拍张照片</div>
        </div>
      </div>
    </div>
    <div class="composer-wrap">${composerHtml('说点什么，或拍张照')}</div>
    ${dockHtml(theme, 'agent', { todo: 3 })}`
  );
}

function kbScreen(theme) {
  const docs = [
    { status: 'default', title: '监理规划', meta: '常用 · 已签认 · 2026-09', tone: 'gray', chevron: true },
    { status: 'default', title: '监理实施细则', meta: '12 份 · 高大模板等', tone: 'gray', chevron: true },
    { status: 'down', title: '施工图纸', meta: '48 份 · 结构 / 建筑', tone: 'gray', chevron: true },
  ];
  return phonePage(
    theme,
    `<div class="screen">
      ${navHtml(theme, '资料库')}
      <div class="gap-14">${searchHtml('搜索规范、图纸、文书')}</div>
      <div class="gap-14">${sheetHtml(docs.map((d, i) => cellHtml({ ...d, divider: i !== 0, clickable: true })).join(''))}</div>
    </div>
    ${dockHtml(theme, 'kb', { todo: 3 })}`
  );
}

function meScreen(theme) {
  const cells = [
    { title: '同步状态', meta: '上次同步 09:02 · 本机 0 条待上传', status: 'default', tone: 'green', right: '已同步', divider: false },
    { title: '设置', meta: '账号安全 · 主题 · 通知', status: 'default', tone: 'gray', chevron: true, clickable: true },
    { title: '组件实验室', meta: '全部组件 · 材质 / 状态 / 主题预设', status: 'coral', tone: 'blue', right: '进入', chevron: true, clickable: true },
  ];
  return phonePage(
    theme,
    `<div class="screen">
      ${navHtml(theme, '我的', { noCaret: true })}
      <div class="profile-card">
        <div class="avatar">周</div>
        <div class="profile-main">
          <div class="profile-name">周建国</div>
          <div class="profile-sub">专业监理工程师 · 滨江壹号院</div>
        </div>
      </div>
      <div class="gap-16">${sheetHtml(cells.map((c, i) => cellHtml({ ...c, divider: i !== 0 })).join(''))}</div>
    </div>
    ${dockHtml(theme, 'me', { todo: 3 })}`
  );
}

function labScreen(theme) {
  const cells = [
    { title: '默认三角 · 蓝', meta: '需要推进 / 待验收', status: 'default', tone: 'blue', right: '待验收', chevron: true, clickable: true },
    { title: '朝下 · 等待中', meta: '灰蓝朝下表示等对方回复', status: 'down', tone: 'gray', right: '待办', clickable: true },
    { title: '紧急 · 珊瑚', meta: '临近截止，需要立即处理', status: 'coral', tone: 'amber', right: '25 分钟后', chevron: true, clickable: true },
    { title: '完成 · 绿', meta: '已归档 / 已处理', status: 'green', tone: 'green', right: '已归档', clickable: true },
    { title: '无三角 · 纯列表', meta: 'status="none"', status: 'none', tone: 'none', right: '普通行', clickable: true },
    { title: '完成态 · 划线', meta: 'done + clickable', status: 'green', tone: 'green', right: '已完成', done: true, clickable: true },
  ];
  return phonePage(
    theme,
    `<div class="screen">
      ${navHtml(theme, '组件实验室')}
      <div class="lab-hint">右上角切换浅色 / 深色主题，所有组件自动跟随令牌；「降级」开关模拟低端机去掉背景模糊后的实心表面。</div>

      <div class="lab-title">c-glass · 玻璃表面</div>
      <div class="lab-stack">
        <div class="cell-glass cell-glass--liquid" style="border-radius:20px"><div class="glass-box"><div class="glass-box__t">液态玻璃 · liquid</div><div class="glass-box__d">渐变玻璃 + 顶部高光 + 双层描边 + 柔和投影</div></div></div>
        <div class="cell-glass cell-glass--frost" style="border-radius:20px"><div class="glass-box"><div class="glass-box__t">磨砂玻璃 · frost</div><div class="glass-box__d">26px 大模糊 + 乳白渐变，适合大块面板</div></div></div>
        <div class="cell-glass cell-glass--flat" style="border-radius:20px"><div class="glass-box"><div class="glass-box__t">扁平卡片 · flat（默认推荐）</div><div class="glass-box__d">白底 + 1px 细线，无阴影无模糊，最克制</div></div></div>
      </div>

      <div class="lab-title">c-nav-bar · 导航行</div>
      <div class="lab-card">${navHtml(theme, '我的', { noCaret: true, noToggle: true })}</div>
      <div class="lab-card lab-card--mt">${navHtml(theme, '纯标题 · 无菜单无箭头', { noMenu: true, noCaret: true, noToggle: true })}</div>

      <div class="lab-title">c-hero-stat · 指标</div>
      <div class="lab-card">${heroHtml({ value: 3, label: '项待你处理', sub: '下一项 14:00 开始', metrics: [
        { label: '待验收', value: 2, tone: 'blue' },
        { label: '待整改', value: 1, tone: 'amber' },
        { label: '已完成', value: 4, tone: 'green' },
      ] })}</div>

      <div class="lab-title">c-segmented · 分段控制</div>
      ${segmentedHtml(['本周', '本月', '本季', '全部'], 0)}

      <div class="lab-title">c-sheet + c-cell · 列表与状态三角</div>
      ${sheetHtml(cells.map((c, i) => cellHtml({ ...c, divider: i !== 0 })).join(''))}

      <div class="lab-title">c-search-bar · 搜索框</div>
      ${searchHtml('搜索规范、图纸、文书')}

      <div class="lab-title">c-bubble · 消息气泡</div>
      <div class="lab-messages">
        ${bubbleHtml('ai', '你好，我是 c-bubble，默认 AI 样式是扁平卡片细线。')}
        ${bubbleHtml('user', '收到，用户气泡是品牌蓝实心 + 右下小尖角。')}
      </div>

      <div class="lab-title">c-composer · 输入条</div>
      ${composerHtml('说点什么，或拍张照')}

      <div class="lab-title">c-dock · 悬浮 Dock</div>
      <div class="lab-hint lab-hint--small">页面底部固定的 Dock 即 c-dock（fixed 模式）：磨砂底座 + 液态玻璃滑块 + 红点角标。</div>
    </div>
    ${dockHtml(theme, 'me', { todo: 3 })}`,
    'phone--tall'
  );
}

/* ---------------- 截图 ---------------- */
const layoutScript = () => {
  document.querySelectorAll('.cell-dock').forEach((dock) => {
    const active = dock.querySelector('.cell-dock__item.is-active');
    const blob = dock.querySelector('.cell-dock__blob');
    if (!active || !blob) return;
    const d = dock.getBoundingClientRect();
    const a = active.getBoundingClientRect();
    blob.style.width = a.width + 'px';
    blob.style.transform = 'translateX(' + (a.left - d.left - 1) + 'px)';
    blob.style.opacity = '1';
  });
  document.querySelectorAll('.cell-seg').forEach((seg) => {
    const active = seg.querySelector('.cell-seg__item.is-active');
    const blob = seg.querySelector('.cell-seg__blob');
    if (!active || !blob) return;
    const d = seg.getBoundingClientRect();
    const a = active.getBoundingClientRect();
    blob.style.width = a.width + 'px';
    blob.style.transform = 'translateX(' + (a.left - d.left - 4) + 'px)';
    blob.style.opacity = '1';
  });
};

const screens = [
  { name: 'todo', fn: todoScreen },
  { name: 'work', fn: workScreen },
  { name: 'agent', fn: agentScreen },
  { name: 'kb', fn: kbScreen },
  { name: 'me', fn: meScreen },
];

const OUT = resolve(ROOT, 'docs/images');
mkdirSync(OUT, { recursive: true });

const browser = await (async () => {
  try {
    return await chromium.launch();
  } catch {
    // 没下载 Playwright 自带浏览器时，回退到本机已安装的 Chrome / Edge
    for (const channel of ['chrome', 'msedge']) {
      try {
        return await chromium.launch({ channel });
      } catch {
        // 继续尝试下一个
      }
    }
    throw new Error('找不到可用浏览器：请执行 npx playwright install chromium，或安装 Chrome / Edge');
  }
})();
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();

async function shoot(html, file, tall) {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.setContent(html, { waitUntil: 'load' });
  if (tall) {
    const h = await page.evaluate(() => document.querySelector('.phone').scrollHeight);
    await page.setViewportSize({ width: 375, height: Math.ceil(h) });
    await page.setContent(html, { waitUntil: 'load' });
  }
  await page.evaluate(layoutScript);
  await page.waitForTimeout(450);
  await page.locator('.phone').screenshot({ path: file });
  console.log('✓', file.replace(ROOT, '.').replace(/\\/g, '/'));
}

for (const s of screens) {
  for (const theme of ['light', 'dark']) {
    await shoot(s.fn(theme), resolve(OUT, `preview-${s.name}-${theme}.png`), false);
  }
}
await shoot(labScreen('light'), resolve(OUT, 'preview-lab-light.png'), true);
await shoot(labScreen('dark'), resolve(OUT, 'preview-lab-dark.png'), true);

await browser.close();
console.log('完成。');
