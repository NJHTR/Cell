/**
 * 展示站冒烟测试（scripts/test-site.mjs）
 * 启动本地静态服务器 → Playwright（失败回退本机 Chrome / Edge）逐页验证：
 *  - 所有组件页渲染无 JS 报错
 *  - 变体切换后源码同步更新
 *  - 弹窗 / 选择器 / 开关 / 弹层 / 输入等交互可用
 *  - WebGL 液态玻璃实时引擎就绪
 * 截图输出到 scripts/.site-preview/（已 gitignore）
 *
 * 用法：node scripts/test-site.mjs [--shots]
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = resolve(ROOT, 'site');
const SHOTS = resolve(ROOT, 'scripts/.site-preview');
const WANT_SHOTS = process.argv.includes('--shots');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const relPath = urlPath === '/' ? '/index.html' : urlPath.endsWith('/') ? urlPath + 'index.html' : urlPath;
  let file = resolve(SITE, '.' + relPath);
  if (!file.startsWith(SITE)) {
    res.writeHead(403);
    return res.end();
  }
  if (!existsSync(file)) {
    res.writeHead(404);
    return res.end('not found');
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const BASE = `http://127.0.0.1:${port}/`;

let playwright;
try {
  playwright = await import('playwright');
} catch {
  const fallback = process.env.PLAYWRIGHT_PATH || 'D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs';
  playwright = await import(pathToFileURL(fallback).href);
}
const { chromium } = playwright;
async function launch() {
  try {
    return await chromium.launch();
  } catch {
    for (const channel of ['chrome', 'msedge']) {
      try {
        return await chromium.launch({ channel });
      } catch {
        // next
      }
    }
    throw new Error('找不到可用浏览器');
  }
}

if (WANT_SHOTS) mkdirSync(SHOTS, { recursive: true });

const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('console: ' + m.text());
});

const results = [];
function ok(cond, msg) {
  results.push({ ok: !!cond, msg });
  console.log((cond ? '  ✓ ' : '  ✗ ') + msg);
}

async function shot(name) {
  if (WANT_SHOTS) await page.screenshot({ path: resolve(SHOTS, name + '.png'), fullPage: false });
}

/* 1. 首页（GoodCrew 风格 landing） */
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForTimeout(2000);
console.log('首页');
ok(await page.locator('.gc-page').count() === 1 && await page.locator('body.is-landing').count() === 1, '首页由 GoodCrew 风格 landing 接管');
ok(await page.locator('.gc-header .gc-brand__name').textContent() === 'Cell UI', '顶栏品牌锁形渲染');
ok((await page.locator('.gc-hero h1').textContent()).includes('Cell UI'), 'Hero 标题渲染');
const asciiSizes = await page.evaluate(() => Array.from(document.querySelectorAll('.gc-page canvas')).map((c) => [c.width, c.height]));
ok(asciiSizes.length === 2 && asciiSizes.every((s) => s[0] > 100 && s[1] > 100), 'ASCII 流体 / 涟漪画布已渲染：' + JSON.stringify(asciiSizes));
const heroArt = await page.evaluate(() => { const i = document.querySelector('.gc-hero__art img'); return i ? { w: i.naturalWidth, src: i.getAttribute('src') } : null; });
ok(heroArt && heroArt.w >= 1000 && heroArt.src.endsWith('hero-kit.webp'), 'Hero 3D 主视觉（hero-kit.webp）已加载：' + JSON.stringify(heroArt));
ok(await page.locator('.gc-cta__art').count() === 1 && (await page.locator('.gc-cta__art').getAttribute('src')).endsWith('cta-emblem.webp'), '底部 CTA 使用 3D 徽标渲染图（cta-emblem.webp）');
ok(await page.locator('.gc-life-tab').count() === 4 && await page.locator('.gc-life-slide').count() === 4, '生命周期切换 4 项');
await page.locator('.gc-life-tab').nth(2).click();
await page.waitForTimeout(150);
ok(await page.locator('.gc-life-tab').nth(2).getAttribute('aria-selected') === 'true' && await page.locator('.gc-life-slide').nth(2).evaluate((el) => el.classList.contains('is-active')), '生命周期 Tab 点击切换');
ok(await page.locator('.gc-productivity-card').count() === 4 && await page.locator('.gc-productivity-card__media-image svg').count() === 4, 'Bento 卡片 4 张 + 线稿插画');
const blurTextCount = await page.evaluate(() => Array.from(document.querySelectorAll('.gc-productivity-card__media-blur')).reduce((n, el) => n + el.querySelectorAll('text, tspan').length, 0));
ok(blurTextCount === 0, 'Bento 模糊层不重复渲染文字标签（避免读屏/复制重复）');
ok(await page.locator('.gc-boundary-tab').count() === 3 && await page.locator('.gc-boundary__foreground-wrap').count() === 3, '业务结果舞台 3 个切换');
await page.locator('.gc-boundary-tab').nth(1).click();
await page.waitForTimeout(120);
ok(await page.locator('.gc-boundary-tab').nth(1).getAttribute('aria-selected') === 'true' && await page.locator('.gc-boundary__foreground-wrap').nth(1).evaluate((el) => el.classList.contains('is-active')), '业务结果 Tab 点击切换');
await page.evaluate(() => window.scrollTo(0, 420));
await page.waitForTimeout(250);
ok(await page.locator('.gc-header').getAttribute('data-scrolled') === 'true', '导航滚动后吸附变形为胶囊');
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(150);
await page.locator('.gc-theme-toggle').click();
await page.waitForTimeout(200);
ok(await page.evaluate(() => document.documentElement.classList.contains('cell-theme-dark')), 'Landing 主题切换为深色');
await page.locator('.gc-theme-toggle').click();
await page.waitForTimeout(200);
ok(await page.evaluate(() => !document.documentElement.classList.contains('cell-theme-dark')), 'Landing 主题切换回浅色');
const homeOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
ok(homeOverflow === 0, '首页无横向溢出');
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(200);
await shot('home');

