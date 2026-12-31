/* Cell UI · glass-engine.js（由 scripts/build-site.mjs 自动生成，来源 miniprogram_dist/glass） */
(function () {
  var modules = {}, cache = {};
  function require(id) {
    if (cache[id]) return cache[id].exports;
    var m = { exports: {} };
    cache[id] = m;
    modules[id](m, m.exports, require);
    return m.exports;
  }
modules["core"] = function (module, exports, require) {
/**
 * Cell UI · glass/core.js
 * WebGL 玻璃引擎公共工具：着色器编译、弹簧积分、贴图加载。
 */

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error('shader: ' + log);
  }
  return sh;
}

/** 创建并链接着色器程序，返回 { program, buffer } */
function createProgram(gl, fragSrc) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error('link: ' + gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.clearColor(0, 0, 0, 0);
  gl.disable(gl.DEPTH_TEST);
  return { program: program, buffer: buffer };
}

/** 加载图片到 WebGL 纹理（bg 纹理使用 mipmap，画面缩小后依然细腻） */
function loadTexture(gl, canvas, src, unit, onLoad, onError) {
  let img = null;
  try {
    img = canvas.createImage();
  } catch (e) {
    img = null;
  }
  if (!img) {
    if (onError) onError('canvas.createImage 不可用');
    return null;
  }
  const tex = gl.createTexture();
  img.onload = function () {
    try {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      // WebGL1 只有 2 的幂纹理才能生成 mipmap；非 2 的幂（如 750×1500）退回线性过滤，避免采样全黑
      const w = img.naturalWidth || img.width || 0;
      const h = img.naturalHeight || img.height || 0;
      const pot = function (v) { return v > 0 && (v & (v - 1)) === 0; };
      if (pot(w) && pot(h)) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.generateMipmap(gl.TEXTURE_2D);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      if (onLoad) onLoad(tex);
    } catch (e) {
      // 纹理上传失败
      if (onError) onError(e && e.message ? e.message : String(e));
    }
  };
  img.onerror = function (err) {
    if (onError) onError('背景纹理加载失败：' + JSON.stringify(err && err.detail ? err.detail : err));
  };
  img.src = src;
  return { tex: tex, img: img };
}

/* ---------------- 弹簧物理（数值来自 bilalgursen/liquid-glass） ---------------- */

function makeSpring(x) {
  return { x: x || 0, v: 0 };
}

function clamp(v, low, high) {
  return Math.max(low, Math.min(high, v));
}

function soft(x, low, high) {
  const edge = clamp(x, low, high);
  const tail = (high - low) / 3;
  return tail > 0 ? edge + tail * Math.tanh((0.55 * (x - edge)) / tail) : edge;
}

/** 二阶弹簧积分，返回是否仍在运动 */
function stepSpring(s, target, period, dt, unit, eps, vEps) {
  const omega = (2 * Math.PI) / period.response;
  const zeta = period.damping;
  const sub = dt / 4;
  for (let i = 0; i < 4; i++) {
    const a = omega * omega * (target - s.x) - 2 * zeta * omega * s.v;
    s.v += a * sub;
    s.x += s.v * sub;
  }
  const u = unit === undefined ? 1 : unit;
  const e = eps === undefined ? 0.01 : eps;
  const ve = vEps === undefined ? 0.2 : vEps;
  if (Math.abs(s.x - target) * u < e && Math.abs(s.v) * u < ve) {
    s.x = target;
    s.v = 0;
    return false;
  }
  return true;
}

function getWindowInfo() {
  try {
    return wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
  } catch (e) {
    return { windowWidth: 375, windowHeight: 667, pixelRatio: 2 };
  }
}

module.exports = {
  VERT: VERT,
  compile: compile,
  createProgram: createProgram,
  loadTexture: loadTexture,
  makeSpring: makeSpring,
  clamp: clamp,
  soft: soft,
  stepSpring: stepSpring,
  getWindowInfo: getWindowInfo,
};

};
modules["icons"] = function (module, exports, require) {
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

};
modules["material"] = function (module, exports, require) {
/**
 * Cell UI · glass/material.js
 * 液态玻璃「统一材质」：Surface / Slider / Dock 三个 WebGL 引擎共用的着色函数与参数。
 *
 * 之前三个引擎各自实现了一套材质（来自不同来源：Dock 移植自 v10 实验，Surface / Slider 新写），
 * 饱和、染色、发丝高光边、内圈阴影、光池、折射方向与倒角宽度各不相同，看起来不像同一种玻璃。
 * 现在所有材质数值集中在这里，三个引擎的片元着色器都注入同一段 GLSL：
 *  - 色彩分级：透过玻璃看到的场景统一提饱和 + 对比（glassGrade）
 *  - 玻璃体：极轻提亮 + 淡冷白染色，不做大面积高光渐变（glassBody / glassLensBody）
 *  - 发丝高光边：受光弧白色、背面暗色（glassHairline / glassLensHairline）
 *  - 内圈折射阴影（glassInnerRing / glassLensInnerRing）
 *  - 径向光池（glassGlow）与液滴高光点（glassLensSpec）
 */
const MATERIAL = {
  grade: { saturation: 1.30, contrast: 1.06 },
  body: { lift: 0.015, tint: [0.97, 0.975, 0.985] },
  panel: { rimWidth: 1.35, rimHi: 0.60, rimLo: 0.32, innerRing: 0.15, innerRingDecay: 3.2 },
  lens: {
    rimWidth: 1.5,
    rimHi: 0.66,
    rimLo: 0.30,
    innerRing: 0.14,
    innerRingDecay: 3.0,
    tintAlpha: 0.02,
    bezel: 0.55,
    zoom: 1.14,
    specX: -0.34,
    specY: -0.40,
    specSigma: 0.34,
    specBase: 0.06,
    specPress: 0.08,
  },
  glow: { alpha: 0.12, power: 2.3 },
  chroma: 0.09,
  /** 默认光源方向（左上） */
  light: [-0.382, -0.924],
  /** 按压时折射加深倍率 */
  press: { panel: 0.55, lens: 0.50 },
};

/* 由 MATERIAL 生成共享 GLSL（数值内联，单一事实来源） */
const g = MATERIAL.grade;
const b = MATERIAL.body;
const p = MATERIAL.panel;
const l = MATERIAL.lens;
const gl = MATERIAL.glow;
const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const tint = `vec3(${f(b.tint[0])}, ${f(b.tint[1])}, ${f(b.tint[2])})`;

const GLSL = `
vec3 glassGrade(vec3 c) {
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(lum), c, ${f(g.saturation)});
  c = (c - 0.5) * ${f(g.contrast)} + 0.5;
  return max(c, vec3(0.0));
}
vec3 glassBody(vec3 c, float tintAlpha) {
  c = mix(c, vec3(1.0), ${f(b.lift)});
  return mix(c, ${tint}, tintAlpha);
}
vec3 glassLensBody(vec3 c) {
  return mix(c, ${tint}, ${f(l.tintAlpha)});
}
float glassLit(vec2 n, vec2 lightDir) {
  return smoothstep(0.14, 0.88, clamp(dot(n, lightDir) * 0.5 + 0.5, 0.0, 1.0));
}
vec3 glassHairline(vec3 col, float inset, float widthPx, vec2 n, vec2 lightDir) {
  float rim = 1.0 - smoothstep(0.0, widthPx, inset);
  float k = glassLit(n, lightDir);
  return mix(col, mix(vec3(0.0), vec3(1.0), k), rim * mix(${f(p.rimLo)}, ${f(p.rimHi)}, k));
}
vec3 glassLensHairline(vec3 col, float inset, float widthPx, vec2 n, vec2 lightDir) {
  float rim = 1.0 - smoothstep(0.0, widthPx, inset);
  float k = glassLit(n, lightDir);
  return mix(col, mix(vec3(0.0), vec3(1.0), k), rim * mix(${f(l.rimLo)}, ${f(l.rimHi)}, k));
}
float glassInnerRing(float inset, float px) {
  return 1.0 - ${f(p.innerRing)} * exp(-max(inset, 0.0) / (${f(p.innerRingDecay)} * px));
}
float glassLensInnerRing(float inset, float px) {
  return 1.0 - ${f(l.innerRing)} * exp(-max(inset, 0.0) / (${f(l.innerRingDecay)} * px));
}
float glassGlow(float dist01) {
  return pow(max(0.0, 1.0 - clamp(dist01, 0.0, 1.0)), ${f(gl.power)});
}
float glassLensSpec(vec2 q, float pressK) {
  float d = length(q - vec2(${f(l.specX)}, ${f(l.specY)}));
  return exp(-pow(d / ${f(l.specSigma)}, 2.0)) * (${f(l.specBase)} + ${f(l.specPress)} * clamp(pressK, 0.0, 1.0));
}
`;

module.exports = {
  MATERIAL: MATERIAL,
  GLSL: GLSL,
};

};
modules["dock-engine"] = function (module, exports, require) {
/**
 * Cell UI · glass/dock-engine.js
 * WebGL 液态玻璃 Dock 渲染器（移植自 experiments/webgl-glass v10，通用化为任意 N 项）。
 *
 * 能力：
 *  - 背景纹理采样 + 12 次多点模糊 + 干净玻璃底座（饱和提亮 + 游走发丝高光边）
 *  - 选中项上方的液滴透镜（真实折射 / 强色散 / 发丝高光边 / 柔和投影 / 径向光池）
 *  - 按压：选中项「升起」为液滴透镜（+16px 放大、折射加深 1.35×、投影抬高、光池亮起）
 *  - 拖动：透镜跟手（弹簧跟随），速度越快越被拉长压扁；松手吸附到最近项并落回扁平胶囊
 *  - 图标与文字绘制到离屏 2D 画布作为 UI 纹理，被透镜一起放大折射
 *
 * 依赖：glass/core.js、glass/icons.js、glass/material.js（与 Surface / Slider 共用同一套材质函数）
 */
const core = require('core');
const icons = require('icons');
const { MATERIAL, GLSL: MATERIAL_GLSL } = require('material');

const FRAG = `
precision highp float;
varying vec2 v_uv;
${MATERIAL_GLSL}
uniform sampler2D u_bg;
uniform sampler2D u_ui;
uniform vec2 u_screen;
uniform vec4 u_canvas;
uniform vec4 u_dock;
uniform vec4 u_blob;
uniform vec4 u_flat;
uniform float u_up;
uniform float u_lift;
uniform float u_strength;
uniform float u_slotW;
uniform float u_dockPad;
uniform float u_active;
uniform float u_lightX;
uniform float u_speed;
uniform vec3 u_uiIdle;
uniform vec3 u_uiActive;
uniform vec3 u_frostTint;
uniform float u_milk;
uniform vec3 u_flatTint;
uniform float u_flatMix;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float gauss(float x, float w) {
  float t = x / max(w, 1e-4);
  return exp(-t * t);
}
vec2 gradBox(vec2 p, vec2 b, float r) {
  float e = 1.0;
  float dx = sdRoundBox(p + vec2(e, 0.0), b, r) - sdRoundBox(p - vec2(e, 0.0), b, r);
  float dy = sdRoundBox(p + vec2(0.0, e), b, r) - sdRoundBox(p - vec2(0.0, e), b, r);
  vec2 g = vec2(dx, dy);
  return g / max(length(g), 1e-5);
}
vec3 bgAt(vec2 pos) {
  return texture2D(u_bg, pos / u_screen).rgb;
}
vec3 blurBg(vec2 pos, float rad) {
  vec3 acc = bgAt(pos) * 0.16;
  acc += (bgAt(pos + vec2(rad, 0.0)) + bgAt(pos - vec2(rad, 0.0))
        + bgAt(pos + vec2(0.0, rad)) + bgAt(pos - vec2(0.0, rad))) * 0.10;
  float r2 = rad * 1.8;
  acc += (bgAt(pos + vec2(r2, 0.0)) + bgAt(pos - vec2(r2, 0.0))
        + bgAt(pos + vec2(0.0, r2)) + bgAt(pos - vec2(0.0, r2))) * 0.04;
  vec2 d = vec2(rad * 0.9);
  acc += (bgAt(pos + d) + bgAt(pos - d)
        + bgAt(pos + vec2(d.x, -d.y)) + bgAt(pos + vec2(-d.x, d.y))) * 0.07;
  return acc;
}

// 磨砂玻璃底座（Dock 与透镜内折射共用）
vec3 dockGlassAt(vec2 pos, float k, float blurRad, float milk) {
  vec2 dC = u_dock.xy + u_dock.zw * 0.5;
  vec2 dH = u_dock.zw * 0.5;
  vec2 dp = pos - dC;
  float dDock = sdRoundBox(dp, dH, dH.y);
  float insetD = -dDock;
  vec2 nD = gradBox(dp, dH, dH.y);
  float nx = clamp(dp.x / dH.x, -1.0, 1.0);
  float ny = clamp(dp.y / dH.y * 0.5 + 0.5, 0.0, 1.0);

  // 统一材质：色彩分级 → 玻璃体（淡染色）→ 内圈阴影 → 发丝高光边（光源随透镜位置滑动）
  vec3 col = glassBody(glassGrade(blurBg(pos, blurRad)), milk);
  col *= glassInnerRing(insetD, 1.0);
  vec2 L = normalize(vec2(${MATERIAL.light[0]} + u_lightX * 0.35, ${MATERIAL.light[1]}));
  col = glassHairline(col, insetD, ${MATERIAL.panel.rimWidth}, nD, L);
  return col;
}

void applyFlat(inout vec3 col, vec2 pos, float k, float flatAlpha) {
  if (u_flat.z > 0.0 && flatAlpha > 0.002) {
    vec2 fC = u_flat.xy + u_flat.zw * 0.5;
    vec2 fH = u_flat.zw * 0.5;
    vec2 fp = pos - fC;
    float dF = sdRoundBox(fp, fH, fH.y);
    float aF = (1.0 - smoothstep(-0.7, 0.7, dF)) * flatAlpha;
    float fin = -dF;
    vec2 nF = gradBox(fp, fH, fH.y);
    float fny = clamp(fp.y / fH.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 flatCol = mix(col, u_flatTint, u_flatMix * (1.04 - 0.14 * fny));
    flatCol *= glassInnerRing(fin, 1.0);
    vec2 LF = normalize(vec2(${MATERIAL.light[0]} + u_lightX * 0.35, ${MATERIAL.light[1]}));
    flatCol = glassHairline(flatCol, fin, ${MATERIAL.panel.rimWidth}, nF, LF);
    col = mix(col, flatCol, aF);
  }
}

vec3 applyUi(vec3 col, vec2 pos) {
  vec2 uv = (pos - u_canvas.xy) / u_canvas.zw;
  vec4 ui = texture2D(u_ui, uv);
  float localX = pos.x - u_dock.x;
  float idx = floor((localX - u_dockPad) / u_slotW);
  float isActive = step(abs(idx - u_active), 0.5);
  vec3 uiColor = mix(u_uiIdle, u_uiActive, isActive);
  float uiAlpha = ui.a * mix(0.80, 1.0, isActive) * 0.96;
  return mix(col, uiColor, uiAlpha);
}

vec3 baseSceneAt(vec2 pos, float k, float flatAlpha) {
  vec3 col = dockGlassAt(pos, k, 7.5 * k, u_milk);
  applyFlat(col, pos, k, flatAlpha);
  return applyUi(col, pos);
}

vec3 lensSceneAt(vec2 pos, float k, float flatAlpha) {
  vec2 dC = u_dock.xy + u_dock.zw * 0.5;
  vec2 dH = u_dock.zw * 0.5;
  float dDock = sdRoundBox(pos - dC, dH, dH.y);
  float inside = 1.0 - smoothstep(-0.8, 0.8, dDock);

  vec3 bgCol = glassLensBody(glassGrade(blurBg(pos, 0.35 * k)));
  vec3 inCol = glassLensBody(glassGrade(dockGlassAt(pos, k, 1.6 * k, u_milk * 0.67)));
  applyFlat(inCol, pos, k, flatAlpha * 0.3);
  inCol = applyUi(inCol, pos);

  return mix(bgCol, inCol, inside);
}

void main() {
  vec2 inner = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 frag = u_canvas.xy + inner * u_canvas.zw;
  float k = u_dock.w / 58.0;

  vec2 dC = u_dock.xy + u_dock.zw * 0.5;
  vec2 dH = u_dock.zw * 0.5;
  vec2 dp = frag - dC;
  float dDock = sdRoundBox(dp, dH, dH.y);
  float aDock = 1.0 - smoothstep(-0.6, 0.6, dDock);

  vec2 shP = frag - (dC + vec2(0.0, 4.0 * k));
  float dSh = sdRoundBox(shP, dH, dH.y);
  float shadowA = 0.15 * exp(-max(dSh, 0.0) / (4.6 * k));
  shadowA *= 1.0 - smoothstep(10.0 * k, 21.0 * k, dSh);

  float lensA = 0.0;
  float lensMask = 0.0;
  vec3 lensCol = vec3(0.0);
  if (u_blob.z > 1.0 && u_up > 0.002) {
    vec2 bC = u_blob.xy + u_blob.zw * 0.5;
    vec2 bH = u_blob.zw * 0.5;
    vec2 bp = frag - bC;
    float dB = sdRoundBox(bp, bH, bH.y);
    float aBlob = 1.0 - smoothstep(-0.7, 0.7, dB);
    lensA = aBlob * clamp(u_up, 0.0, 1.0);
    lensMask = aBlob;
    if (lensA > 0.002) {
      float inset = -dB;
      float bezel = max(1.0, min(bH.x, bH.y) * ${MATERIAL.lens.bezel});
      vec2 n = gradBox(bp, bH, bH.y);
      float t = clamp(1.0 - inset / bezel, 0.0, 1.0);
      float s = t * t;
      float liftK = clamp(u_lift, 0.0, 1.0);
      // 放大 + 凸透镜折射（与 Surface / Slider 同方向：向透镜中心采样）+ 按压加深
      float zoom = 1.0 + 0.14 * liftK;
      vec2 zoomed = bC + bp / zoom;
      vec2 off = -n * s * u_strength * (1.0 + ${MATERIAL.press.lens} * liftK);
      vec2 src = zoomed + off;
      float flatAlpha = clamp(1.0 - u_up, 0.0, 1.0);
      vec3 liquid = lensSceneAt(src, k, flatAlpha);
      // 统一材质：内圈柔影 → 发丝高光边 → 顶部柔和液滴高光点
      liquid *= glassLensInnerRing(inset, 1.0);
      vec2 L = normalize(vec2(${MATERIAL.light[0]} + u_lightX * 0.35, ${MATERIAL.light[1]}));
      liquid = glassLensHairline(liquid, inset, 1.6, n, L);
      vec2 q = bp / max(bH.y, 1.0);
      liquid += vec3(1.0) * glassLensSpec(q - vec2(u_lightX * 0.22, 0.0), liftK);
      lensCol = liquid;
    }
  }

  // 液滴投影轮廓：面板内部压暗基座 + 面板外部投影共用
  float lensHalo = 0.0;
  if (u_blob.z > 1.0 && u_up > 0.002) {
    vec2 bC = u_blob.xy + u_blob.zw * 0.5;
    vec2 bH = u_blob.zw * 0.5;
    float liftC = clamp(u_lift, 0.0, 1.2);
    float dH = sdRoundBox(frag - (bC + vec2(0.0, (2.4 + 3.2 * liftC) * k)), bH, bH.y) - 1.2 * k;
    lensHalo = exp(-max(dH, 0.0) / ((3.0 + 1.8 * liftC) * k)) * (1.0 - smoothstep(6.0 * k, (14.0 + 7.0 * liftC) * k, dH)) * clamp(u_up, 0.0, 1.0);
  }

  float glassMask = max(aDock, lensMask);
  vec3 premul = vec3(0.0);
  float outA = 0.0;
  if (glassMask > 0.002) {
    float flatAlpha = clamp(1.0 - u_up, 0.0, 1.0);
    vec3 colPremul = vec3(0.0);
    float baseA = 0.0;
    if (aDock > 0.002) {
      vec3 baseCol = baseSceneAt(frag, k, flatAlpha);
      baseCol *= 1.0 - clamp(lensHalo, 0.0, 1.0) * 0.22;
      colPremul = baseCol * aDock;
      baseA = aDock;
    }
    if (lensA > 0.002) {
      colPremul = colPremul * (1.0 - lensA) + lensCol * lensA;
      baseA = baseA + lensA * (1.0 - baseA);
    }
    premul = colPremul;
    outA = baseA;
  }

  // 指针 / 透镜辉光：柔和光池（只作用在玻璃区域内）
  if (u_blob.z > 1.0 && u_lift > 0.01) {
    vec2 gC = u_blob.xy + u_blob.zw * 0.5;
    float gR = max(u_blob.z, u_blob.w) * 1.55;
    float gt = clamp(length(frag - gC) / max(gR, 1.0), 0.0, 1.0);
    float gl = glassGlow(gt) * ${MATERIAL.glow.alpha} * clamp(u_lift, 0.0, 1.0);
    premul += vec3(1.0) * gl * outA;
  }

  shadowA = max(shadowA, clamp(lensHalo, 0.0, 1.0) * 0.25);
  float shadowOut = shadowA * (1.0 - outA);
  premul += vec3(0.10, 0.15, 0.24) * shadowOut;
  outA += shadowOut;
  gl_FragColor = vec4(premul, outA);
}
`;

// 运动曲线（来自 bilalgursen/liquid-glass GlassTabBar 的数值）
const MOTION = {
  settle: { response: 0.4, damping: 0.85 },
  follow: { response: 0.2, damping: 0.85 },
  size: { response: 0.25, damping: 1 },
  lift: 16,
  magnify: 0.16,
  rise: { response: 0.25, damping: 1 },
  fade: { response: 0.4, damping: 1 },
  hang: 0.22,
  near: 8,
  pull: 32,
};

const THEMES = {
  light: {
    uiIdle: [0.38, 0.45, 0.55],
    uiActive: [0.075, 0.43, 0.92],
    frostTint: [0.97, 0.975, 0.985],
    milk: 0.03,
    flatTint: [0.95, 0.955, 0.965],
    flatMix: 0.20,
  },
  dark: {
    uiIdle: [0.62, 0.72, 0.86],
    uiActive: [0.66, 0.82, 1.0],
    frostTint: [0.97, 0.975, 0.985],
    milk: 0.03,
    flatTint: [0.95, 0.955, 0.965],
    flatMix: 0.16,
  },
};

function normalizeItems(items) {
  return (items || []).map(function (item, i) {
    const it = item || {};
    return {
      key: it.key !== undefined && it.key !== null ? String(it.key) : String(i),
      label: it.label === undefined || it.label === null ? '' : String(it.label),
      icon: it.icon || '',
      image: it.iconImage || '',
    };
  });
}

function DockRenderer(opts) {
  this.canvas = opts.canvas;
  this.rect = opts.rect; // 画布在屏幕中的位置：{ left, top, width, height }（css px）
  this.win = {
    width: opts.windowWidth || 375,
    height: opts.windowHeight || 667,
    dpr: opts.pixelRatio || 2,
  };
  this.src = opts.src || '';
  this.items = normalizeItems(opts.items);
  this.count = Math.max(1, this.items.length);
  this.active = core.clamp(opts.active || 0, 0, this.count - 1);
  this.theme = opts.theme === 'dark' ? 'dark' : 'light';
  this.onChange = opts.onChange || function () {};
  this.onReady = opts.onReady || function () {};
  this.onError = opts.onError || function () {};
  this.gl = null;
  this.program = null;
  this.ready = false;
  this.timer = null;
  this.hold = null;
  this.selected = this.active;
  this.raised = false;
  this.raisedFor = 0;
  this.loweredPending = false;
  this.arriving = false;
  this.s = null;
  this.to = { grow: 1, x: 0, y: 0, strain: 0 };
  this.flex = null;
  this.destroyed = false;
  this._init();
}

DockRenderer.prototype._init = function () {
  const canvas = this.canvas;
  let gl = null;
  try {
    gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  } catch (e) {
    gl = null;
  }
  if (!gl) {
    this.onError('WebGL 不可用');
    return;
  }
  this.gl = gl;

  const dpr = (this.win.dpr || 2) * 1.5;
  const cssW = this.rect.width;
  const cssH = this.rect.height;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const rpx = this.win.width / 750;
  const padX = 20 * rpx; // canvas 左右外扩（Dock 左侧 32rpx - canvas 左侧 12rpx）
  const padY = 40 * rpx; // canvas 上下外扩
  const dockW = cssW - padX * 2;
  const dockH = cssH - padY * 2;
  const pad = 6 * rpx;
  const slotW = (dockW - pad * 2) / this.count;
  const blobH = dockH - pad * 2;

  this.dpr = dpr;
  this.padX = padX;
  this.padY = padY;
  this.pad = pad;
  this.dockW = dockW;
  this.dockH = dockH;
  this.slotW = slotW;
  this.blobH = blobH;
  this.canvasRect = { left: this.rect.left, top: this.rect.top, width: cssW, height: cssH };
  this.dockRect = { left: this.rect.left + padX, top: this.rect.top + padY, width: dockW, height: dockH };
  this.screen = { w: this.win.width, h: this.win.height };
  this.weight = this._weigh(dockW, dockH);

  try {
    this._setupGL(gl);
  } catch (e) {
    this.onError(e && e.message ? e.message : String(e));
    return;
  }
  this._loadBackground(gl, canvas, this.src);
};

DockRenderer.prototype.setSource = function (src) {
  if (!this.gl || !this.canvas) return;
  this._loadBackground(this.gl, this.canvas, src);
};

DockRenderer.prototype._loadBackground = function (gl, canvas, src) {
  const self = this;
  core.loadTexture(
    gl,
    canvas,
    src,
    0,
    function (tex) {
      if (self.destroyed) return;
      self.bgTex = tex;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(self.u.bg, 0);
      self._buildUiTexture();
      self.ready = true;
      self._resetMotion();
      self._applyThemeUniforms();
      self._draw();
      self.onReady();
    },
    function (msg) {
      if (!self.destroyed) self.onError(msg);
    }
  );
};

DockRenderer.prototype._weigh = function (w, h) {
  const long = Math.max(w, h);
  const small = long < 120;
  const t = small ? 0 : core.clamp((Math.min(w, h) - 44) / 116, 0, 1);
  const s = small ? 0 : core.clamp((long - 44) / 116, 0, 1);
  return {
    scale: long > 0 ? 1 + (16 - 12 * t) / long : 1,
    threshold: small ? 2000 : 6000 + 18000 * t,
    hold: { response: 0.262 + 0.052 * s, damping: 0.625 },
    release: { response: 0.4 - 0.04 * s, damping: 0.375 + 0.225 * s },
  };
};

DockRenderer.prototype._setupGL = function (gl) {
  const built = core.createProgram(gl, FRAG);
  this.program = built.program;
  const p = built.program;
  const loc = function (name) {
    return gl.getUniformLocation(p, name);
  };
  this.u = {
    bg: loc('u_bg'),
    ui: loc('u_ui'),
    screen: loc('u_screen'),
    canvas: loc('u_canvas'),
    dock: loc('u_dock'),
    blob: loc('u_blob'),
    flat: loc('u_flat'),
    up: loc('u_up'),
    strength: loc('u_strength'),
    slotW: loc('u_slotW'),
    dockPad: loc('u_dockPad'),
    active: loc('u_active'),
    lift: loc('u_lift'),
    lightX: loc('u_lightX'),
    speed: loc('u_speed'),
    uiIdle: loc('u_uiIdle'),
    uiActive: loc('u_uiActive'),
    frostTint: loc('u_frostTint'),
    milk: loc('u_milk'),
    flatTint: loc('u_flatTint'),
    flatMix: loc('u_flatMix'),
  };
  this.uiTex = gl.createTexture();
  this.bgTex = null;
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, this.uiTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(this.u.ui, 1);
  gl.activeTexture(gl.TEXTURE0);
  this.uiReady = false;
};

DockRenderer.prototype._applyThemeUniforms = function () {
  const gl = this.gl;
  const t = THEMES[this.theme] || THEMES.light;
  gl.uniform3fv(this.u.uiIdle, t.uiIdle);
  gl.uniform3fv(this.u.uiActive, t.uiActive);
  gl.uniform3fv(this.u.frostTint, t.frostTint);
  gl.uniform1f(this.u.milk, t.milk);
  gl.uniform3fv(this.u.flatTint, t.flatTint);
  gl.uniform1f(this.u.flatMix, t.flatMix);
};

/* ---------------- UI 纹理（图标 + 文字，被透镜放大折射） ---------------- */
DockRenderer.prototype._buildUiTexture = function () {
  const gl = this.gl;
  if (!gl) return;
  const W = this.canvas.width;
  const H = this.canvas.height;
  let oc = null;
  try {
    oc = wx.createOffscreenCanvas({ type: '2d', width: W, height: H });
  } catch (e) {
    oc = null;
  }
  if (!oc) return;
  const ctx = oc.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const dpr = this.dpr;
  const scale = this.dockH / 58;
  const slotPx = this.slotW * dpr;
  const originX = (this.padX + this.pad) * dpr;
  const originY = this.padY * dpr;
  const iconY = originY + 21 * dpr * scale;
  const labelY = originY + 42 * dpr * scale;
  const fontPx = Math.round(10.5 * dpr * scale);
  const iconSize = 20 * dpr * scale;
  ctx.font = '600 ' + fontPx + 'px sans-serif';
  for (let i = 0; i < this.count; i++) {
    const item = this.items[i];
    const cx = originX + slotPx * (i + 0.5);
    icons.drawIcon(ctx, item.icon, cx, iconY, iconSize, 1.8 * dpr * scale);
    if (item.label) ctx.fillText(item.label, cx, labelY);
  }
  this._uiCtx = ctx;
  this._uiCanvas = oc;
  this._uploadUi(oc);
  this._loadCustomIcons();
};

/** 把离屏画布上传为 UI 纹理 */
DockRenderer.prototype._uploadUi = function (oc) {
  const gl = this.gl;
  if (!gl) return;
  try {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.uiTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, oc);
    this.uiReady = true;
  } catch (e) {
    this.uiReady = false;
  }
};

