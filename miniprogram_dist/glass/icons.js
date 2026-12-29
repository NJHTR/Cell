/**
 * Cell UI · glass/icons.js
 * WebGL 玻璃画布内部的图标绘制：把 24 网格的 SVG path 画到 Canvas 2D（离屏 UI 纹理）。
 * 支持 M L H V C S Q T Z（绝对/相对），不支持圆弧 A —— 圆形用三次贝塞尔近似。
 * 图标集合与 base.wxss 的单线图标风格一致（1.8px 描边、圆头端点）。
 */

const ICONS = {
  home: ['M4 11l8-7 8 7v8q0 1-1 1h-4v-6H9v6H5q-1 0-1-1z'],
  chat: ['M5 4h14q1 0 1 1v14l-4-3H5q-1 0-1-1V5q0-1 1-1z', 'M8 9h8M8 13h5'],
  doc: ['M6 3h9l4 4v14H6z', 'M9 12h7M9 16h7M14 3v5h5'],
  sparkle: ['M12 3l2.2 5.6L20 10l-5.8 1.4L12 17l-2.2-5.6L4 10l5.8-1.4z'],
  book: ['M4 5q0-2 2-2h5v18H6q-2 0-2-2z', 'M13 3h5q2 0 2 2v14q0 2-2 2h-5z'],
  user: [
    'M12 12C9.79 12 8 10.21 8 8C8 5.79 9.79 4 12 4C14.21 4 16 5.79 16 8C16 10.21 14.21 12 12 12z',
    'M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6',
  ],
  bell: [
    'M6 16V11C6 7.69 8.69 5 12 5C15.31 5 18 7.69 18 11V16l2 2H4z',
    'M10 20C10.6 21.2 11.2 21.8 12 21.8C12.8 21.8 13.4 21.2 14 20',
  ],
  star: ['M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17.1 6.4 20l1.2-6.2L3 9.5l6.3-.8z'],
  heart: ['M12 20c0 0-7-4.4-7-9.5C5 8 7 6.2 9 6.2C10.3 6.2 11.3 6.9 12 7.8C12.7 6.9 13.7 6.2 15 6.2C17 6.2 19 8 19 10.5C19 15.6 12 20 12 20z'],
  grid: [
    'M5.5 4h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5z',
    'M14.5 4h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5z',
    'M5.5 13h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5z',
    'M14.5 13h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4q-1.5 0-1.5-1.5v-4q0-1.5 1.5-1.5z',
  ],
  search: [
    'M18 11C18 14.87 14.87 18 11 18C7.13 18 4 14.87 4 11C4 7.13 7.13 4 11 4C14.87 4 18 7.13 18 11z',
    'M20 20l-3.5-3.5',
  ],
  settings: [
    'M15 12C15 13.66 13.66 15 12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 9 12 9C13.66 9 15 10.34 15 12z',
    'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1',
  ],
  check: ['M5 12.5l4.5 4.5L19 6.5'],
  plus: ['M12 5v14M5 12h14'],
  mail: ['M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2z', 'M3 7l9 6 9-6'],
  cal: ['M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3z', 'M8 3v4M16 3v4M3 10h18'],
  clock: [
    'M21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12C3 7.03 7.03 3 12 3C16.97 3 21 7.03 21 12z',
    'M12 7v5l3.5 2',
  ],
  shield: ['M12 3l8 4v6c0 4.5-3 7.5-8 9-5-1.5-8-4.5-8-9V7z', 'M9 12l2 2 4-4'],
  alert: ['M12 3l10 18H2z', 'M12 10v4M12 17.5h.01'],
  cam: [
    'M4 8h3l1.5-2h7L17 8h3q1 0 1 1v9q0 1-1 1H4q-1 0-1-1V9q0-1 1-1z',
    'M15.2 13.5C15.2 15.27 13.77 16.7 12 16.7C10.23 16.7 8.8 15.27 8.8 13.5C8.8 11.73 10.23 10.3 12 10.3C13.77 10.3 15.2 11.73 15.2 13.5z',
  ],
  trash: ['M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  lock: ['M7 11h10q2 0 2 2v5q0 2-2 2H7q-2 0-2-2v-5q0-2 2-2z', 'M8 11V8C8 5.79 9.79 4 12 4C14.21 4 16 5.79 16 8v3'],
  download: ['M12 4v11M7 11l5 5 5-5M5 20h14'],
  upload: ['M12 16V5M7 10l5-5 5 5M5 20h14'],
  refresh: ['M20 12C20 16.42 16.42 20 12 20C7.58 20 4 16.42 4 12C4 7.58 7.58 4 12 4C14.5 4 16.74 5.14 18.2 6.9L20 9', 'M20 4v5h-5'],
  more: ['M5 12h.01M12 12h.01M19 12h.01'],
  image: ['M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2z', 'M21 16l-5-5-9 9', 'M10 9.5C10 10.33 9.33 11 8.5 11C7.67 11 7 10.33 7 9.5C7 8.67 7.67 8 8.5 8C9.33 8 10 8.67 10 9.5z'],
  share: ['M8.5 12C8.5 13.38 7.38 14.5 6 14.5C4.62 14.5 3.5 13.38 3.5 12C3.5 10.62 4.62 9.5 6 9.5C7.38 9.5 8.5 10.62 8.5 12z', 'M20.5 6C20.5 7.38 19.38 8.5 18 8.5C16.62 8.5 15.5 7.38 15.5 6C15.5 4.62 16.62 3.5 18 3.5C19.38 3.5 20.5 4.62 20.5 6z', 'M20.5 18C20.5 19.38 19.38 20.5 18 20.5C16.62 20.5 15.5 19.38 15.5 18C15.5 16.62 16.62 15.5 18 15.5C19.38 15.5 20.5 16.62 20.5 18z', 'M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8'],
};

function tokenize(d) {
  const out = [];
  const re = /([a-zA-Z])|(-?\d*\.?\d+)/g;
  let m;
  while ((m = re.exec(d))) out.push(m[1] ? m[1] : parseFloat(m[2]));
  return out;
}

const PARAM_COUNT = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0 };