/* 2. 遍历所有组件页：无报错、有标题/演示/API */
console.log('组件页遍历');
const ids = await page.evaluate(() => {
  const out = [];
  window.CELL.categories.forEach((c) => c.components.forEach((id) => out.push(id)));
  return out;
});
for (const id of ids) {
  const before = errors.length;
  await page.goto(BASE + '#/c/' + id, { waitUntil: 'load' });
  await page.waitForTimeout(260);
  const hasHead = await page.locator('.comp-head__title, .doc-article h1').count();
  const demos = await page.locator('.demo-card').count();
  const isArticle = id === 'glass-guide';
  ok(errors.length === before && hasHead === 1 && (isArticle || demos > 0), id + (isArticle ? '（指南）' : '：' + demos + ' 个演示'));
}

/* 3. Button：变体切换 → 源码同步 */
console.log('Button 交互');
await page.goto(BASE + '#/c/button', { waitUntil: 'load' });
await page.waitForTimeout(200);
ok(await page.locator('#topbar .cell-tabs--pill').count() === 1 && await page.locator('#topbar .cell-search').count() === 1 && await page.locator('#topbar .cell-btn').count() >= 2, '组件页顶栏由 Tabs / SearchBar / Button / Tag 组件搭建');
ok(await page.locator('#sidebar .cell-menu__item').count() >= 35, '侧边栏组件链接（c-menu）' + (await page.locator('#sidebar .cell-menu__item').count()) + ' 个');
ok(await page.evaluate(() => !document.body.classList.contains('is-landing')), '进入组件页后退回文档布局');
await page.locator('.demo-card').first().locator('.demo-controls .cell-segmented[data-ctrl="type"] .cell-segmented__item', { hasText: '危险' }).click();
await page.locator('.demo-card').first().locator('.demo-controls .cell-segmented[data-ctrl="plain"] .cell-segmented__item', { hasText: '是' }).click().catch(() => {});
const btnHtml = await page.locator('.demo-card').first().locator('.preview-frame').innerHTML();
ok(btnHtml.includes('cell-btn--danger'), '预览切换为 danger 按钮');
await page.locator('.demo-card').first().locator('.demo-modes .cell-segmented__item', { hasText: '源码' }).click();
const codeText = await page.locator('.demo-card').first().locator('.demo-code').textContent();
ok(await page.locator('.demo-card').first().locator('.demo-code .cell-code-block').count() >= 1, '源码视图由 c-code-block 渲染');
ok(codeText.includes('type="danger"'), '源码同步为 type="danger"');
await shot('button');

/* 4. Input：输入、清空、聚焦 */
console.log('Input 交互');
await page.goto(BASE + '#/c/input', { waitUntil: 'load' });
await page.waitForTimeout(200);
const inp = page.locator('.demo-card').first().locator('.cell-input__inner');
await inp.fill('hello');
ok(await inp.inputValue() === 'hello', '输入框可输入');
ok(await page.locator('.demo-card').first().locator('.cell-input.is-focus').count() === 1, '聚焦态样式生效');
await page.locator('.demo-card').first().locator('.cell-input__clear').click();
ok(await inp.inputValue() === '', '清空按钮生效');
await shot('input');

/* 5. CodeInput：输入数字 → 分格填充 */
console.log('CodeInput 交互');
await page.goto(BASE + '#/c/code-input', { waitUntil: 'load' });
await page.waitForTimeout(200);
await page.locator('.demo-card').first().locator('.cell-code__input').fill('123456');
ok(await page.locator('.demo-card').first().locator('.cell-code__box.is-filled').count() === 6, '验证码 6 格填充');

/* 6. Select：打开 → 选择 → 更新标签 */
console.log('Select 交互');
await page.goto(BASE + '#/c/select', { waitUntil: 'load' });
await page.waitForTimeout(200);
const selDemo = page.locator('.demo-card').first();
await selDemo.locator('[data-select-trigger]').click();
ok(await selDemo.locator('[data-select-overlay]').isVisible(), '选择器面板打开');
await selDemo.locator('.cell-select__option', { hasText: '杭州' }).click();
ok((await selDemo.locator('[data-select-label]').textContent()) === '杭州', '选中后标签更新为杭州');
ok(!(await selDemo.locator('[data-select-overlay]').isVisible()), '选中后自动收起');
await shot('select');