/** 可选：item.iconImage 图片图标（按 alpha 作为蒙版）异步加载后补画到 UI 纹理 */
DockRenderer.prototype._loadCustomIcons = function () {
  const self = this;
  const ctx = this._uiCtx;
  const oc = this._uiCanvas;
  if (!ctx || !oc) return;
  const dpr = this.dpr;
  const scale = this.dockH / 58;
  const slotPx = this.slotW * dpr;
  const originX = (this.padX + this.pad) * dpr;
  const originY = this.padY * dpr;
  const iconY = originY + 21 * dpr * scale;
  const iconSize = 20 * dpr * scale;
  let pending = 0;
  this.items.forEach(function (item, i) {
    if (!item.image) return;
    let img = null;
    try {
      img = oc.createImage();
    } catch (e) {
      img = null;
    }
    if (!img) return;
    pending++;
    img.onload = function () {
      if (self.destroyed) return;
      const cx = originX + slotPx * (i + 0.5);
      try {
        ctx.drawImage(img, cx - iconSize / 2, iconY - iconSize / 2, iconSize, iconSize);
      } catch (e) {
        // 忽略单张图片绘制失败
      }
      if (--pending <= 0) self._uploadUi(oc);
    };
    img.onerror = function () {
      if (--pending <= 0) self._uploadUi(oc);
    };
    img.src = item.image;
  });
};

