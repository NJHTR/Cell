/**
 * scripts/build-scene.mjs · 生成 WebGL 液态玻璃演示背景图
 *
 * 输出：demo/assets/bg-scene.jpg（1024×2048，2 的幂、1:2 竖版，与展示站手机 320×640 同比例）
 * 画面为完全原创的矢量场景：蓝调时刻的雪山湖泊 —— 星空与暖色霞光、远中近三层雪山、
 * 湖岸冷杉林线、带倒影与细密波纹的湖面、暖色日光倒影柱、前景礁石与芦苇。
 * 高频的松林 / 波纹 / 芦苇细节专门为 WebGL 折射与透镜放大准备：玻璃下的内容越有层次，
 * 边缘折射、RGB 色散和凸透镜放大才越明显。
 *
 * 用法：node scripts/build-scene.mjs
 * 依赖：playwright（或环境变量 PLAYWRIGHT_PATH / 本机 Chrome / Edge）
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'demo/assets/bg-scene.jpg');
// 输出 1024×2048（2 的幂，WebGL1 才能生成 mipmap）；绘制坐标系为 750×1500 竖版
const W = 750;
const H = 1500;
const OW = 1024;
const OH = 2048;
const WATER_Y = 700;

/* ---------------- 确定性随机 ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261230);
const rr = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const n = (v) => Math.round(v * 10) / 10;

/* ---------------- 图元 ---------------- */
function ellipse(cx, cy, rx, ry, fill, op, extra = '') {
  return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${op != null ? ` opacity="${n(op)}"` : ''}${extra}/>`;
}
function rect(x, y, w, h, fill, op, rx) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} fill="${fill}"${op != null ? ` opacity="${n(op)}"` : ''}/>`;
}
function poly(points, fill, op, extra = '') {
  return `<polygon points="${points.map((p) => n(p[0]) + ',' + n(p[1])).join(' ')}" fill="${fill}"${op != null ? ` opacity="${n(op)}"` : ''}${extra}/>`;
}

/* 三层锯齿冷杉（含受光面） */
function fir(x, baseY, h, w, col, litCol, lit) {
  const top = baseY - h;
  const pts = [
    [x, top],
    [x + w * 0.16, top + h * 0.28], [x + w * 0.07, top + h * 0.28],
    [x + w * 0.30, top + h * 0.58], [x + w * 0.14, top + h * 0.58],
    [x + w * 0.44, top + h * 0.86], [x + w * 0.065, top + h * 0.86],
    [x + w * 0.065, baseY], [x - w * 0.065, baseY],
    [x - w * 0.065, top + h * 0.86], [x - w * 0.44, top + h * 0.86],
    [x - w * 0.14, top + h * 0.58], [x - w * 0.30, top + h * 0.58],
    [x - w * 0.07, top + h * 0.28], [x - w * 0.16, top + h * 0.28],
  ];
  let s = poly(pts, col);
  if (lit) {
    const litPts = [
      [x, top],
      [x + w * 0.16, top + h * 0.28], [x + w * 0.07, top + h * 0.28],
      [x + w * 0.30, top + h * 0.58], [x + w * 0.14, top + h * 0.58],
      [x + w * 0.44, top + h * 0.86], [x + w * 0.065, top + h * 0.86],
      [x + w * 0.065, top + h * 0.66], [x + w * 0.19, top + h * 0.52],
      [x + w * 0.07, top + h * 0.44],
    ];
    s += poly(litPts, litCol, 0.85);
  }
  return s;
}