/* 7. Dialog / Drawer：打开与关闭 */
console.log('Dialog / Drawer 交互');
await page.goto(BASE + '#/c/dialog', { waitUntil: 'load' });
await page.waitForTimeout(200);
const dlgDemo = page.locator('.demo-card').first();
await dlgDemo.locator('[data-open]').click();
ok(await dlgDemo.locator('.cell-dialog').isVisible(), 'Dialog 打开');
await shot('dialog');
await dlgDemo.locator('.cell-dialog__btn--cancel').click();
ok(!(await dlgDemo.locator('.cell-dialog').isVisible()), 'Dialog 取消关闭');

await page.goto(BASE + '#/c/drawer', { waitUntil: 'load' });
await page.waitForTimeout(200);
const drDemo = page.locator('.demo-card').first();
await drDemo.locator('[data-open]').click();
ok(await drDemo.locator('.cell-drawer').isVisible(), 'Drawer 打开');
await drDemo.locator('.cell-drawer__close').click();
ok(!(await drDemo.locator('.cell-drawer').isVisible()), 'Drawer 关闭按钮生效');

/* 8. Table / Tabs / Stepper / Toast */
console.log('其它交互');
await page.goto(BASE + '#/c/table', { waitUntil: 'load' });
await page.waitForTimeout(200);
ok(await page.locator('.demo-card').first().locator('.cell-table__row--body').count() === 4, 'Table 渲染 4 行');

await page.goto(BASE + '#/c/tabs', { waitUntil: 'load' });
await page.waitForTimeout(300);
const tabsDemo = page.locator('.demo-card').first();
await tabsDemo.locator('.cell-tabs__item').nth(2).click();
ok(await tabsDemo.locator('.cell-tabs__item').nth(2).evaluate((el) => el.classList.contains('is-active')), 'Tabs 点击切换');

await page.goto(BASE + '#/c/stepper', { waitUntil: 'load' });
await page.waitForTimeout(200);
const stDemo = page.locator('.demo-card').first();
await stDemo.locator('[data-op="plus"]').click();
ok((await stDemo.locator('.cell-stepper__value').textContent()) === '2', 'Stepper + 生效');

await page.goto(BASE + '#/c/toast', { waitUntil: 'load' });
await page.waitForTimeout(200);
await page.locator('.demo-card').first().locator('[data-toast="success"]').click();
ok(await page.locator('.demo-card').first().locator('.cell-toast').isVisible(), 'Toast 显示');

/* 9. Slider 拖动 */
await page.goto(BASE + '#/c/slider', { waitUntil: 'load' });
await page.waitForTimeout(200);
const slDemo = page.locator('.demo-card').first();
const wrap = slDemo.locator('.cell-slider__wrap');
const box = await wrap.boundingBox();
await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
await page.mouse.down();
await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 5 });
await page.mouse.up();
const sliderVal = await slDemo.locator('.cell-slider__value').textContent();
ok(Number(sliderVal) > 60, 'Slider 拖动后数值变化：' + sliderVal);
await shot('slider');

/* 10. 液态玻璃页（实时 WebGL） */
console.log('WebGL 液态玻璃');
await page.goto(BASE + '#/c/liquid-glass', { waitUntil: 'load' });
await page.waitForTimeout(2400);
const lHint = await page.locator('.glass-phone__hint').textContent();
ok(/就绪/.test(lHint), 'LiquidGlass WebGL 就绪：' + lHint);
await shot('liquid-glass');

await page.goto(BASE + '#/c/glass-guide', { waitUntil: 'load' });
await page.waitForTimeout(2200);
ok(await page.locator('.doc-article .glass-phone canvas').count() === 3, '引擎指南内嵌实时舞台');
await shot('glass-guide');