/* ---------------- 运动状态 ---------------- */
DockRenderer.prototype._centre = function (i) {
  return this.pad + this.slotW * (i + 0.5);
};
DockRenderer.prototype._tabAt = function (px) {
  if (px < this.pad || px >= this.pad + this.slotW * this.count) return -1;
  return core.clamp(Math.floor((px - this.pad) / this.slotW), 0, this.count - 1);
};
DockRenderer.prototype._nearest = function (px) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < this.count; i++) {
    const d = Math.abs(this._centre(i) - px);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
};
DockRenderer.prototype._resetMotion = function () {
  this.selected = core.clamp(this.active, 0, this.count - 1);
  const c = this._centre(this.selected);
  this.s = {
    x: core.makeSpring(c),
    w: core.makeSpring(this.slotW),
    lift: core.makeSpring(0),
    clear: core.makeSpring(0),
    grow: core.makeSpring(1),
    pullX: core.makeSpring(0),
    pullY: core.makeSpring(0),
    strain: core.makeSpring(0),
  };
  this.goal = c;
  this.wide = this.slotW;
  this.how = MOTION.settle;
  this.raised = false;
  this.raisedFor = 0;
  this.loweredPending = false;
  this.arriving = false;
  this.hold = null;
  this.to = { grow: 1, x: 0, y: 0, strain: 0 };
  this.flex = {
    w: core.makeSpring(1),
    h: core.makeSpring(1),
    speed: 0,
    change: 0,
    lastSpeed: 0,
    lastX: c,
    sampled: false,
  };
};
DockRenderer.prototype._travel = function (i, target, by) {
  this.goal = target;
  this.wide = this.slotW;
  this.how = by;
};