/* 山脊：peaks 为 [{x,y}]，底边 baseY */
function ridgePath(peaks, baseY) {
  let d = `M -20 ${baseY} L -20 ${peaks[0][1]}`;
  for (const p of peaks) d += ` L ${n(p[0])} ${n(p[1])}`;
  d += ` L 770 ${peaks[peaks.length - 1][1]} L 770 ${baseY} Z`;
  return d;
}
function snowCap(px, py, spread, drop, shade) {
  // 雪帽：顶点 + 锯齿下缘
  const pts = [[px, py]];
  const steps = 5;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = px + spread * t;
    const jag = (i % 2 === 0 ? 1 : -1) * drop * 0.16;
    pts.push([x, py + drop * Math.pow(t, 0.8) + jag]);
  }
  pts.push([px + spread * 0.42, py + drop * 0.98]);
  pts.push([px - spread * 0.22, py + drop * 0.86]);
  for (let i = steps; i >= 1; i--) {
    const t = i / steps;
    const x = px - spread * 0.72 * t;
    const jag = (i % 2 === 0 ? -1 : 1) * drop * 0.14;
    pts.push([x, py + drop * Math.pow(t, 0.75) + jag]);
  }
  let s = poly(pts, '#f8fbff', 0.98);
  if (shade) {
    const sh = [[px, py], [px - spread * 0.72, py + drop], [px - spread * 0.30, py + drop * 0.7], [px - spread * 0.12, py + drop * 0.35]];
    s += poly(sh, '#6f8fb4', 0.62);
  }
  return s;
}

/* ---------------- 场景分层 ---------------- */
const parts = [];

/* 1. 天空 */
parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="url(#gSky)"/>`);

/* 2. 星空（蓝调时刻的高空：玻璃卡片上半部的深色底 + 细小高光点） */
for (let i = 0; i < 130; i++) {
  const x = rr(0, W);
  const y = Math.pow(rnd(), 1.35) * 440;
  const r = rr(0.45, 1.5) * (1 - y / 720);
  const op = rr(0.25, 0.85) * (1 - y / 560);
  parts.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0.3, r))}" fill="#f2f7ff" opacity="${n(op)}"/>`);
}
for (let i = 0; i < 16; i++) {
  parts.push(`<circle cx="${n(rr(10, W - 10))}" cy="${n(rr(16, 380))}" r="${n(rr(1.3, 2.1))}" fill="#ffffff" opacity="${n(rr(0.7, 0.96))}"/>`);
}

/* 2.5 月亮（卡片上部偏左内侧：玻璃后的清晰高光目标，避开边缘折射带） */
parts.push(ellipse(352, 430, 120, 120, 'url(#gMoon)', 1));
parts.push(`<circle cx="352" cy="430" r="21" fill="#f7faff" opacity="0.97"/>`);
parts.push(ellipse(345, 423, 6.5, 4.5, '#cfdcec', 0.55));
parts.push(ellipse(360, 437, 4.2, 3.0, '#d3dfee', 0.5));
parts.push(ellipse(347, 439, 3.2, 2.4, '#d3dfee', 0.45));

/* 2.6 几条确定性的高对比云带（压过卡片上缘两角与月亮附近） */
parts.push(ellipse(140, 312, 150, 11, '#a9c2de', 0.34, ' filter="url(#fBlur4)"'));
parts.push(ellipse(146, 321, 96, 4, '#e9c3a6', 0.34, ' filter="url(#fBlur4)"'));
parts.push(ellipse(664, 368, 96, 9, '#c9b5bd', 0.28, ' filter="url(#fBlur4)"'));
parts.push(ellipse(80, 288, 80, 6, '#bcd0e6', 0.26, ' filter="url(#fBlur4)"'));

/* 3. 云层：高空冷色薄云 → 近地平线暖色霞光 */
const clouds = [];
for (let i = 0; i < 22; i++) {
  const t = i / 21;
  const warm = t > 0.48;
  // 冷色薄云只出现在高空（很淡），暖色霞光集中在近地平线，卡片后方保持深色通透
  const y = warm ? 380 + ((t - 0.48) / 0.52) * 190 + rr(-16, 16) : 30 + (t / 0.48) * 320 + rr(-16, 16);
  const cols = warm ? ['#ffd2ae', '#ffc194', '#ffdfc4', '#f3b48f'] : ['#2c4668', '#3c5b82', '#516f96', '#223a5b'];
  const w = rr(140, 440) * (warm ? 1.1 : 0.8);
  const h = rr(5, 20) * (warm ? 0.9 : 1);
  clouds.push(ellipse(rr(-60, W + 60), y, w / 2, h, pick(cols), warm ? rr(0.14, 0.32) : rr(0.10, 0.22), ` filter="url(#fBlur${warm ? 10 : 12})"`));
}
parts.push(`<g>${clouds.join('')}</g>`);