/**
 * 把 SVG path 画到 ctx（24 网格，缩放到 size，居中于 cx, cy）。
 * 只构建路径，不描边 —— 返回后由调用方 restore 再统一 stroke，保证线宽不被缩放。
 */
function tracePath(ctx, d, cx, cy, size) {
  const toks = tokenize(d);
  const s = size / 24;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);
  ctx.beginPath();

  let i = 0;
  let cmd = '';
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let lcx = null;
  let lcy = null;
  let last = '';

  const num = () => toks[i++];

  while (i < toks.length) {
    if (typeof toks[i] === 'string') {
      cmd = toks[i];
      i++;
    }
    const C = cmd.toUpperCase();
    if (!(C in PARAM_COUNT)) break;
    const rel = cmd !== C;

    if (C === 'M') {
      let nx = num();
      let ny = num();
      if (rel) { nx += x; ny += y; }
      x = nx; y = ny; sx = x; sy = y;
      ctx.moveTo(x, y);
      lcx = lcy = null;
      last = 'M';
      cmd = rel ? 'l' : 'L';
      continue;
    } else if (C === 'L') {
      let nx = num();
      let ny = num();
      if (rel) { nx += x; ny += y; }
      x = nx; y = ny;
      ctx.lineTo(x, y);
      lcx = lcy = null;
    } else if (C === 'H') {
      let nx = num();
      if (rel) nx += x;
      x = nx;
      ctx.lineTo(x, y);
      lcx = lcy = null;
    } else if (C === 'V') {
      let ny = num();
      if (rel) ny += y;
      y = ny;
      ctx.lineTo(x, y);
      lcx = lcy = null;
    } else if (C === 'C') {
      const c1x = num() + (rel ? x : 0);
      const c1y = num() + (rel ? y : 0);
      const c2x = num() + (rel ? x : 0);
      const c2y = num() + (rel ? y : 0);
      const nx = num() + (rel ? x : 0);
      const ny = num() + (rel ? y : 0);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, nx, ny);
      lcx = c2x; lcy = c2y;
      x = nx; y = ny;
    } else if (C === 'S') {
      const c2x = num() + (rel ? x : 0);
      const c2y = num() + (rel ? y : 0);
      const nx = num() + (rel ? x : 0);
      const ny = num() + (rel ? y : 0);
      const c1x = last === 'C' || last === 'S' ? 2 * x - lcx : x;
      const c1y = last === 'C' || last === 'S' ? 2 * y - lcy : y;
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, nx, ny);
      lcx = c2x; lcy = c2y;
      x = nx; y = ny;
    } else if (C === 'Q') {
      const c1x = num() + (rel ? x : 0);
      const c1y = num() + (rel ? y : 0);
      const nx = num() + (rel ? x : 0);
      const ny = num() + (rel ? y : 0);
      ctx.quadraticCurveTo(c1x, c1y, nx, ny);
      lcx = c1x; lcy = c1y;
      x = nx; y = ny;
    } else if (C === 'T') {
      const nx = num() + (rel ? x : 0);
      const ny = num() + (rel ? y : 0);
      const c1x = last === 'Q' || last === 'T' ? 2 * x - lcx : x;
      const c1y = last === 'Q' || last === 'T' ? 2 * y - lcy : y;
      ctx.quadraticCurveTo(c1x, c1y, nx, ny);
      lcx = c1x; lcy = c1y;
      x = nx; y = ny;
    } else if (C === 'Z') {
      ctx.closePath();
      x = sx; y = sy;
      lcx = lcy = null;
    }
    last = C;
  }
  ctx.restore();
}

/** 在 ctx 上绘制内置图标（白色描边，供 UI 纹理使用） */
function drawIcon(ctx, name, cx, cy, size, lineWidth) {
  const paths = ICONS[name];
  if (!paths) return false;
  ctx.save();
  for (let i = 0; i < paths.length; i++) {
    tracePath(ctx, paths[i], cx, cy, size);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  ctx.restore();
  return true;
}

module.exports = {
  ICONS: ICONS,
  drawIcon: drawIcon,
};
