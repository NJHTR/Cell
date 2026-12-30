/**
 * 构建 GitHub Pages 展示站（scripts/build-site.mjs）
 *
 * 输入：site/ 下手写的 index.html / site.css / app.js / data-*.js
 * 输出（写回 site/）：
 *   - runtime.css    由 miniprogram_dist 的真实 WXSS 抽取而来（tokens + base + 全部组件），与小程序端同源
 *   - glass-engine.js 打包 glass/*.js WebGL 引擎（CommonJS → 浏览器全局 window.__glass）
 *   - assets/bg-scene.jpg、assets/glass-shot.png
 *   - .nojekyll
 *
 * 用法：node scripts/build-site.mjs
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));
const DIST = resolve(ROOT, 'miniprogram_dist');
const SITE = resolve(ROOT, 'site');

const stripImports = (css) => css.replace(/@import\s+["'][^"']+["'];?/g, '');
const stripHost = (css) => css.replace(/:host\s*\{[^}]*\}/g, '');
const toPx = (css) => css.replace(/([\d.]+)rpx/g, (m, n) => parseFloat(n) / 2 + 'px');

let css = '/* Cell UI · runtime.css（由 scripts/build-site.mjs 自动生成，来源 miniprogram_dist 真实 WXSS） */\n';
css += readFileSync(resolve(DIST, 'tokens.wxss'), 'utf8').replace(/^page,\s*$/m, ':root,');
css += '\n' + readFileSync(resolve(DIST, 'base.wxss'), 'utf8');
const comps = readdirSync(DIST).filter((n) => n.startsWith('c-')).sort();
for (const c of comps) {
  const wxss = readFileSync(resolve(DIST, c, 'index.wxss'), 'utf8');
  css += `\n/* ${c} */\n` + stripHost(stripImports(wxss));
}
writeFileSync(resolve(SITE, 'runtime.css'), toPx(css));
console.log('✓ site/runtime.css（' + comps.length + ' 个组件）');

/* WebGL 引擎打包 */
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
  return `/* Cell UI · glass-engine.js（由 scripts/build-site.mjs 自动生成，来源 miniprogram_dist/glass） */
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
})();
`;
}
writeFileSync(resolve(SITE, 'glass-engine.js'), bundleGlassEngine());
console.log('✓ site/glass-engine.js');

/* 静态资源 */
mkdirSync(resolve(SITE, 'assets'), { recursive: true });
copyFileSync(resolve(ROOT, 'demo/assets/bg-scene.jpg'), resolve(SITE, 'assets/bg-scene.jpg'));
console.log('✓ site/assets/bg-scene.jpg');
const shot = resolve(ROOT, 'docs/images/preview-glass.png');
if (existsSync(shot)) {
  copyFileSync(shot, resolve(SITE, 'assets/glass-shot.png'));
  console.log('✓ site/assets/glass-shot.png');
}
writeFileSync(resolve(SITE, '.nojekyll'), '');
console.log('✓ site/.nojekyll');
// 给 index.html 中的本地 CSS / JS 加版本查询串，避免部署后浏览器缓存混用新旧资源
const stampIndex = () => {
  const indexPath = resolve(SITE, 'index.html');
  let html = readFileSync(indexPath, 'utf8');
  html = html.replace(/(\.\/[A-Za-z0-9._-]+\.(?:css|js))(?:\?v=[^"']*)?/g, '$1?v=' + pkg.version);
  writeFileSync(indexPath, html);
  console.log('✓ site/index.html（资源版本 v' + pkg.version + '）');
};
stampIndex();
console.log('完成：可用任意静态服务器预览 site/，或推送 site/ 内容到 gh-pages 分支。');