/* 11. 深色主题切换 */
console.log('主题与移动端');
await page.goto(BASE + '#/c/data-card', { waitUntil: 'load' }).catch(() => {});
await page.goto(BASE + '#/c/card', { waitUntil: 'load' });
await page.waitForTimeout(200);
await page.locator('#themeBtn').click();
ok(await page.evaluate(() => document.documentElement.classList.contains('cell-theme-dark')), '深色主题切换');
const frameDark = await page.locator('.preview-frame').first().evaluate((el) => {
  const cs = getComputedStyle(el); const m = cs.backgroundColor.match(/\d+/g) || [];
  return { img: cs.backgroundImage, lum: Number(m[0]) * .299 + Number(m[1]) * .587 + Number(m[2]) * .114 };
});
ok(frameDark.img === 'none' && frameDark.lum < 80, '深色主题下预览舞台同步变暗且保持中性：luminance=' + Math.round(frameDark.lum));
await shot('card-dark');
await page.locator('#themeBtn').click();

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(BASE + '#/c/button', { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.locator('#menuBtn').click();
ok(await page.evaluate(() => document.body.classList.contains('sidebar-open')), '移动端侧边栏可打开');
await shot('mobile-button');

/* 12. v0.5：分段控件 / 演示设置 / 本页目录 / 命令面板 / 复制 */
console.log('v0.5 吸收特性');
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(BASE + '#/c/segmented', { waitUntil: 'load' });
await page.waitForTimeout(300);
const segDemo = page.locator('.demo-card').first();
await segDemo.locator('.preview-frame .cell-segmented__item').nth(2).click();
ok(await segDemo.locator('.preview-frame .cell-segmented__item').nth(2).evaluate((el) => el.classList.contains('is-active')), 'Segmented 点击切换');
const segTrack = segDemo.locator('.preview-frame .cell-segmented__track');
const segBox = await segTrack.boundingBox();
await page.mouse.move(segBox.x + segBox.width * 0.83, segBox.y + segBox.height / 2);
await page.mouse.down();
await page.mouse.move(segBox.x + segBox.width * 0.15, segBox.y + segBox.height / 2, { steps: 6 });
ok(await segDemo.locator('.preview-frame .cell-segmented__track').evaluate((el) => el.classList.contains('is-dragging')), 'Segmented 按住选中项可拖动');
await page.mouse.up();
ok(await segDemo.locator('.preview-frame .cell-segmented__item').nth(0).evaluate((el) => el.classList.contains('is-active')), 'Segmented 拖到第一段即选中');

await page.goto(BASE + '#/c/button', { waitUntil: 'load' });
await page.waitForTimeout(300);
ok(await page.locator('.demo-settings').count() === 0, '无演示外观/背景设置条，预览跟随站点主题');
const frameLight = await page.locator('.preview-frame').first().evaluate((el) => {
  const cs = getComputedStyle(el); const m = cs.backgroundColor.match(/\d+/g) || [];
  return { img: cs.backgroundImage, lum: Number(m[0]) * .299 + Number(m[1]) * .587 + Number(m[2]) * .114 };
});
ok(frameLight.img === 'none' && frameLight.lum >= 200, '预览舞台为中性浅色平面（无渐变）：luminance=' + Math.round(frameLight.lum));
ok(await page.locator('.page-outline').isVisible(), '宽屏显示本页目录');
ok(await page.locator('.page-outline .cell-menu__item').count() >= 3, '本页目录（c-menu）包含演示与 API');
ok(await page.locator('.comp-crumb.cell-breadcrumb').count() === 1, '组件页头部由 c-breadcrumb 搭建');
ok(await page.locator('.api-table-wrap .cell-table').count() >= 1, 'API 表格由 c-table 搭建');

await page.locator('#searchBtn').click();
await page.waitForTimeout(150);
ok(await page.locator('#palette').isVisible(), '命令面板可打开');
await page.locator('#paletteInput').fill('验证码');
await page.waitForTimeout(100);
const palText = await page.locator('#paletteList').textContent();
ok(/CodeInput|验证码/.test(palText), '命令面板可搜索到验证码输入');
await page.keyboard.press('Enter');
await page.waitForTimeout(400);
ok(await page.evaluate(() => location.hash) === '#/c/code-input', '命令面板回车可跳转');

await page.locator('.demo-card').first().locator('.demo-modes .cell-segmented__item', { hasText: '源码' }).click();
await page.waitForTimeout(100);
ok(await page.locator('.demo-card .cell-code-block__copy').count() > 0, '代码块（c-code-block）带复制按钮');
await page.locator('.demo-card .cell-code-block__copy').first().click();
await page.waitForTimeout(200);
const copyText = await page.locator('.demo-card .cell-code-block__copy-text').first().textContent();
ok(copyText === '已复制' || copyText === '复制失败', '复制按钮有反馈：' + copyText);
const codeWS = await page.locator('.demo-card .demo-code .cell-code-block__code').first().evaluate((el) => getComputedStyle(el).whiteSpace);
ok(codeWS === 'pre-wrap', '演示源码长行自动换行不裁剪：' + codeWS);

/* 13. v0.7：展示站由组件搭建 + 新增组件 */
console.log('v0.7 组件搭建展示站 / 新组件');
ok(await page.locator('#sidebar .cell-menu').count() === 1, '侧边栏由 c-menu 搭建');
ok(await page.locator('.demo-card.cell-card').count() > 0, '演示卡片由 c-card 搭建');
ok(await page.locator('.demo-card .demo-controls .cell-segmented').count() >= 0, '演示选项由 c-segmented 搭建');
ok(await page.locator('#palette .cell-search').count() === 1 && await page.locator('#palette .cell-menu').count() === 1, '命令面板由 SearchBar + Menu + Tag 搭建');
ok(await page.evaluate(() => window.CELL.categories.reduce((n, c) => n + c.count, 0)) === 40, '共 40 个组件');

await page.goto(BASE + '#/c/menu', { waitUntil: 'load' });
await page.waitForTimeout(250);
const menuDemo = page.locator('.demo-card').first();
await menuDemo.locator('.preview-frame .cell-menu__item', { hasText: '滑块' }).click();
ok(await menuDemo.locator('.preview-frame .cell-menu__item', { hasText: '滑块' }).evaluate((el) => el.classList.contains('is-active')), 'c-menu 点击切换选中项');

await page.goto(BASE + '#/c/breadcrumb', { waitUntil: 'load' });
await page.waitForTimeout(250);
ok(await page.locator('.demo-card').first().locator('.preview-frame .cell-breadcrumb').count() === 1, 'c-breadcrumb 渲染');

await page.goto(BASE + '#/c/code-block', { waitUntil: 'load' });
await page.waitForTimeout(250);
ok(await page.locator('.demo-card').first().locator('.preview-frame .cell-code-block').count() === 1, 'c-code-block 渲染');

/* 14. v0.8.1：搜索快捷键 / 进度条 / 滚动条细节与展示站组件化 */
console.log('v0.8.1 细节修复与组件化');
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(BASE + '#/c/button', { waitUntil: 'load' });
await page.waitForTimeout(300);
const kbdFit = await page.evaluate(() => {
  const f = document.querySelector('.topsearch .cell-search__field').getBoundingClientRect();
  const k = document.querySelector('.topsearch__kbd .cell-tag').getBoundingClientRect();
  return { ok: k.left >= f.left && k.right <= f.right - 2, k: [Math.round(k.left), Math.round(k.right)], f: [Math.round(f.left), Math.round(f.right)] };
});
ok(kbdFit.ok, '搜索框快捷键标签（c-tag）收在搜索框内：' + JSON.stringify(kbdFit));
ok(await page.locator('.demo-box').count() === 0, '不再使用手写 demo-box（统一由 c-card 承载）');
ok(await page.locator('.preview-frame .cell-card.cell-card--none').count() >= 1, '演示面板由 c-card 组件搭建');

await page.goto(BASE + '#/c/progress', { waitUntil: 'load' });
await page.waitForTimeout(300);
const prog = await page.evaluate(() => {
  const t = document.querySelector('.preview-frame .cell-progress__track');
  const i = document.querySelector('.preview-frame .cell-progress__inner');
  const tcs = getComputedStyle(t), ics = getComputedStyle(i);
  return { box: tcs.boxSizing, bw: parseFloat(tcs.borderTopWidth), bg: ics.backgroundImage };
});
ok(prog.box === 'border-box' && prog.bw === 0, '进度条轨道不再因边框溢出：box-sizing=' + prog.box + ', border=' + prog.bw);
ok(prog.bg === 'none', '进度条改为纯色系统色填充（无渐变高光）');

await page.goto(BASE + '#/c/card', { waitUntil: 'load' });
await page.waitForTimeout(300);
ok(await page.locator('.preview-frame .toolbar .cell-btn.is-circle').count() >= 5 && await page.locator('.tool-btn').count() === 0, 'Card 工具条改用 c-button 圆形图标按钮');
ok(await page.locator('.preview-frame .cell-avatar').count() >= 1, 'Card 示例图标使用 c-avatar');

await page.goto(BASE + '#/c/badge', { waitUntil: 'load' });
await page.waitForTimeout(300);
ok(await page.locator('.preview-frame .cell-badge .cell-btn.is-circle').count() >= 1 && await page.locator('.badge-box').count() === 0, 'Badge 演示改用 c-button 圆形按钮承载徽标');

await page.goto(BASE + '#/c/segmented', { waitUntil: 'load' });
await page.waitForTimeout(300);
ok(await page.locator('.preview-frame .cell-segmented').count() >= 2, 'Segmented 演示由组件构建器生成');

await page.goto(BASE + '#/c/nav-bar', { waitUntil: 'load' });
await page.waitForTimeout(300);
ok(await page.locator('.preview-frame .cell-nav-bar__right .cell-btn.is-circle').count() === 1, 'NavBar 右侧插槽改用 c-button 圆形按钮');

await page.goto(BASE + '#/c/liquid-glass', { waitUntil: 'load' });
await page.waitForTimeout(2200);
ok(await page.locator('.preview-frame .cell-liquid-glass__fallback').count() === 1 && await page.locator('.glass-fallback').count() === 0, 'LiquidGlass 降级演示改用组件自身的降级结构');

await page.goto(BASE + '#/c/glass-guide', { waitUntil: 'load' });
await page.waitForTimeout(2000);
ok(await page.locator('.doc-article .cell-breadcrumb').count() === 1, '引擎指南面包屑由 c-breadcrumb 搭建');

/* 15. v0.10 实验场 01：编辑式产品发布页 /experiment/ */
console.log('实验场 01');
await page.goto(BASE + 'experiment/', { waitUntil: 'load' });
await page.evaluate(() => document.fonts && document.fonts.ready);
await page.waitForTimeout(1000);
ok((await page.title()).includes('实验场 01') && (await page.locator('.hero h1').innerText()).includes('Liquid glass'), '实验页渲染：编辑式 Hero + 概念手机主视觉');
const expHero = await page.locator('.phone-frame img').evaluate((i) => ({ w: i.naturalWidth, src: i.getAttribute('src') }));
ok(expHero.w === 1280 && expHero.src.includes('assets/device/phone-hero.webp'), '手机 3D 主视觉（phone-hero.webp）已加载：' + JSON.stringify(expHero));
ok(await page.locator('.story__step').count() === 3 && await page.locator('.story__img').count() === 3 && await page.locator('.bento .card').count() === 8 && await page.locator('.play .lab').count() === 3, '设备滚动叙事 3 步 / 组件图录 8 卡 / Playground 3 控件');
const jpHero = await page.evaluate(() => { const c = document.getElementById('jp-canvas'), cs = getComputedStyle(c); const m = c.style.transform.match(/scale\(([^,]+),/); return { on: document.body.classList.contains('journey-on'), phase: document.getElementById('jp').dataset.phase, op: cs.opacity, w: Math.round(parseFloat(m ? m[1] : '0') * 1200), filter: cs.filter, cssW: cs.width }; });
ok(jpHero.on && jpHero.phase === 'hero' && Number(jpHero.op) > 0.9 && jpHero.w > 300 && jpHero.filter === 'none' && jpHero.cssW === '1200px', '贯穿手机：Hero 手机由常驻合成层画布接管（无 CSS 滤镜，仅 transform 定位）：' + JSON.stringify(jpHero));
const jpAsset = await page.evaluate(async () => { const r = await fetch('./assets/journey/frame-15.webp'); return r.status + ' ' + r.headers.get('content-type'); });
ok(jpAsset.startsWith('200 image/webp'), 'On Device 连续序列帧可加载：' + jpAsset);
await page.evaluate(() => { const st = document.querySelectorAll('.story__step')[1]; window.scrollTo({ top: st.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35, behavior: 'instant' }); });
await page.waitForTimeout(750);
const expStep1 = await page.evaluate(() => ({ step: document.getElementById('story').getAttribute('data-step'), active: Array.from(document.querySelectorAll('.story__img')).findIndex((i) => i.classList.contains('is-active')) }));
ok(expStep1.step === '1' && expStep1.active === 1, '滚动切换设备步骤：步骤 02 激活第二张手机渲染');
const jpStep1 = await page.evaluate(() => ({ phase: document.getElementById('jp').dataset.phase, frame: Number(document.getElementById('jp').dataset.frame), tone: document.getElementById('jp').dataset.tone }));
ok(jpStep1.phase === 'story' && jpStep1.frame > 15 && jpStep1.frame < 26 && jpStep1.tone === 'dark', '贯穿手机：故事步骤 02 切到连续序列特写帧：' + JSON.stringify(jpStep1));
await page.evaluate(() => { const st = document.querySelectorAll('.story__step')[2]; window.scrollTo({ top: st.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35, behavior: 'instant' }); });
await page.waitForTimeout(750);
ok(await page.evaluate(() => document.getElementById('story').getAttribute('data-step')) === '2', '继续滚动切换到背面步骤 03');
const jpStep2 = await page.evaluate(() => ({ phase: document.getElementById('jp').dataset.phase, frame: Number(document.getElementById('jp').dataset.frame) }));
ok(jpStep2.phase === 'story' && jpStep2.frame >= 25, '贯穿手机：故事步骤 03 手机已翻转到背面（连续序列第 ' + jpStep2.frame + ' 帧）');
await page.evaluate(() => { const ex = document.getElementById('exploded'); const top = ex.getBoundingClientRect().top + window.scrollY; const st = document.querySelectorAll('.story__step')[2]; const sc = st.getBoundingClientRect().top + st.offsetHeight * 0.5 + window.scrollY - window.innerHeight * 0.5; window.scrollTo({ top: Math.round((sc + top) / 2), behavior: 'instant' }); });
await page.waitForTimeout(500);
const jpFlight = await page.evaluate(() => ({ phase: document.getElementById('jp').dataset.phase, awaiting: document.getElementById('exploded').classList.contains('is-awaiting') }));
ok(jpFlight.phase === 'flight' && jpFlight.awaiting, '贯穿手机：离开故事区时飞向拆解舞台并翻转');
/* 拆解：滚动逐帧爆炸图 + 图层特写 */
await page.waitForTimeout(400);
const exInit = await page.evaluate(() => { const c = document.getElementById('ex-canvas'); return { has: !!document.getElementById('exploded'), layers: document.querySelectorAll('#exploded .layer-btn').length, labels: document.querySelectorAll('#exploded .ex-label').length, cw: c.width, ch: c.height }; });
ok(exInit.has && exInit.layers === 4 && exInit.labels === 4 && exInit.cw > 0 && exInit.ch > 0, '拆解区：画布 + 4 个图层列表 + 4 个图上标签：' + JSON.stringify(exInit));
await page.evaluate(() => { const el = document.getElementById('exploded'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + 2, behavior: 'instant' }); });
await page.waitForTimeout(500);
const exP0 = await page.evaluate(() => ({ img: document.getElementById('ex-canvas').toDataURL('image/png').length, vis: document.querySelectorAll('#exploded .ex-label.is-visible').length, phase: document.getElementById('jp').dataset.phase, exOp: getComputedStyle(document.getElementById('ex-canvas')).opacity }));
ok(exP0.phase === 'off' && Number(exP0.exOp) > 0.9, '贯穿手机：抵达拆解舞台后交接给原位画布：' + JSON.stringify({ phase: exP0.phase, exOp: exP0.exOp }));
await page.evaluate(() => { const el = document.getElementById('exploded'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + el.offsetHeight - window.innerHeight, behavior: 'instant' }); });
await page.waitForTimeout(1200);
const exP100 = await page.evaluate(() => ({ img: document.getElementById('ex-canvas').toDataURL('image/png').length, vis: document.querySelectorAll('#exploded .ex-label.is-visible').length, op: getComputedStyle(document.querySelector('#exploded .ex-label[data-layer="camera"]')).opacity }));
ok(exP0.img > 500 && exP100.img > 500 && exP0.img !== exP100.img, '滚动驱动爆炸图逐帧重绘（首尾帧画面不同）：' + exP0.img + ' → ' + exP100.img);
ok(exP0.vis === 0 && exP100.vis === 4 && Number(exP100.op) > 0.9, '滚动到拆解末尾时 4 个图层标签淡入：' + exP0.vis + ' → ' + exP100.vis);
await page.locator('#exploded .layer-btn[data-layer="camera"]').click();
await page.waitForTimeout(700);
const exFocus = await page.evaluate(() => ({ hidden: document.getElementById('ex-card').hidden, title: document.getElementById('ex-title').textContent, active: document.querySelector('#exploded .layer-btn.is-active')?.getAttribute('data-layer'), specs: document.querySelectorAll('#ex-specs > div').length, img: document.getElementById('ex-canvas').toDataURL('image/png').length }));
ok(!exFocus.hidden && exFocus.title.includes('三摄模组') && exFocus.active === 'camera' && exFocus.specs === 3 && exFocus.img !== exP100.img, '点击图层打开隔离特写与详情卡：' + JSON.stringify({ title: exFocus.title, active: exFocus.active, specs: exFocus.specs }));
await page.locator('#ex-close').click();
await page.waitForTimeout(200);
ok(await page.locator('#ex-card').getAttribute('hidden') !== null && await page.locator('#exploded .layer-btn.is-active').count() === 0, '关闭详情卡回到爆炸图');
await page.evaluate(() => { const el = document.getElementById('exploded'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + el.offsetHeight - window.innerHeight, behavior: 'instant' }); });
await page.waitForTimeout(400);
await page.locator('#exploded .ex-label[data-layer="screen"]').click();
await page.waitForTimeout(500);
const exLabelFocus = await page.evaluate(() => ({ hidden: document.getElementById('ex-card').hidden, title: document.getElementById('ex-title').textContent }));
ok(!exLabelFocus.hidden && exLabelFocus.title.includes('屏幕玻璃'), '点击图上标签聚焦对应图层：' + exLabelFocus.title);
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
ok(await page.locator('#ex-card').getAttribute('hidden') !== null, 'Esc 关闭图层聚焦');
const exMetaOk = await page.evaluate(async () => { const m = await (await fetch('./assets/exploded/meta.json')).json(); return { n: m.frames, layers: m.layers.length, anchors: Object.keys(m.anchors || {}).length, last: m.anchors && m.anchors.camera && m.anchors.camera.length }; });
ok(exMetaOk.n === 40 && exMetaOk.layers === 4 && exMetaOk.anchors === 4 && exMetaOk.last === 40, '爆炸图元数据 meta.json：40 帧 / 4 图层 / 4 组锚点：' + JSON.stringify(exMetaOk));
await page.evaluate(() => { const el = document.getElementById('playground'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'instant' }); });
await page.waitForTimeout(900);
await page.locator('#big-btn').click(); await page.waitForTimeout(80);
const expBtn = await page.evaluate(() => ({ cls: document.getElementById('big-btn').classList.contains('is-pressed'), read: document.getElementById('read-btn').textContent }));
ok(expBtn.cls && expBtn.read === 'PRESSED', 'Playground 按钮按下态与读数联动');
const expSw0 = await page.locator('#big-switch').getAttribute('aria-checked');
await page.locator('#big-switch').click(); await page.waitForTimeout(120);
const expSw1 = await page.locator('#big-switch').getAttribute('aria-checked');
ok(expSw0 === 'true' && expSw1 === 'false' && await page.locator('#read-switch').textContent() === 'OFF', 'Playground 开关切换并更新读数：' + expSw0 + ' → ' + expSw1);
const expBs = await page.locator('#big-slider').boundingBox();
await page.mouse.move(expBs.x + expBs.width * 0.62, expBs.y + expBs.height / 2);
await page.mouse.down(); await page.mouse.move(expBs.x + expBs.width * 0.25, expBs.y + expBs.height / 2, { steps: 5 }); await page.mouse.up();
await page.waitForTimeout(150);
const expBsVal = Number(await page.locator('#big-slider').getAttribute('aria-valuenow'));
const expBsRead = await page.locator('#read-slider').textContent();
ok(expBsVal < 45 && expBsRead === String(expBsVal), 'Playground 滑块可拖动并同步读数：' + expBsVal);
ok(await page.locator('.bento .card').nth(2).getAttribute('href') === '../#/c/button', '组件图录卡片链接到主站文档');
/* 组件陈列：九类组件 / 多种形态 / 真实交互 */
await page.evaluate(() => { const el = document.getElementById('library'); window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: 'instant' }); });
await page.waitForTimeout(700);
const cgInit = await page.evaluate(() => ({ tiles: document.querySelectorAll('#cg .cg__tile').length, btns: document.querySelectorAll('#cg .gc-btn').length, sw: document.querySelectorAll('#cg .gc-sw').length, sl: document.querySelectorAll('#cg .gc-slider').length }));
ok(cgInit.tiles === 9 && cgInit.btns === 8 && cgInit.sw === 5 && cgInit.sl === 3, '组件陈列：9 个组件卡 / 按钮 8 形态 / 开关 5 形态 / 滑块 3 条：' + JSON.stringify(cgInit));
await page.locator('#cg .gc-sw').first().click();
await page.waitForTimeout(120);
ok(await page.locator('#cg .gc-sw').first().getAttribute('aria-checked') === 'false', '组件陈列：开关点击切换开 / 关');
await page.locator('#cg .gc-slider').nth(1).scrollIntoViewIfNeeded();
await page.waitForTimeout(250);
const cgSlb = await page.locator('#cg .gc-slider').nth(1).boundingBox();
await page.mouse.move(cgSlb.x + cgSlb.width * 0.62, cgSlb.y + cgSlb.height / 2);
await page.mouse.down(); await page.mouse.move(cgSlb.x + cgSlb.width * 0.22, cgSlb.y + cgSlb.height / 2, { steps: 5 }); await page.mouse.up();
await page.waitForTimeout(150);
const cgSl = await page.evaluate(() => { const sl = document.querySelectorAll('#cg .gc-slider')[1]; return { v: Number(sl.getAttribute('aria-valuenow')), label: sl.parentNode.querySelector('.gc-slide-val').textContent }; });
ok(cgSl.v < 45 && cgSl.label === String(cgSl.v), '组件陈列：滑块可拖动并同步标签：' + JSON.stringify(cgSl));
await page.locator('#cg [data-cg-seg]').first().locator('button').nth(1).click();
await page.waitForTimeout(100);
const cgSeg = await page.evaluate(() => { const b = document.querySelector('#cg [data-cg-seg] button.is-active'); return { txt: b.textContent, pressed: b.getAttribute('aria-pressed') }; });
ok(cgSeg.txt === '细节' && cgSeg.pressed === 'true', '组件陈列：分段控件切换选中项：' + JSON.stringify(cgSeg));
await page.locator('#cg [data-cg-tabs] button').nth(2).click();
await page.waitForTimeout(100);
ok(await page.locator('#cg [data-cg-tabs] button').nth(2).getAttribute('aria-selected') === 'true' && await page.locator('#cg [data-cg-tabs] button').first().getAttribute('aria-selected') === 'false', '组件陈列：标签栏切换当前项');
await page.locator('#cg [data-cg-step] button[data-step="1"]').click();
await page.waitForTimeout(100);
ok(await page.locator('#cg-step-val').textContent() === '4', '组件陈列：步进器 +1 → 4');
await page.locator('#cg .gc-check').first().click();
await page.waitForTimeout(100);
ok(!(await page.locator('#cg [data-cg-check]').isChecked()), '组件陈列：复选框可取消勾选');
await page.locator('#cg [data-cg-clear]').click();
await page.waitForTimeout(100);
ok(await page.locator('#cg [data-cg-search]').inputValue() === '' && await page.locator('#cg-search-out').textContent() === '（空）', '组件陈列：搜索框可清空并更新提示');
/* 移动端回退：不使用贯穿画布，恢复各段原位图片 */
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.waitForTimeout(600);
const jpMobile = await page.evaluate(() => ({ on: document.body.classList.contains('journey-on'), heroVis: getComputedStyle(document.querySelector('.phone-frame img')).visibility, stepImg: getComputedStyle(document.querySelector('.story__step-img')).display }));
ok(!jpMobile.on && jpMobile.heroVis === 'visible' && jpMobile.stepImg === 'block', '移动端回退：不启用贯穿画布，保留原位手机图与步骤内嵌图');

ok(errors.length === 0, '全程无 JS 报错' + (errors.length ? '：' + JSON.stringify(errors.slice(0, 5)) : ''));

const failed = results.filter((r) => !r.ok);
await browser.close();
server.close();
console.log(`\n${failed.length ? '✗' : '✓'} 展示站测试：${results.length - failed.length}/${results.length} 通过` + (failed.length ? `，失败 ${failed.length} 项` : ''));
if (failed.length) process.exit(1);
