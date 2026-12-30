/**
 * 仓库自检：
 *  1. 组件目录结构完整（index.json / wxml / wxss / js）
 *  2. 所有 JSON 可解析
 *  3. 所有 JS 通过 node --check 语法检查
 *  4. WXML 标签配对
 *  5. WXSS 花括号配对、@import 目标存在、引用的 --cell-* 变量已定义
 *  6. 示例小程序 app.json 页面存在、usingComponents 路径可解析
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'miniprogram_dist');
const DEMO = join(ROOT, 'demo');

const errors = [];
const fail = (msg) => errors.push(msg);

function walk(dir, exts, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'cell' || name === '.git') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, exts, out);
    else if (exts.some((e) => name.endsWith(e))) out.push(p);
  }
  return out;
}

/* ---------- 1. 组件结构 ---------- */
const compDirs = readdirSync(DIST).filter((n) => n.startsWith('c-'));
if (compDirs.length < 10) fail(`miniprogram_dist 组件数量过少，实际 ${compDirs.length}`);
for (const c of compDirs) {
  for (const f of ['index.json', 'index.wxml', 'index.wxss', 'index.js']) {
    if (!existsSync(join(DIST, c, f))) fail(`缺少文件：${c}/${f}`);
  }
}
for (const f of ['tokens.wxss', 'base.wxss', 'glass/core.js', 'glass/icons.js', 'glass/dock-engine.js', 'glass/surface-engine.js', 'glass/slider-engine.js']) {
  if (!existsSync(join(DIST, f))) fail(`缺少文件：miniprogram_dist/${f}`);
}

/* ---------- 2. JSON ---------- */
for (const file of [...walk(DIST, ['.json']), ...walk(DEMO, ['.json']), join(ROOT, 'package.json')]) {
  try {
    JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    fail(`JSON 解析失败：${file.replace(ROOT, '.')} — ${e.message}`);
  }
}

/* ---------- 3. JS 语法 ---------- */
for (const file of [...walk(DIST, ['.js']), ...walk(DEMO, ['.js']), ...walk(join(ROOT, 'scripts'), ['.mjs', '.js'])]) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (e) {
    fail(`JS 语法错误：${file.replace(ROOT, '.')} — ${String(e.stderr || e.message).split('\n')[0]}`);
  }
}

/* ---------- 4. WXML 标签配对 ---------- */
const VOID = new Set(['image', 'input', 'switch', 'icon', 'progress', 'br']);
for (const file of [...walk(DIST, ['.wxml']), ...walk(DEMO, ['.wxml'])]) {
  const src = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const stack = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;
  let m;
  let ok = true;
  while ((m = re.exec(src))) {
    const [, closing, tag, , selfClose] = m;
    if (closing) {
      const top = stack.pop();
      if (top !== tag) {
        fail(`WXML 标签不配对：${file.replace(ROOT, '.')} — 期望 </${top}>，实际 </${tag}>`);
        ok = false;
        break;
      }
    } else if (!selfClose && !VOID.has(tag)) {
      stack.push(tag);
    }
  }
  if (ok && stack.length) fail(`WXML 存在未闭合标签：${file.replace(ROOT, '.')} — ${stack.join(', ')}`);
}

/* ---------- 5. WXSS ---------- */
const tokensSrc = readFileSync(join(DIST, 'tokens.wxss'), 'utf8');
const definedTokens = new Set([...tokensSrc.matchAll(/(--cell-[\w-]+)\s*:/g)].map((m) => m[1]));
const allWxss = [...walk(DIST, ['.wxss']), ...walk(DEMO, ['.wxss'])].filter((f) => !f.includes(`${join('demo', 'cell')}`));
for (const file of allWxss) {
  const src = readFileSync(file, 'utf8');
  // 花括号配对（去掉注释和字符串）
  const clean = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("[^"]*"\)/g, 'url()').replace(/"[^"]*"/g, '""');
  let depth = 0;
  for (const ch of clean) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    if (depth < 0) break;
  }
  if (depth !== 0) fail(`WXSS 花括号不配对：${file.replace(ROOT, '.')}`);
  // @import 目标（跳过注释）
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of code.matchAll(/@import\s+["']([^"']+)["']/g)) {
    const target = resolve(dirname(file), m[1]);
    if (!existsSync(target)) fail(`@import 目标不存在：${file.replace(ROOT, '.')} → ${m[1]}`);
  }
  // var(--cell-xxx) 引用（同文件内声明的局部自定义属性也算已定义）
  if (!file.endsWith('tokens.wxss')) {
    const localProps = new Set([...code.matchAll(/(--cell-[\w-]+)\s*:/g)].map((m) => m[1]));
    for (const m of src.matchAll(/var\(\s*(--cell-[\w-]+)/g)) {
      if (!definedTokens.has(m[1]) && !localProps.has(m[1])) fail(`未定义的令牌 ${m[1]}：${file.replace(ROOT, '.')}`);
    }
  }
}
// 未被任何组件引用的令牌（提示级，不报错）
const usedTokens = new Set();
for (const file of allWxss.filter((f) => !f.endsWith('tokens.wxss'))) {
  for (const m of readFileSync(file, 'utf8').matchAll(/var\(\s*(--cell-[\w-]+)/g)) usedTokens.add(m[1]);
}
const unused = [...definedTokens].filter((t) => !usedTokens.has(t));

/* ---------- 6. 示例小程序 ---------- */
try {
  const appJson = JSON.parse(readFileSync(join(DEMO, 'app.json'), 'utf8'));
  for (const page of appJson.pages || []) {
    for (const ext of ['.js', '.json', '.wxml']) {
      if (!existsSync(join(DEMO, page + ext))) fail(`app.json 页面缺文件：${page}${ext}`);
    }
  }
  for (const file of walk(DEMO, ['.json']).filter((f) => f.includes(`${join('pages')}`))) {
    const json = JSON.parse(readFileSync(file, 'utf8'));
    for (const [name, target] of Object.entries(json.usingComponents || {})) {
      const full = resolve(dirname(file), target + '.json');
      if (!existsSync(full)) fail(`usingComponents 路径不存在：${file.replace(ROOT, '.')} → ${name}: ${target}`);
    }
  }
} catch (e) {
  fail(`示例小程序检查失败：${e.message}`);
}

/* ---------- 输出 ---------- */
if (unused.length) console.log(`提示：${unused.length} 个令牌暂未被组件直接引用（供主题定制 / 扩展组件使用）：${unused.join(', ')}`);
if (errors.length) {
  console.error(`\n✗ 自检失败（${errors.length} 项）：`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ 自检通过：${compDirs.length} 个组件 · ${allWxss.length} 个 WXSS · ${definedTokens.size} 个令牌`);