/* 4. 日光光晕（落日在右侧山脊缺口处） */
parts.push(ellipse(520, 618, 330, 210, 'url(#gSun)', 1));
parts.push(ellipse(520, 618, 105, 56, '#fff3dd', 0.85, ' filter="url(#fBlur10)"'));
parts.push(ellipse(520, 616, 38, 22, '#fffdf6', 0.95, ' filter="url(#fBlur4)"'));

/* 5. 远山（淡紫蓝 + 雪帽） */
const FAR = [[-20, 560], [60, 460], [140, 505], [228, 512], [320, 466], [395, 528], [468, 436], [555, 496], [640, 424], [706, 462], [760, 448]];
parts.push(`<path d="${ridgePath(FAR, 660)}" fill="url(#gFar)"/>`);
parts.push(snowCap(60, 460, 72, 40, true));
parts.push(snowCap(320, 466, 62, 34, true));
parts.push(snowCap(468, 436, 88, 46, true));
parts.push(snowCap(640, 424, 86, 44, true));
parts.push(snowCap(706, 462, 44, 24, false));

/* 6. 中景雪山（石板蓝 + 受光面 + 雪线） */
const MID = [[-20, 604], [60, 562], [130, 500], [205, 550], [280, 522], [360, 568], [432, 530], [520, 562], [600, 492], [680, 542], [760, 512]];
parts.push(`<path d="${ridgePath(MID, 690)}" fill="url(#gMid)"/>`);
// 受光面（太阳在右侧）
parts.push(poly([[130, 500], [205, 550], [168, 588], [138, 548]], '#86a6c6', 0.55));
parts.push(poly([[600, 492], [680, 542], [640, 584], [608, 540]], '#8eafcd', 0.62));
parts.push(poly([[432, 530], [520, 562], [470, 592], [438, 560]], '#6f8fb2', 0.45));
parts.push(poly([[280, 522], [360, 568], [312, 594], [284, 556]], '#6483a6', 0.42));
// 雪线
const snowStreaks = [];
for (let i = 0; i < 26; i++) {
  const cx = pick([130, 600, 432, 280, 360]);
  const y0 = cx === 130 || cx === 600 ? 508 : 536;
  const x = cx + rr(-36, 40);
  const y = y0 + rr(6, 52);
  const len = rr(6, 20);
  snowStreaks.push(rect(x, y, len, rr(1.4, 3), pick(['#e9f2fb', '#c9dbee', '#ffffff']), rr(0.35, 0.8), 1.5));
}
parts.push(`<g>${snowStreaks.join('')}</g>`);

/* 7. 近山丘陵（深青） */
const NEAR = [[-20, 632], [90, 602], [180, 628], [300, 598], [420, 634], [540, 606], [660, 630], [760, 612]];
parts.push(`<path d="${ridgePath(NEAR, 705)}" fill="url(#gNear)"/>`);

/* 8. 山腰雾带 */
const mist = [];
for (let i = 0; i < 14; i++) {
  const warm = rnd() > 0.35;
  mist.push(ellipse(rr(-80, W + 80), rr(608, 676), rr(120, 280), rr(9, 20), warm ? '#ffe6cf' : '#d3e4f2', rr(0.18, 0.36), ' filter="url(#fBlur10)"'));
}
parts.push(`<g>${mist.join('')}</g>`);