/* ---------------- 触摸：按下 / 拖动 / 松手（入参为相对画布的坐标） ---------------- */
DockRenderer.prototype._toDock = function (p) {
  if (!p) return null;
  return { x: p.x - this.padX, y: p.y - this.padY };
};

DockRenderer.prototype.touchStart = function (point) {
  if (!this.ready || !this.s || this.hold) return;
  const p = this._toDock(point);
  if (!p) return;
  if (p.y < -6 || p.y > this.dockH + 6) return;
  const i = this._tabAt(p.x);
  if (i < 0) return;
  this.arriving = false;
  this.loweredPending = false;
  this.hold = { index: i, from: p, over: i, dragged: false };
  this._travel(i, this._centre(i), MOTION.settle);
  this.raised = true;
  this.raisedFor = 0;
  this.flex.lastX = this.s.x.x;
  this.flex.sampled = true;
  this._kick();
};

DockRenderer.prototype.touchMove = function (point) {
  if (!this.hold) return;
  const p = this._toDock(point);
  if (!p) return;
  const hold = this.hold;
  const way = p.x - hold.from.x;
  const next = this._tabAt(p.x);
  hold.over = next >= 0 ? next : this._nearest(p.x);
  if (way === 0 && !hold.dragged) return;
  hold.dragged = true;
  const half = this.slotW / 2;
  this._travel(
    hold.over,
    core.clamp(this._centre(hold.index) + way, half, Math.max(half, this.dockW - half)),
    MOTION.follow
  );
  this._kick();
};

DockRenderer.prototype.touchEnd = function () {
  if (!this.hold) return;
  const over = this.hold.over;
  this.hold = null;
  this.to = { grow: 1, x: 0, y: 0, strain: 0 };
  if (over >= 0 && over < this.count) {
    const changed = over !== this.selected;
    this.selected = over;
    this.active = over;
    if (changed) {
      const item = this.items[over];
      this.onChange(over, item);
    }
  }
  this._travel(this.selected, this._centre(this.selected), MOTION.settle);
  this.arriving = Math.abs(this.s.x.x - this.goal) >= MOTION.near;
  this.loweredPending = !this.arriving;
  this._kick();
};

/* ---------------- 外部接口 ---------------- */
DockRenderer.prototype.setActive = function (index, force) {
  if (!this.s || this.hold) return;
  const idx = core.clamp(index, 0, this.count - 1);
  if (!force && idx === this.selected) return;
  this.active = idx;
  this._resetMotion();
  this._draw();
};

DockRenderer.prototype.setItems = function (items) {
  this.items = normalizeItems(items);
  this.count = Math.max(1, this.items.length);
  this.active = core.clamp(this.active, 0, this.count - 1);
  if (this.gl && this.rect) {
    const slotW = (this.dockW - this.pad * 2) / this.count;
    this.slotW = slotW;
    this.weight = this._weigh(this.dockW, this.dockH);
    if (this.ready) {
      this._buildUiTexture();
      this._resetMotion();
      this._draw();
    }
  }
};

DockRenderer.prototype.setTheme = function (theme) {
  this.theme = theme === 'dark' ? 'dark' : 'light';
  if (this.ready && this.gl) {
    this._applyThemeUniforms();
    this._draw();
  }
};

DockRenderer.prototype.destroy = function () {
  this.destroyed = true;
  if (this.timer) {
    clearTimeout(this.timer);
    this.timer = null;
  }
  this.hold = null;
};

/* ---------------- 动画循环 ---------------- */
DockRenderer.prototype._kick = function () {
  if (this.timer) return;
  this._tick();
};
DockRenderer.prototype._tick = function () {
  this.timer = null;
  if (!this.ready || !this.s || this.destroyed) return;
  this._stepMotion(1 / 60);
  this._draw();
  if (!this._isSettled()) {
    const self = this;
    this.timer = setTimeout(function () {
      self._tick();
    }, 16);
  }
};
DockRenderer.prototype._stepMotion = function (dt) {
  const s = this.s;
  const step = core.stepSpring;
  const clamp = core.clamp;
  const soft = core.soft;
  step(s.x, this.goal, this.how, dt);
  step(s.w, this.wide, MOTION.size, dt);

  if (this.arriving && Math.abs(s.x.x - this.goal) < MOTION.near) {
    this.arriving = false;
    this.loweredPending = true;
  }
  this.raisedFor += dt;
  if (this.loweredPending && this.raisedFor >= MOTION.hang) {
    this.raised = false;
    this.loweredPending = false;
  }
  step(s.lift, this.raised ? 1 : 0, MOTION.rise, dt, MOTION.lift);
  step(s.clear, this.raised ? 1 : 0, this.raised ? MOTION.rise : MOTION.fade, dt, 2);

  const by = this.hold ? this.weight.hold : this.weight.release;
  step(s.grow, this.to.grow, by, dt, this.dockW);
  step(s.pullX, this.to.x, by, dt);
  step(s.pullY, this.to.y, by, dt);
  step(s.strain, this.to.strain, by, dt, this.dockW);

  // 速度让透镜变长变薄（flex）
  const flex = this.flex;
  const wInput = Math.max(1, s.w.x + MOTION.lift * s.lift.x);
  const hInput = Math.max(1, this.blobH + MOTION.lift * s.lift.x);
  const bending = this.raised || s.lift.x > 0.01 || s.clear.x > 0.01;
  if (bending) {
    const inst = (s.x.x - flex.lastX) / dt;
    flex.lastX = s.x.x;
    if (!flex.sampled) {
      flex.speed = inst;
      flex.sampled = true;
    } else {
      flex.speed += 0.35 * (inst - flex.speed);
    }
    const accel = (Math.abs(flex.speed) - Math.abs(flex.lastSpeed)) / dt;
    flex.change += 0.35 * (accel - flex.change);
    flex.lastSpeed = flex.speed;

    const t = clamp((Math.min(wInput, hInput) - 37) / 33, 0, 1);
    const room = 6 + 18 * t;
    const low = 0.94 - 0.02 * t;
    const high = 1.06 + 0.02 * t;
    const push = clamp(flex.change / (2000 + 500 * t), -1.5, 2);
    const widest = Math.min(high, 1 + room / wInput);
    const thinnest = Math.max(low, 1 - room / hInput);
    const sxTarget = soft(1 + push * (widest - 1), Math.max(low, 1 - room / wInput), widest);
    const syTarget = soft(1 + push * (thinnest - 1), thinnest, Math.min(high, 1 + room / hInput));
    const flexBy = { response: 0.444 + 0.056 * t, damping: 0.56 + 0.34 * t };
    step(flex.w, sxTarget, flexBy, dt, wInput);
    step(flex.h, syTarget, flexBy, dt, hInput);
  } else if (Math.abs(flex.w.x - 1) > 0.0005 || Math.abs(flex.h.x - 1) > 0.0005 || Math.abs(flex.w.v) + Math.abs(flex.h.v) > 0.005) {
    flex.speed = flex.change = flex.lastSpeed = 0;
    flex.lastX = s.x.x;
    step(flex.w, 1, { response: 0.3, damping: 0.9 }, dt);
    step(flex.h, 1, { response: 0.3, damping: 0.9 }, dt);
  }
};
DockRenderer.prototype._isSettled = function () {
  const s = this.s;
  if (this.hold || this.arriving || this.loweredPending || this.raised) return false;
  return (
    Math.abs(s.x.x - this.goal) < 0.06 && Math.abs(s.x.v) < 0.6 &&
    Math.abs(s.w.x - this.wide) < 0.02 &&
    Math.abs(s.lift.x) < 0.002 && Math.abs(s.lift.v) < 0.02 &&
    Math.abs(s.clear.x) < 0.002 && Math.abs(s.clear.v) < 0.02 &&
    Math.abs(s.grow.x - this.to.grow) < 0.0004 && Math.abs(s.grow.v) < 0.004 &&
    Math.abs(s.pullX.x - this.to.x) < 0.03 && Math.abs(s.pullX.v) < 0.3 &&
    Math.abs(s.pullY.x - this.to.y) < 0.03 && Math.abs(s.pullY.v) < 0.3 &&
    Math.abs(s.strain.x - this.to.strain) < 0.0003 &&
    Math.abs(this.flex.w.x - 1) < 0.001 && Math.abs(this.flex.h.x - 1) < 0.001
  );
};

/* ---------------- 绘制 ---------------- */
DockRenderer.prototype._draw = function () {
  if (!this.ready || !this.gl || !this.s) return;
  const gl = this.gl;
  const s = this.s;
  const d = this.dockRect;
  const cRect = this.canvasRect;
  const clamp = core.clamp;

  const up = clamp(s.clear.x, 0, 1);
  const lift = s.lift.x;
  const shownIdx = this.hold ? this.hold.over : this.selected;

  const lensBarX = s.x.x;
  const lensWBar = (s.w.x + MOTION.lift * lift) * this.flex.w.x;
  const lensHBar = (this.blobH + MOTION.lift * lift) * this.flex.h.x;
  const lensCx = d.left + lensBarX;
  const lensCy = d.top + d.height / 2;

  const flatCx = d.left + this._centre(shownIdx);
  const flatCy = d.top + d.height / 2;
  const flatW = this.slotW;
  const flatH = this.blobH;

  const posN = (lensBarX - this.dockW / 2) / (this.dockW / 2);
  const velN = clamp(s.x.v * 0.00045, -0.35, 0.35);
  const lightX = clamp(posN * 0.6 + velN, -1, 1);
  const speedN = clamp(Math.abs(s.x.v) / 1200, 0, 1);

  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(this.program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, this.uiTex);
  gl.uniform2f(this.u.screen, this.screen.w, this.screen.h);
  gl.uniform4f(this.u.canvas, cRect.left, cRect.top, cRect.width, cRect.height);
  gl.uniform4f(this.u.dock, d.left, d.top, d.width, d.height);
  gl.uniform4f(this.u.blob, lensCx - lensWBar / 2, lensCy - lensHBar / 2, lensWBar, lensHBar);
  gl.uniform4f(this.u.flat, flatCx - flatW / 2, flatCy - flatH / 2, flatW, flatH);
  gl.uniform1f(this.u.up, up);
  gl.uniform1f(this.u.lift, lift);
  gl.uniform1f(this.u.strength, 7.0 * (1 + 0.10 * lift) * (d.height / 58));
  gl.uniform1f(this.u.slotW, this.slotW);
  gl.uniform1f(this.u.dockPad, this.pad);
  gl.uniform1f(this.u.active, shownIdx);
  gl.uniform1f(this.u.lightX, lightX);
  gl.uniform1f(this.u.speed, speedN);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};

module.exports = {
  DockRenderer: DockRenderer,
  MOTION: MOTION,
  THEMES: THEMES,
};

};
modules["surface-engine"] = function (module, exports, require) {
/**
 * Cell UI · glass/surface-engine.js
 * 通用 WebGL 液态玻璃表面渲染器（供 c-liquid-glass 使用）。
 *
 * 设计原则（对照 liquid-glass-react 的材质注释：「光是被弯折的，不是画上去的」）：
 *  - 玻璃体保持干净：只有极轻提亮 + 可选淡染色 + 一圈很淡的内折射阴影，
 *    不做大面积的倒角渐变 / 乳白糊面——那会把玻璃变成硬邦邦的 2008  glossy 按钮；
 *  - 边缘折射：倒角带内按法线向中心弯折采样（s = t²，越贴边越强），R/G/B 强色散；
 *    按下时折射加深（按压透镜感），松手弹簧回落；
 *  - 一条游走的发丝高光边：受光弧白色、背面暗色（对应 conic 渐变 rim），由光源方向驱动；
 *  - 液体交互：光源方向跟随手指并平滑过渡；手指 / 透镜处有柔和径向辉光；
 *    凸透镜按下胀大、拖动时沿速度方向拉伸变形（水滴拖尾）、松手弹性回弹。
 *
 * 依赖：glass/core.js
 */
const core = require('core');
const { MATERIAL, GLSL: MATERIAL_GLSL } = require('material');

const FRAG = `
precision highp float;
varying vec2 v_uv;
${MATERIAL_GLSL}
uniform sampler2D u_bg;
uniform vec2 u_screen;
uniform vec4 u_canvas;
uniform vec4 u_rect;
uniform float u_radius;
uniform float u_blur;
uniform float u_refract;
uniform float u_tintAlpha;
uniform vec4 u_lens;
uniform float u_lensOn;
uniform float u_lensZoom;
uniform float u_lensRefract;
uniform vec2 u_light;
uniform vec3 u_glow;
uniform float u_press;
uniform vec3 u_lensStretch;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
vec2 gradBox(vec2 p, vec2 b, float r) {
  float e = 1.0;
  float dx = sdRoundBox(p + vec2(e, 0.0), b, r) - sdRoundBox(p - vec2(e, 0.0), b, r);
  float dy = sdRoundBox(p + vec2(0.0, e), b, r) - sdRoundBox(p - vec2(0.0, e), b, r);
  vec2 g = vec2(dx, dy);
  return g / max(length(g), 1e-5);
}
vec3 bgAt(vec2 pos) {
  return texture2D(u_bg, clamp(pos / u_screen, 0.0, 1.0)).rgb;
}
vec3 blurBg(vec2 pos, float rad) {
  if (rad < 0.05) return bgAt(pos);
  vec3 acc = bgAt(pos) * 0.16;
  acc += (bgAt(pos + vec2(rad, 0.0)) + bgAt(pos - vec2(rad, 0.0))
        + bgAt(pos + vec2(0.0, rad)) + bgAt(pos - vec2(0.0, rad))) * 0.10;
  float r2 = rad * 1.8;
  acc += (bgAt(pos + vec2(r2, 0.0)) + bgAt(pos - vec2(r2, 0.0))
        + bgAt(pos + vec2(0.0, r2)) + bgAt(pos - vec2(0.0, r2))) * 0.04;
  vec2 d = vec2(rad * 0.9);
  acc += (bgAt(pos + d) + bgAt(pos - d)
        + bgAt(pos + vec2(d.x, -d.y)) + bgAt(pos + vec2(-d.x, d.y))) * 0.07;
  return acc;
}
// 边缘折射采样（材质语言见 material.js）：倒角带内沿法线把采样点向中心推（s 为折射权重），R/G/B 色散
vec3 refractSample(vec2 pos, vec2 n, float s, float refractPx, float blurRad) {
  vec2 off = -n * s * refractPx;
  float disp = ${MATERIAL.chroma} * s * refractPx;
  vec3 R = blurBg(pos + off + n * disp, blurRad);
  vec3 G = blurBg(pos + off, blurRad);
  vec3 B = blurBg(pos + off - n * disp, blurRad);
  return glassGrade(vec3(R.r, G.g, B.b));
}

void main() {
  vec2 inner = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 frag = u_canvas.xy + inner * u_canvas.zw;
  vec2 L = normalize(u_light);

  // ---------- 玻璃面板 ----------
  vec2 sc = u_rect.xy + u_rect.zw * 0.5;
  vec2 shs = u_rect.zw * 0.5;
  float sr = min(u_radius, min(shs.x, shs.y));
  vec2 sp = frag - sc;
  float dS = sdRoundBox(sp, shs, sr);
  float aS = 1.0 - smoothstep(-0.6, 0.6, dS);
  float insetS = -dS;
  vec2 nS = gradBox(sp, shs, sr);

  // 边缘折射：倒角带宽 max 28px，权重 s = t²（越贴边弯折越强）；u_refract 已含按下加深
  float bezelS = max(1.0, min(min(shs.x, shs.y) * 0.62, 28.0));
  float tS = clamp(1.0 - insetS / bezelS, 0.0, 1.0);
  float sS = tS * tS;
  vec3 col = refractSample(frag, nS, sS, u_refract, u_blur);
  // 干净的玻璃体：极轻提亮 + 淡染色（统一材质 glassBody）
  col = glassBody(col, u_tintAlpha + 0.015 * u_press);
  // 极淡的内折射阴影（统一材质 glassInnerRing）
  col *= glassInnerRing(insetS, 1.0);

  // 指针 / 透镜辉光：柔和的光池（统一材质 glassGlow）
  if (u_glow.z > 0.001) {
    vec2 gp = frag - u_glow.xy;
    float gt = clamp(length(gp) / max(length(shs), 1.0), 0.0, 1.0);
    col += vec3(1.0) * glassGlow(gt) * ${MATERIAL.glow.alpha} * u_glow.z;
  }

  // 一条游走的发丝高光边（统一材质 glassHairline）：受光弧白色、背面暗色，随光源方向滑动
  col = glassHairline(col, insetS, ${MATERIAL.panel.rimWidth}, nS, L);

  // ---------- 液滴透镜（可拉伸变形） ----------
  vec2 lc = u_lens.xy + u_lens.zw * 0.5;
  vec2 lhs = u_lens.zw * 0.5;
  float lr = min(lhs.x, lhs.y);
  vec2 lp = frag - lc;

  // 形变坐标系：沿速度方向拉长 (1+s)、垂直方向压扁 (1-0.45s)，静止时退化为正圆
  vec2 sd = u_lensStretch.xy;
  vec2 lq = lp;
  if (u_lensStretch.z > 0.0001) {
    float along = dot(lp, sd);
    float across = dot(lp, vec2(-sd.y, sd.x));
    along /= (1.0 + u_lensStretch.z);
    across /= (1.0 - 0.45 * u_lensStretch.z);
    lq = sd * along + vec2(-sd.y, sd.x) * across;
  }
  float dL = sdRoundBox(lq, lhs, lr);
  float aL = (1.0 - smoothstep(-0.7, 0.7, dL)) * (u_lensOn > 0.002 && u_lens.z > 1.0 ? 1.0 : 0.0);
  vec3 lensCol = vec3(0.0);
  if (aL > 0.002) {
    float insetL = -dL;
    vec2 nL = gradBox(lq, lhs, lr);
    float bezelL = max(1.0, lr * ${MATERIAL.lens.bezel});
    float tL = clamp(1.0 - insetL / bezelL, 0.0, 1.0);
    float sL = tL * tL;
    // 放大：以透镜中心为基准采样更小的区域
    vec2 zoomed = lc + lp / u_lensZoom;
    lensCol = refractSample(zoomed, nL, sL, u_lensRefract, 0.5);
    // 统一材质：淡染色 + 内圈柔影 + 发丝高光边 + 顶部柔和液滴高光点
    lensCol = glassLensBody(lensCol);
    lensCol *= glassLensInnerRing(insetL, 1.0);
    lensCol = glassLensHairline(lensCol, insetL, ${MATERIAL.lens.rimWidth}, nL, L);
    vec2 qL = lp / max(lr, 1.0);
    lensCol += vec3(1.0) * glassLensSpec(qL, u_press);
  }

  // 透镜的柔和投影（液滴浮在玻璃上）：面板内部压暗 + 面板外部投影共用同一轮廓
  float lensHalo = 0.0;
  if (u_lensOn > 0.002 && u_lens.z > 1.0) {
    vec2 hq = lq - vec2(0.0, 3.0 + 4.0 * u_press);
    float dH = sdRoundBox(hq, lhs, lr) - 1.0;
    lensHalo = exp(-max(dH, 0.0) / (4.5 + 3.0 * u_press)) * (1.0 - smoothstep(2.0, 13.0 + 8.0 * u_press, dH));
  }
  col *= 1.0 - clamp(lensHalo, 0.0, 1.0) * (0.22 + 0.06 * u_press);

  // ---------- 合成（预乘 alpha） ----------
  vec3 premul = col * aS;
  float outA = aS;
  if (aL > 0.002) {
    premul = premul * (1.0 - aL) + lensCol * aL;
    outA = outA + aL * (1.0 - outA);
  }

  // 柔和投影：面板大而散（接近 CSS 0 12px 36px rgba(0,0,0,.10)），透镜按下抬得更高
  vec2 shP = frag - (sc + vec2(0.0, 7.0));
  float dSh = sdRoundBox(shP, shs, sr);
  float shadowA = 0.16 * exp(-max(dSh, 0.0) / 7.0) * (1.0 - smoothstep(3.0, 22.0, dSh));
  shadowA = max(shadowA, clamp(lensHalo, 0.0, 1.0) * (0.24 + 0.10 * u_press));
  float shadowOut = shadowA * (1.0 - outA);
  premul += vec3(0.10, 0.15, 0.24) * shadowOut;
  outA += shadowOut;
  gl_FragColor = vec4(premul, outA);
}
`;

const DEFAULT_LIGHT = MATERIAL.light;

function SurfaceRenderer(opts) {
  this.canvas = opts.canvas;
  this.rect = opts.rect; // 画布在屏幕中的位置（含外扩 padding）：{ left, top, width, height }
  this.pad = opts.pad === undefined ? 18 : opts.pad;
  this.win = {
    width: opts.windowWidth || 375,
    height: opts.windowHeight || 667,
    dpr: opts.pixelRatio || 2,
  };
  this.src = opts.src || '';
  this.radius = opts.radius === undefined ? 24 : opts.radius;
  this.blur = opts.blur === undefined ? 4 : opts.blur;
  this.refraction = opts.refraction === undefined ? 24 : opts.refraction;
  this.tintAlpha = opts.tintAlpha === undefined ? 0.04 : opts.tintAlpha;
  this.lensEnabled = !!opts.lens;
  this.lensSize = opts.lensSize || 96;
  this.lensZoom = opts.lensZoom || MATERIAL.lens.zoom;
  this.lensRefract = opts.lensRefract || 22;
  this.onReady = opts.onReady || function () {};
  this.onError = opts.onError || function () {};
  this.ready = false;
  this.destroyed = false;
  this.timeout = null;
  this.gl = null;

  // 玻璃面板 = 画布内缩 pad
  this.glassRect = {
    left: this.rect.left + this.pad,
    top: this.rect.top + this.pad,
    width: Math.max(1, this.rect.width - this.pad * 2),
    height: Math.max(1, this.rect.height - this.pad * 2),
  };
  const cx = this.glassRect.left + this.glassRect.width / 2;
  const cy = this.glassRect.top + this.glassRect.height / 2;
  this.lens = {
    x: core.makeSpring(cx),
    y: core.makeSpring(cy),
    tx: cx,
    ty: cy,
    on: this.lensEnabled ? 1 : 0,
  };
  // 按压弹簧（透镜胀大 + 折射加深 + 投影抬高）、液膜高光弹簧、光源方向
  this.pressed = false;
  this.press = core.makeSpring(0);
  this.glow = core.makeSpring(0);
  this.light = { x: DEFAULT_LIGHT[0], y: DEFAULT_LIGHT[1] };
  this.lightTx = DEFAULT_LIGHT[0];
  this.lightTy = DEFAULT_LIGHT[1];
  // 速度拉伸（水滴拖尾）：s 为拉伸量，dir 为方向
  this.stretch = 0;
  this.stretchX = 1;
  this.stretchY = 0;
  this._init();
}

SurfaceRenderer.prototype._init = function () {
  let gl = null;
  try {
    gl = this.canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  } catch (e) {
    gl = null;
  }
  if (!gl) {
    this.onError('WebGL 不可用');
    return;
  }
  this.gl = gl;
  const dpr = (this.win.dpr || 2) * 1.25;
  this.dpr = dpr;
  this.canvas.width = Math.round(this.rect.width * dpr);
  this.canvas.height = Math.round(this.rect.height * dpr);
  gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  try {
    const built = core.createProgram(gl, FRAG);
    this.program = built.program;
    const p = built.program;
    const loc = function (name) {
      return gl.getUniformLocation(p, name);
    };
    this.u = {
      bg: loc('u_bg'),
      screen: loc('u_screen'),
      canvas: loc('u_canvas'),
      rect: loc('u_rect'),
      radius: loc('u_radius'),
      blur: loc('u_blur'),
      refract: loc('u_refract'),
      tintAlpha: loc('u_tintAlpha'),
      lens: loc('u_lens'),
      lensOn: loc('u_lensOn'),
      lensZoom: loc('u_lensZoom'),
      lensRefract: loc('u_lensRefract'),
      light: loc('u_light'),
      glow: loc('u_glow'),
      press: loc('u_press'),
      lensStretch: loc('u_lensStretch'),
    };
  } catch (e) {
    this.onError(e && e.message ? e.message : String(e));
    return;
  }
  this._loadBackground(gl, this.canvas, this.src);
};

SurfaceRenderer.prototype._loadBackground = function (gl, canvas, src) {
  const self = this;
  if (!src) {
    this.onError('缺少背景图 src（WebGL 液态玻璃需要对背景图采样）');
    return;
  }
  core.loadTexture(
    gl,
    canvas,
    src,
    0,
    function (tex) {
      if (self.destroyed) return;
      self.bgTex = tex;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(self.u.bg, 0);
      self.ready = true;
      self._draw();
      self.onReady();
      if (self.lensEnabled) self._kick();
    },
    function (msg) {
      if (!self.destroyed) self.onError(msg);
    }
  );
};

SurfaceRenderer.prototype._clampTarget = function (x, y) {
  const g = this.glassRect;
  // 透镜圆心留出约 1/4 半径的边距：整枚液滴基本留在玻璃内
  const inset = Math.min(22, this.lensSize * 0.24);
  const minX = g.left + inset;
  const maxX = g.left + g.width - inset;
  const minY = g.top + inset;
  const maxY = g.top + g.height - inset;
  return {
    x: core.clamp(x, Math.min(minX, maxX), Math.max(minX, maxX)),
    y: core.clamp(y, Math.min(minY, maxY), Math.max(minY, maxY)),
  };
};

SurfaceRenderer.prototype._aimLight = function (p) {
  // 光源方向指向手指：靠近手指的那一侧玻璃边被照亮
  const g = this.glassRect;
  const dx = p.x - (g.left + g.width / 2);
  const dy = p.y - (g.top + g.height / 2);
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len > 8) {
    this.lightTx = dx / len;
    this.lightTy = dy / len;
  }
};