/* 9. 湖岸冷杉林（远 / 中 / 近三排，随机高矮打破节奏） */
function treeline(count, baseYs, hMin, hMax, wK, col, litCol, litRate, extraTall) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = (i / (count - 1)) * (W + 40) - 20 + rr(-7, 7);
    let h = rr(hMin, hMax);
    if (extraTall && rnd() < extraTall) h *= rr(1.35, 1.75);
    const w = h * wK * rr(0.85, 1.15);
    out.push(fir(x, rr(baseYs[0], baseYs[1]), h, w, col, litCol, rnd() < litRate));
  }
  return out.join('');
}
const farTrees = treeline(150, [680, 688], 24, 56, 0.62, '#29495c', '#3f667b', 0.35, 0.06);
const midTrees = treeline(105, [688, 696], 44, 96, 0.58, '#153444', '#28566a', 0.3, 0.08);
const frontTrees = treeline(74, [696, 702], 66, 138, 0.56, '#0a2230', '#1d4353', 0.28, 0.12);
parts.push(`<g id="trees">${farTrees}${midTrees}${frontTrees}</g>`);

/* 10. 湖面底色 */
parts.push(`<rect x="0" y="${WATER_Y}" width="${W}" height="${H - WATER_Y}" fill="url(#gWater)"/>`);

/* 11. 倒影：远山（暖光）/ 中景雪山（冷蓝）/ 冷杉林（墨绿），纵向压缩并模糊 */
parts.push(`<g filter="url(#fBlur8)" opacity="0.55" transform="matrix(1 0 0 -0.5 0 1050)"><path d="${ridgePath(FAR, 660)}" fill="#b79a8a"/></g>`);
parts.push(`<g filter="url(#fBlur4)" opacity="0.6" transform="matrix(1 0 0 -0.58 0 1106)"><path d="${ridgePath(MID, 690)}" fill="#1c3c56"/></g>`);
parts.push(`<g filter="url(#fBlur1_6)" opacity="0.62" transform="matrix(1 0 0 -0.62 0 1134)">${farTrees}${midTrees}${frontTrees}</g>`);

/* 12. 湖面日光倒影柱（暖金 / 橘粉的横向碎光，越往下越宽越淡） */
const sunCol = ['#fff0d6', '#ffe0b6', '#ffd0a0', '#ffbd8c', '#fff7e8'];
const glints = [];
for (let i = 0; i < 88; i++) {
  const t = i / 87;
  const y = WATER_Y + 6 + Math.pow(t, 1.12) * 590 + rr(-4, 4);
  const spread = 22 + t * 120;
  const x = 520 + (rnd() - 0.5) * spread * 2.1 - (8 + t * 26);
  const len = 12 + t * 78 * (0.45 + rnd() * 0.75);
  const h = 1.6 + t * 3.4;
  glints.push(rect(x, y, len, h, pick(sunCol), (0.78 - t * 0.56) * (0.55 + rnd() * 0.45), h / 2));
}
parts.push(`<g filter="url(#fBlur0_6)">${glints.join('')}</g>`);

/* 13. 全湖细密波纹（暗影 / 青色高光 / 天光 / 近光柱暖色） */
const ripples = [];
for (let i = 0; i < 330; i++) {
  const t = Math.pow(rnd(), 1.3);
  const y = WATER_Y + 3 + t * 660;
  const depth = (y - WATER_Y) / 660;
  const x = rr(-30, W + 30);
  const len = 8 + t * 72 + rnd() * 34;
  const h = 1.1 + t * 2.8;
  let col;
  let op;
  const nearSun = Math.abs(x + len / 2 - 520) < 140;
  if (nearSun && rnd() < 0.5) {
    col = pick(['#ffd9ae', '#ffe9cf', '#f7bd92']);
    op = rr(0.22, 0.58) * (1 - depth * 0.5);
  } else {
    const k = rnd();
    if (k < 0.34) { col = '#071b29'; op = rr(0.22, 0.5); }
    else if (k < 0.62) { col = '#7fb1c9'; op = rr(0.16, 0.4) * (1 - depth * 0.35); }
    else if (k < 0.88) { col = '#d5e5ee'; op = rr(0.14, 0.36) * (1 - depth * 0.35); }
    else { col = '#f2c9a2'; op = rr(0.18, 0.44); }
  }
  ripples.push(rect(x, y, len, h, col, op, h / 2));
}
parts.push(`<g>${ripples.join('')}</g>`);