/** 直接放置透镜（不触发按压 / 不改变光源），用于初始化位置 */
SurfaceRenderer.prototype.placeLens = function (clientX, clientY) {
  if (!this.lensEnabled || !this.ready) return;
  const p = this._clampTarget(clientX, clientY);
  this.lens.x.x = p.x;
  this.lens.x.v = 0;
  this.lens.y.x = p.y;
  this.lens.y.v = 0;
  this.lens.tx = p.x;
  this.lens.ty = p.y;
  this._kick();
};

/** 手指按下：透镜立即跳到手指位置并弹性胀大，光源转向手指，折射加深 */
SurfaceRenderer.prototype.touchStart = function (clientX, clientY) {
  if (!this.lensEnabled || !this.ready) return;
  const p = this._clampTarget(clientX, clientY);
  this.lens.x.x = p.x;
  this.lens.x.v = 0;
  this.lens.y.x = p.y;
  this.lens.y.v = 0;
  this.lens.tx = p.x;
  this.lens.ty = p.y;
  this.pressed = true;
  this._aimLight(p);
  this._kick();
};

/** 手指拖动：透镜弹簧跟随，光源继续跟随手指 */
SurfaceRenderer.prototype.touchMove = function (clientX, clientY) {
  if (!this.lensEnabled || !this.ready) return;
  const p = this._clampTarget(clientX, clientY);
  this.lens.tx = p.x;
  this.lens.ty = p.y;
  this._aimLight(p);
  this._kick();
};

/** 手指抬起：透镜回弹到原尺寸，折射回落，光源回到左上默认方向 */
SurfaceRenderer.prototype.touchEnd = function () {
  if (!this.lensEnabled || !this.ready) return;
  this.pressed = false;
  this.lightTx = DEFAULT_LIGHT[0];
  this.lightTy = DEFAULT_LIGHT[1];
  this._kick();
};

SurfaceRenderer.prototype._kick = function () {
  if (this.timeout || this.destroyed) return;
  const self = this;
  this.timeout = setTimeout(function () {
    self.timeout = null;
    self._tick();
  }, 16);
};

SurfaceRenderer.prototype._tick = function () {
  if (!this.ready || this.destroyed) return;
  // 跟随略带回弹（液体惯性），按压胀大更弹
  const follow = { response: 0.26, damping: 0.74 };
  const pressSpec = { response: 0.36, damping: 0.58 };
  const glowSpec = { response: 0.26, damping: 0.88 };
  let moving = 0;
  moving |= core.stepSpring(this.lens.x, this.lens.tx, follow, 1 / 60, 1, 0.2);
  moving |= core.stepSpring(this.lens.y, this.lens.ty, follow, 1 / 60, 1, 0.2);
  moving |= core.stepSpring(this.press, this.pressed ? 1 : 0, pressSpec, 1 / 60, 1, 0.004);
  moving |= core.stepSpring(this.glow, this.lens.on ? 1 : 0, glowSpec, 1 / 60, 1, 0.004);
  // 速度拉伸：快速拖动时液滴沿运动方向拉长，停下后收回
  const vx = this.lens.x.v;
  const vy = this.lens.y.v;
  const speed = Math.sqrt(vx * vx + vy * vy);
  const target = Math.min(0.22, speed * 0.00032);
  if (speed > 6) {
    const nx = vx / speed;
    const ny = vy / speed;
    this.stretchX += (nx - this.stretchX) * 0.3;
    this.stretchY += (ny - this.stretchY) * 0.3;
    const ln = Math.sqrt(this.stretchX * this.stretchX + this.stretchY * this.stretchY) || 1;
    this.stretchX /= ln;
    this.stretchY /= ln;
  }
  this.stretch += (target - this.stretch) * 0.35;
  if (target > 0.002 || this.stretch > 0.004) moving = 1;
  else this.stretch = 0;
  const ldx = this.lightTx - this.light.x;
  const ldy = this.lightTy - this.light.y;
  if (Math.abs(ldx) > 0.004 || Math.abs(ldy) > 0.004) {
    this.light.x += ldx * 0.22;
    this.light.y += ldy * 0.22;
    moving = 1;
  } else {
    this.light.x = this.lightTx;
    this.light.y = this.lightTy;
  }
  this._draw();
  if (moving) this._kick();
};

SurfaceRenderer.prototype._draw = function () {
  if (!this.ready || !this.gl) return;
  const gl = this.gl;
  const g = this.glassRect;
  const c = this.rect;
  const press = core.clamp(this.press.x, 0, 1.25);
  const pressK = core.clamp(this.press.x, 0, 1);
  const lsize = this.lensSize * (this.lens.on ? 1 + 0.08 * press : 0);
  const lx = this.lens.x.x - lsize / 2;
  const ly = this.lens.y.x - lsize / 2;
  const glowK = this.lens.on ? core.clamp(this.glow.x, 0, 1) * (0.35 + 0.65 * core.clamp(press, 0, 1)) : 0;
  // 光源方向单位化
  const llen = Math.sqrt(this.light.x * this.light.x + this.light.y * this.light.y) || 1;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(this.program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
  gl.uniform2f(this.u.screen, this.win.width, this.win.height);
  gl.uniform4f(this.u.canvas, c.left, c.top, c.width, c.height);
  gl.uniform4f(this.u.rect, g.left, g.top, g.width, g.height);
  gl.uniform1f(this.u.radius, this.radius);
  gl.uniform1f(this.u.blur, this.blur);
  // 按压时折射加深（liquid-glass-react 的 press-time lensing）
  gl.uniform1f(this.u.refract, this.refraction * (1 + MATERIAL.press.panel * pressK));
  gl.uniform1f(this.u.tintAlpha, this.tintAlpha);
  gl.uniform4f(this.u.lens, lx, ly, lsize, lsize);
  gl.uniform1f(this.u.lensOn, this.lensEnabled && this.lens.on ? 1 : 0);
  gl.uniform1f(this.u.lensZoom, this.lensZoom);
  gl.uniform1f(this.u.lensRefract, this.lensRefract * (1 + MATERIAL.press.lens * pressK));
  gl.uniform2f(this.u.light, this.light.x / llen, this.light.y / llen);
  gl.uniform3f(this.u.glow, this.lens.x.x, this.lens.y.x, glowK);
  gl.uniform1f(this.u.press, pressK);
  gl.uniform3f(this.u.lensStretch, this.stretchX, this.stretchY, this.stretch);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};

SurfaceRenderer.prototype.destroy = function () {
  this.destroyed = true;
  if (this.timeout) {
    clearTimeout(this.timeout);
    this.timeout = null;
  }
};

module.exports = {
  SurfaceRenderer: SurfaceRenderer,
};

};
modules["slider-engine"] = function (module, exports, require) {
/**
 * Cell UI · glass/slider-engine.js
 * WebGL 液态玻璃滑块渲染器（供 c-slider 在传入 src 时使用）。
 *
 * 视觉参考 iOS 26 Liquid Glass Slider：
 *  - 轨道：6px 中性半透明胶囊（背景提灰 20%，无描边无高光）+ 实心强调色填充（iOS 蓝）
 *  - 旋钮：静止是 26px 纯白圆 + 柔和投影；按住 / 拖动时弹起为 32px 液体玻璃透镜（放大加深 + 边缘折射 / 色散 + 发丝高光边 + 径向光池 + 速度拉伸）
 *  - 触摸：按在滑块附近（±24px）抓起并相对拖动不跳变；点轨道任意位置滑块弹簧滑过去
 *
 * 依赖：glass/core.js、glass/material.js（与 Surface / Dock 共用同一套材质函数）
 */
const core = require('core');
const { MATERIAL, GLSL: MATERIAL_GLSL } = require('material');

const FRAG = `
precision highp float;
varying vec2 v_uv;
${MATERIAL_GLSL}
uniform sampler2D u_bg;
uniform vec2 u_screen;
uniform vec4 u_canvas;
uniform vec4 u_track;
uniform float u_fill;
uniform vec4 u_thumb;
uniform float u_active;
uniform float u_lift;
uniform vec3 u_accent;
uniform float u_dark;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
vec2 gradBox(vec2 p, vec2 b, float r) {
  float e = 1.0;
  float dx = sdRoundBox(p + vec2(e, 0.0), b, r) - sdRoundBox(p - vec2(e, 0.0), b, r);
  float dy = sdRoundBox(p + vec2(0.0, e), b, r) - sdRoundBox(p - vec2(0.0, e), b, r);
  vec2 g = vec2(dx, dy);
  return g / max(length(g), 1e-5);
}
vec3 bgAt(vec2 pos) {
  return texture2D(u_bg, clamp(pos / u_screen, 0.0, 1.0)).rgb;
}

// 轨道 + 填充：中性半透明胶囊（提灰 / 提白），填充实心强调色，安静无描边
vec3 railColor(vec2 pos) {
  vec3 bg = bgAt(pos);
  vec3 neutral = mix(vec3(0.47, 0.47, 0.50), vec3(1.0), step(0.5, u_dark));
  vec3 rail = mix(bg, neutral, mix(0.20, 0.24, u_dark));
  float fillX = u_track.x + u_track.z * clamp(u_fill, 0.0, 1.0);
  float aFill = 1.0 - smoothstep(fillX - 0.6, fillX + 0.6, pos.x);
  rail = mix(rail, u_accent, aFill);
  return rail;
}

// 场景采样：背景 + 轨道（透镜折射时轨道与填充也被一起弯折放大）
vec3 sceneAt(vec2 pos) {
  vec2 tc = u_track.xy + u_track.zw * 0.5;
  vec2 th = u_track.zw * 0.5;
  float dT = sdRoundBox(pos - tc, th, th.y);
  if (dT < 0.0) return railColor(pos);
  return bgAt(pos);
}

void main() {
  vec2 inner = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 frag = u_canvas.xy + inner * u_canvas.zw;

  // ---------- 轨道 ----------
  vec2 tc = u_track.xy + u_track.zw * 0.5;
  vec2 th = u_track.zw * 0.5;
  float dT = sdRoundBox(frag - tc, th, th.y);
  float aT = 1.0 - smoothstep(-0.6, 0.6, dT);
  vec3 tCol = railColor(frag);

  // ---------- 旋钮（静止：纯白圆；按住：透明玻璃透镜） ----------
  vec2 bc = u_thumb.xy + u_thumb.zw * 0.5;
  vec2 bh = u_thumb.zw * 0.5;
  float br = min(bh.x, bh.y);
  vec2 bp = frag - bc;
  float dB = sdRoundBox(bp, bh, br);
  float aB = 1.0 - smoothstep(-0.7, 0.7, dB);

  float dSB = sdRoundBox(frag - (bc + vec2(0.0, 2.6 + 3.2 * u_active)), bh + 0.4, br + 0.4);
  float shB = (0.20 + 0.08 * u_active) * exp(-max(dSB, 0.0) / (3.0 + 2.2 * u_active)) * (1.0 - smoothstep(0.0, 10.0 + 8.0 * u_active, dSB));

  vec3 col = vec3(0.0);
  if (aB > 0.002) {
    float inset = -dB;
    vec2 n = gradBox(bp, bh, br);
    // 静止：纯白圆（暗色场景略微偏冷）
    vec3 restCol = mix(vec3(1.0), vec3(0.985, 0.992, 1.0), u_dark);
    float lensOn = clamp(u_lift, 0.0, 1.0);
    vec3 lensCol = restCol;
    if (lensOn > 0.002) {
      // 按住：液滴透镜 —— 放大 + 边缘折射 + 色散（统一材质见 glass/material.js）
      float bezel = max(1.0, br * ${MATERIAL.lens.bezel});
      float t = clamp(1.0 - inset / bezel, 0.0, 1.0);
      float s = t * t;
      // 放大加深 + 按压折射
      float zoom = 1.0 + 0.14 * lensOn;
      vec2 zoomed = bc + bp / zoom;
      vec2 off = -n * s * (5.2 * lensOn);
      float disp = ${MATERIAL.chroma} * s * 5.2 * lensOn;
      // 2×2 柔焦采样（半径 2px），让透镜里的轨道边界与湖面柔和过渡
      vec3 R = (sceneAt(zoomed + off + n * disp + vec2(2.0, 2.0)) + sceneAt(zoomed + off + n * disp - vec2(2.0, 2.0))) * 0.5;
      vec3 G = (sceneAt(zoomed + off + vec2(2.0, -2.0)) + sceneAt(zoomed + off - vec2(2.0, -2.0))) * 0.5;
      vec3 B = (sceneAt(zoomed + off - n * disp + vec2(-2.0, 2.0)) + sceneAt(zoomed + off - n * disp - vec2(-2.0, 2.0))) * 0.5;
      // 统一材质：色彩分级 → 玻璃体 → 内圈柔影 → 发丝高光边 → 液滴高光点
      vec3 glass = glassGrade(vec3(R.r, G.g, B.b));
      glass = glassLensBody(glass);
      glass *= mix(1.0, glassLensInnerRing(inset, 1.0), lensOn);
      vec2 q = bp / br;
      glass += vec3(1.0) * glassLensSpec(q, lensOn) * lensOn;
      // 光源：与 Dock 一致，随滑块位置在左上与右上之间轻微偏移
      float posN = clamp(u_fill, 0.0, 1.0) * 2.0 - 1.0;
      vec2 L = normalize(vec2(${MATERIAL.light[0]} + posN * 0.30, ${MATERIAL.light[1]}));
      glass = glassLensHairline(glass, inset, ${MATERIAL.lens.rimWidth}, n, L);
      lensCol = mix(restCol, glass, smoothstep(0.0, 1.0, lensOn));
    }
    col = lensCol;
  }

  // ---------- 合成（预乘 alpha）：投影 → 轨道 → 旋钮 ----------
  float shadowA = shB;
  vec3 premul = vec3(0.05, 0.08, 0.14) * shadowA;
  float outA = shadowA;

  premul = premul * (1.0 - aT) + tCol * aT;
  outA = outA + aT * (1.0 - outA);

  if (aB > 0.002) {
    premul = premul * (1.0 - aB) + col * aB;
    outA = outA + aB * (1.0 - outA);
  }

  // 液滴周围的柔光池（按住时亮起，像光落在水面上）
  float lensOnG = clamp(u_lift, 0.0, 1.0);
  if (lensOnG > 0.002) {
    float gR = max(bh.x, bh.y) * 1.9 + 8.0;
    float gt = clamp(length(frag - bc) / gR, 0.0, 1.0);
    float gl = glassGlow(gt) * ${MATERIAL.glow.alpha} * lensOnG;
    premul += vec3(1.0) * gl;
    outA = outA + gl * (1.0 - outA);
  }

  gl_FragColor = vec4(premul, outA);
}
`;

const PAD_X = 13;
const TRACK_H = 6;
const THUMB_REST = 26;
const THUMB_ACTIVE = 32;

function hexToRgb(hex) {
  if (!hex) return null;
  const m = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(String(hex).trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}

function SliderRenderer(opts) {
  this.canvas = opts.canvas;
  this.rect = opts.rect;
  this.win = {
    width: opts.windowWidth || 375,
    height: opts.windowHeight || 667,
    dpr: opts.pixelRatio || 2,
  };
  this.src = opts.src || '';
  this.min = Number(opts.min) || 0;
  this.max = opts.max === undefined ? 100 : Number(opts.max);
  this.step = Number(opts.step) > 0 ? Number(opts.step) : 1;
  this.value = opts.value === undefined ? this.min : Number(opts.value);
  this.theme = opts.theme === 'dark' ? 'dark' : 'light';
  this.accentHex = opts.accent || '';
  this.onInput = opts.onInput || function () {};
  this.onChange = opts.onChange || function () {};
  this.onReady = opts.onReady || function () {};
  this.onError = opts.onError || function () {};
  this.ready = false;
  this.destroyed = false;
  this.timer = null;
  this.dragging = false;
  this.grabOffset = 0;
  this.gl = null;

  this.trackX0 = this.rect.left + PAD_X;
  this.trackX1 = this.rect.left + this.rect.width - PAD_X;
  this.cy = this.rect.top + this.rect.height / 2;
  this.accentRgb = this._resolveAccent();

  const x0 = this._xOf(this._normalize(this.value));
  this.thumb = { x: core.makeSpring(x0), goal: x0 };
  this.active = core.makeSpring(0);
  this.stretch = 0;
  this._init();
}

SliderRenderer.prototype._resolveAccent = function () {
  const custom = hexToRgb(this.accentHex);
  if (custom) return custom;
  return this.theme === 'dark' ? [0.039, 0.518, 1.0] : [0.0, 0.478, 1.0];
};

SliderRenderer.prototype._ratioOf = function (v) {
  const span = this.max - this.min;
  if (!(span > 0)) return 0;
  return core.clamp((v - this.min) / span, 0, 1);
};

SliderRenderer.prototype._xOf = function (v) {
  return this.trackX0 + this._ratioOf(v) * (this.trackX1 - this.trackX0);
};

SliderRenderer.prototype._normalize = function (raw) {
  let val = Number(raw);
  if (isNaN(val)) val = this.min;
  val = core.clamp(val, this.min, Math.max(this.min, this.max));
  if (this.step > 0) {
    val = this.min + Math.round((val - this.min) / this.step) * this.step;
    val = core.clamp(parseFloat(val.toFixed(6)), this.min, Math.max(this.min, this.max));
  }
  return val;
};

SliderRenderer.prototype._valueFromX = function (x) {
  const w = this.trackX1 - this.trackX0;
  const ratio = w > 0 ? core.clamp((x - this.trackX0) / w, 0, 1) : 0;
  return this._normalize(this.min + ratio * (this.max - this.min));
};

SliderRenderer.prototype._init = function () {
  let gl = null;
  try {
    gl = this.canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  } catch (e) {
    gl = null;
  }
  if (!gl) {
    this.onError('WebGL 不可用');
    return;
  }
  this.gl = gl;
  const dpr = (this.win.dpr || 2) * 1.5;
  this.canvas.width = Math.round(this.rect.width * dpr);
  this.canvas.height = Math.round(this.rect.height * dpr);
  gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  try {
    const built = core.createProgram(gl, FRAG);
    this.program = built.program;
    const p = built.program;
    const loc = function (name) {
      return gl.getUniformLocation(p, name);
    };
    this.u = {
      bg: loc('u_bg'),
      screen: loc('u_screen'),
      canvas: loc('u_canvas'),
      track: loc('u_track'),
      fill: loc('u_fill'),
      thumb: loc('u_thumb'),
      active: loc('u_active'),
      lift: loc('u_lift'),
      accent: loc('u_accent'),
      dark: loc('u_dark'),
    };
  } catch (e) {
    this.onError(e && e.message ? e.message : String(e));
    return;
  }
  this._loadBackground();
};

SliderRenderer.prototype._loadBackground = function () {
  const self = this;
  const gl = this.gl;
  if (!this.src) {
    this.onError('缺少背景图 src');
    return;
  }
  core.loadTexture(
    gl,
    this.canvas,
    this.src,
    0,
    function (tex) {
      if (self.destroyed) return;
      self.bgTex = tex;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(self.u.bg, 0);
      self.ready = true;
      self._draw();
      self.onReady();
      self._kick();
    },
    function (msg) {
      if (!self.destroyed) self.onError(msg);
    }
  );
};

SliderRenderer.prototype.setValue = function (v, animate) {
  const val = this._normalize(v);
  if (val !== this.value) this.value = val;
  this.thumb.goal = this._xOf(val);
  if (!animate || !this.ready) {
    this.thumb.x.x = this.thumb.goal;
    this.thumb.x.v = 0;
    if (this.ready) this._draw();
  } else {
    this._kick();
  }
};

SliderRenderer.prototype.setRange = function (min, max, step, value) {
  this.min = Number(min) || 0;
  this.max = max === undefined ? 100 : Number(max);
  this.step = Number(step) > 0 ? Number(step) : 1;
  this.setValue(value === undefined ? this.value : value, false);
};

SliderRenderer.prototype.setAccent = function (hex) {
  this.accentHex = hex || '';
  this.accentRgb = this._resolveAccent();
  if (this.ready) this._draw();
};

SliderRenderer.prototype.setTheme = function (theme) {
  this.theme = theme === 'dark' ? 'dark' : 'light';
  this.accentRgb = this._resolveAccent();
  if (this.ready) this._draw();
};

/* ---------------- 触摸（入参 point 为相对画布的坐标） ---------------- */
SliderRenderer.prototype.touchStart = function (point) {
  if (!this.ready || !point) return;
  const screenX = this.rect.left + point.x;
  const curX = this.thumb.x.x;
  // 按在滑块附近：抓起并相对拖动（不跳变）；点在轨道其他位置：滑块滑过去
  if (Math.abs(screenX - curX) <= 24) {
    this.grabOffset = curX - screenX;
  } else {
    this.grabOffset = 0;
  }
  this.dragging = true;
  this._dragTo(screenX);
  this._kick();
};

SliderRenderer.prototype.touchMove = function (point) {
  if (!this.dragging || !point) return;
  this._dragTo(this.rect.left + point.x);
  this._kick();
};

SliderRenderer.prototype.touchEnd = function () {
  if (!this.dragging) return;
  this.dragging = false;
  this._kick();
  this.onChange(this.value);
};

SliderRenderer.prototype._dragTo = function (screenX) {
  const x = core.clamp(screenX + this.grabOffset, this.trackX0, this.trackX1);
  const val = this._valueFromX(x);
  if (val !== this.value) {
    this.value = val;
    this.thumb.goal = this._xOf(val);
    this.onInput(val);
  }
};

/* ---------------- 动画循环 ---------------- */
SliderRenderer.prototype._kick = function () {
  if (this.timer || this.destroyed) return;
  const self = this;
  this.timer = setTimeout(function () {
    self.timer = null;
    self._tick();
  }, 16);
};

SliderRenderer.prototype._tick = function () {
  if (!this.ready || this.destroyed) return;
  const follow = { response: 0.24, damping: 0.86 };
  const rise = { response: 0.32, damping: 0.68 };
  const m1 = core.stepSpring(this.thumb.x, this.thumb.goal, follow, 1 / 60, 1, 0.08);
  const m2 = core.stepSpring(this.active, this.dragging ? 1 : 0, rise, 1 / 60, 1, 0.002);
  // 拖动速度拉伸：液滴沿水平方向被拉长、垂直方向压扁
  const target = this.dragging ? Math.min(0.24, Math.abs(this.thumb.x.v) * 0.00034) : 0;
  this.stretch += (target - this.stretch) * 0.35;
  const m3 = target > 0.002 || this.stretch > 0.004;
  if (!m3) this.stretch = 0;
  this._draw();
  if (m1 || m2 || m3) this._kick();
};

SliderRenderer.prototype._draw = function () {
  if (!this.ready || !this.gl) return;
  const gl = this.gl;
  const c = this.rect;
  const active = core.clamp(this.active.x, 0, 1);
  const size = THUMB_REST + (THUMB_ACTIVE - THUMB_REST) * active;
  const st = this.stretch * active;
  const w = size * (1 + st);
  const h = size * (1 - 0.5 * st);
  const cx = this.thumb.x.x;
  const ratio = this._ratioOf(this.value);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(this.program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
  gl.uniform2f(this.u.screen, this.win.width, this.win.height);
  gl.uniform4f(this.u.canvas, c.left, c.top, c.width, c.height);
  gl.uniform4f(this.u.track, this.trackX0, this.cy - TRACK_H / 2, this.trackX1 - this.trackX0, TRACK_H);
  gl.uniform1f(this.u.fill, ratio);
  gl.uniform4f(this.u.thumb, cx - w / 2, this.cy - h / 2, w, h);
  gl.uniform1f(this.u.active, active);
  gl.uniform1f(this.u.lift, active);
  gl.uniform3fv(this.u.accent, this.accentRgb);
  gl.uniform1f(this.u.dark, this.theme === 'dark' ? 1 : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
};

SliderRenderer.prototype.destroy = function () {
  this.destroyed = true;
  if (this.timer) {
    clearTimeout(this.timer);
    this.timer = null;
  }
};

module.exports = {
  SliderRenderer: SliderRenderer,
};

};
  window.__glass = {
    core: require('core'),
    DockRenderer: require('dock-engine').DockRenderer,
    SurfaceRenderer: require('surface-engine').SurfaceRenderer,
    SliderRenderer: require('slider-engine').SliderRenderer
  };
})();