/* 湖面长波暗带（增加大层次） */
const swells = [];
for (let i = 0; i < 14; i++) {
  const y = rr(780, 1340);
  swells.push(rect(rr(-60, W), y, rr(200, 420), rr(7, 16), pick(['#071a28', '#0d2638', '#c7b09d']), rr(0.10, 0.22), 8));
}
parts.push(`<g filter="url(#fBlur4)">${swells.join('')}</g>`);

/* 14. 前景：礁石湖岸 + 礁石 + 芦苇（dock 所在区域） */
// 岸线剪影
parts.push(`<path d="M -20 1500 L -20 1392 C 60 1362 120 1352 190 1368 C 250 1382 300 1424 380 1446 C 450 1464 500 1440 560 1420 C 620 1398 690 1362 770 1348 L 770 1500 Z" fill="url(#gBank)"/>`);
// 岸线暖色轮廓光
parts.push(`<path d="M -20 1392 C 60 1362 120 1352 190 1368 C 250 1382 300 1424 380 1446 C 450 1464 500 1440 560 1420 C 620 1398 690 1362 770 1348" fill="none" stroke="#f3bd8f" stroke-width="2.2" opacity="0.4" filter="url(#fBlur0_6)"/>`);
// 礁石
function rock(cx, cy, rx, ry) {
  let s = ellipse(cx, cy, rx, ry, '#081824', 0.96);
  s += ellipse(cx + rx * 0.28, cy - ry * 0.38, rx * 0.5, ry * 0.34, '#1d3949', 0.75);
  s += ellipse(cx + rx * 0.5, cy - ry * 0.55, rx * 0.22, ry * 0.14, '#e7b387', 0.55);
  return s;
}
parts.push(rock(86, 1428, 66, 34));
parts.push(rock(170, 1450, 52, 26));
parts.push(rock(628, 1418, 74, 38));
parts.push(rock(548, 1446, 46, 22));
parts.push(rock(706, 1452, 40, 20));
// 礁石边的浅色水纹
for (let i = 0; i < 18; i++) {
  const x = pick([86, 170, 628, 548, 706]) + rr(-90, 90);
  const y = pick([1400, 1470, 1412, 1462]) + rr(-8, 8);
  parts.push(rect(x, y, rr(18, 54), rr(1.6, 3), '#ffe1bd', rr(0.25, 0.5), 2));
}
// 芦苇与草丛
function reeds(cx, baseY, count, hMin, hMax, warmTip) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = cx + rr(-42, 42);
    const h = rr(hMin, hMax);
    const lean = rr(-26, 30);
    const col = pick(['#071722', '#0c2230', '#12303c', '#0a1c28']);
    out.push(`<path d="M ${n(x)} ${n(baseY)} Q ${n(x + lean * 0.3)} ${n(baseY - h * 0.55)} ${n(x + lean)} ${n(baseY - h)}" fill="none" stroke="${col}" stroke-width="${n(rr(1.6, 3.4))}" stroke-linecap="round"/>`);
    if (rnd() < (warmTip ? 0.55 : 0.25)) {
      out.push(`<path d="M ${n(x + lean * 0.62)} ${n(baseY - h * 0.62)} Q ${n(x + lean * 0.85)} ${n(baseY - h * 0.82)} ${n(x + lean)} ${n(baseY - h)}" fill="none" stroke="#eab28a" stroke-width="1.3" opacity="${n(rr(0.3, 0.62))}" stroke-linecap="round"/>`);
    }
    if (rnd() < 0.3) {
      out.push(ellipse(x + lean, baseY - h, rr(2.6, 4.6), rr(7, 12), '#2c2a2c', 0.9, ` transform="rotate(${n(lean * 0.6)} ${n(x + lean)} ${n(baseY - h)})"`));
    }
  }
  return out.join('');
}
parts.push(`<g id="reeds">${reeds(70, 1470, 26, 70, 170, true)}${reeds(230, 1486, 18, 50, 130, false)}${reeds(520, 1478, 22, 60, 150, true)}${reeds(668, 1470, 26, 70, 160, true)}${reeds(390, 1494, 12, 34, 84, false)}</g>`);

/* ---------------- 拼装 SVG ---------------- */
const defs = `
<defs>
  <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#07172c"/>
    <stop offset="0.2" stop-color="#102a49"/>
    <stop offset="0.38" stop-color="#274a70"/>
    <stop offset="0.52" stop-color="#5c7da0"/>
    <stop offset="0.64" stop-color="#b89e98"/>
    <stop offset="0.74" stop-color="#e9b994"/>
    <stop offset="0.84" stop-color="#f9d3ab"/>
    <stop offset="1" stop-color="#fbe0bf"/>
  </linearGradient>
  <radialGradient id="gSun" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#fff1d8" stop-opacity="0.95"/>
    <stop offset="0.3" stop-color="#ffd3a4" stop-opacity="0.55"/>
    <stop offset="0.62" stop-color="#f2a982" stop-opacity="0.22"/>
    <stop offset="1" stop-color="#f2a982" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="gMoon" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#eaf3ff" stop-opacity="0.62"/>
    <stop offset="0.32" stop-color="#bcd4ef" stop-opacity="0.30"/>
    <stop offset="0.7" stop-color="#8fb0d6" stop-opacity="0.10"/>
    <stop offset="1" stop-color="#8fb0d6" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gFar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5f7da3"/>
    <stop offset="0.55" stop-color="#7f98b8"/>
    <stop offset="1" stop-color="#b0aebd"/>
  </linearGradient>
  <linearGradient id="gMid" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#234268"/>
    <stop offset="0.6" stop-color="#335a82"/>
    <stop offset="1" stop-color="#4c7091"/>
  </linearGradient>
  <linearGradient id="gNear" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1c3a52"/>
    <stop offset="1" stop-color="#2b4b62"/>
  </linearGradient>
  <linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#143346"/>
    <stop offset="0.08" stop-color="#1d4259"/>
    <stop offset="0.22" stop-color="#3c6480"/>
    <stop offset="0.4" stop-color="#2c506c"/>
    <stop offset="0.62" stop-color="#1a3a50"/>
    <stop offset="0.82" stop-color="#11293a"/>
    <stop offset="1" stop-color="#091b28"/>
  </linearGradient>
  <linearGradient id="gBank" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b1e2b"/>
    <stop offset="0.5" stop-color="#07141e"/>
    <stop offset="1" stop-color="#030a10"/>
  </linearGradient>
  <filter id="fBlur0_6" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.6"/></filter>
  <filter id="fBlur1_6" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter>
  <filter id="fBlur4" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="fBlur8" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="fBlur10" x="-30%" y="-120%" width="160%" height="340%"><feGaussianBlur stdDeviation="10"/></filter>
</defs>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${OW}" height="${OH}" viewBox="0 0 ${W} ${H}">${defs}${parts.join('')}</svg>`;

/* ---------------- 渲染为 JPEG ---------------- */
async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch (e) {
    const fallback = process.env.PLAYWRIGHT_PATH || 'D:/xm/rokid/wechat-miniprogram/node_modules/playwright/index.mjs';
    return await import(pathToFileURL(fallback).href);
  }
}
const { chromium } = await loadPlaywright();
let browser;
try {
  browser = await chromium.launch();
} catch (e) {
  for (const channel of ['chrome', 'msedge']) {
    try {
      browser = await chromium.launch({ channel });
      break;
    } catch (err) {
      // 继续尝试下一个浏览器
    }
  }
  if (!browser) throw new Error('找不到可用浏览器：请执行 npx playwright install chromium，或安装 Chrome / Edge');
}
const page = await browser.newPage({ viewport: { width: OW, height: OH }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><body style="margin:0;background:#0b1c29">${svg}</body></html>`);
const buf = await page.screenshot({ type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: OW, height: OH } });
await browser.close();
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, buf);
console.log(`✓ demo/assets/bg-scene.jpg · ${OW}×${OH} · ${(buf.length / 1024).toFixed(0)} KB`);
