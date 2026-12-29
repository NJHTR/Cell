/**
 * Cell UI · glass/dock-engine.js
 * WebGL 液态玻璃 Dock 渲染器（移植自 experiments/webgl-glass v10，通用化为任意 N 项）。
 *
 * 能力：
 *  - 4K 背景纹理采样 + 12 次多点模糊 + 乳白磨砂底座
 *  - 选中项上方的液态玻璃凸透镜（真实折射 / 边缘高光 / 内阴影 / 投影）
 *  - 按压：选中项「升起」为液态玻璃透镜（+16px 放大、折射增强）
 *  - 拖动：透镜跟手（弹簧跟随），速度越快越被拉长压扁；松手吸附到最近项并落回扁平胶囊
 *  - 图标与文字绘制到离屏 2D 画布作为 UI 纹理，被透镜一起放大折射
 *
 * 依赖：glass/core.js、glass/icons.js
 */
const core = require('./core');
const icons = require('./icons');

const FRAG = `
precision highp float;
varying vec2 v_uv;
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

  vec3 bgBlur = blurBg(pos, blurRad);
  float lum = dot(bgBlur, vec3(0.299, 0.587, 0.114));
  vec3 frost = mix(vec3(lum), bgBlur, 1.15);
  vec3 col = mix(frost, u_frostTint, milk);
  col += vec3(0.018, 0.022, 0.028) * (1.0 - smoothstep(0.0, 0.60, ny));
  col += vec3(0.022, 0.026, 0.032) * gauss(nx - u_lightX * 0.30, 0.62) * (1.0 - smoothstep(0.0, 0.5, ny));
  col = mix(col, col * vec3(0.87, 0.91, 0.97), smoothstep(0.50, 1.0, ny) * 0.9);

  float ridge = gauss(insetD - 0.95 * k, 0.42 * k);
  float soften = exp(-max(insetD, 0.0) / (1.35 * k));
  float topDir = smoothstep(0.18, 0.96, -nD.y);
  float centerW = gauss(nx - u_lightX * 0.55, 0.72);
  float topW = topDir * (0.30 + 0.70 * centerW);
  float sideW = pow(abs(nD.x), 1.8) * smoothstep(0.55, 0.0, ny);
  float topSpec = ridge * topW * 0.55 + soften * topW * 0.055;
  float sideSpec = ridge * sideW * 0.022;
  col += vec3(0.88, 0.90, 0.93) * (topSpec + sideSpec);
  float botDir = smoothstep(0.15, 0.95, nD.y);
  float botRim = botDir * (ridge * 0.35 + soften * 0.10);
  col = mix(col, col * vec3(0.80, 0.85, 0.94), clamp(botRim, 0.0, 1.0) * 0.40);
  col *= 1.0 - 0.025 * gauss(insetD - 2.6 * k, 0.65 * k) * smoothstep(0.0, 0.5, ny);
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
    float fcx = clamp(fp.x / fH.x, -1.0, 1.0);
    vec3 flatCol = mix(col, u_flatTint, u_flatMix * (1.05 - 0.18 * fny));
    col = mix(col, flatCol, aF);
    float fRidge = gauss(fin - 0.85 * k, 0.42 * k);
    float fSoft = exp(-max(fin, 0.0) / (1.4 * k));
    float fTop = smoothstep(0.18, 0.96, -nF.y) * (0.30 + 0.70 * gauss(fcx, 0.75));
    col += vec3(0.92, 0.94, 0.96) * (fRidge * fTop * 0.17 + fSoft * fTop * 0.025) * aF;
    float fBot = smoothstep(0.15, 0.95, nF.y) * (fRidge * 0.14 + fSoft * 0.06) * aF;
    col = mix(col, col * vec3(0.85, 0.90, 0.97), clamp(fBot, 0.0, 1.0) * 0.30);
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

  vec3 bgCol = blurBg(pos, 0.35 * k);
  float bl = dot(bgCol, vec3(0.299, 0.587, 0.114));
  bgCol = mix(vec3(bl), bgCol, 1.10);
  bgCol = mix(bgCol, vec3(0.90, 0.96, 1.0), 0.02);

  vec3 inCol = dockGlassAt(pos, k, 1.6 * k, u_milk * 0.67);
  float il = dot(inCol, vec3(0.299, 0.587, 0.114));
  inCol = mix(vec3(il), inCol, 1.08);
  inCol = mix(inCol, vec3(0.90, 0.96, 1.0), 0.025);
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
      float bezel = 20.0 * k;
      vec2 n = gradBox(bp, bH, bH.y);
      float t = clamp(1.0 - inset / bezel, 0.0, 1.0);
      float s = t * t * (3.0 - 2.0 * t);
      float zoom = 1.0 + 0.22 * u_lift;
      vec2 zoomed = bC + bp / zoom;
      vec2 off = n * s * u_strength;
      vec2 src = zoomed + off;
      float flatAlpha = clamp(1.0 - u_up, 0.0, 1.0);
      vec3 liquid = lensSceneAt(src, k, flatAlpha);

      float bny = clamp(bp.y / bH.y * 0.5 + 0.5, 0.0, 1.0);
      float topB = smoothstep(0.15, 0.96, -n.y);
      float edgeShade = gauss(inset - 1.9 * k, 0.8 * k) * (0.25 + 0.75 * smoothstep(-0.4, 0.8, n.y)) * (1.0 - 0.85 * topB);
      liquid = mix(liquid, liquid * vec3(0.74, 0.80, 0.90), clamp(edgeShade, 0.0, 1.0) * 0.30);

      float rimRidge = gauss(inset - 0.95 * k, 0.45 * k);
      float rimSoft = 1.0 - smoothstep(0.0, 1.35 * k, inset);
      float topBias = 0.30 + 0.70 * clamp(dot(n, normalize(vec2(-0.32 + u_lightX * 0.35, -1.0))), 0.0, 1.0);
      float specTop = topB * topBias;
      liquid += vec3(0.96, 0.98, 1.0) * (rimRidge * specTop * 0.88 + rimSoft * specTop * 0.07);
      liquid += vec3(0.80, 0.90, 1.0) * (rimRidge * 0.03 + rimSoft * 0.008) * (0.35 + 0.65 * abs(n.x)) * (1.0 - smoothstep(0.35, 0.85, bny));
      float botB = smoothstep(0.20, 0.95, n.y);
      liquid = mix(liquid, liquid * vec3(0.74, 0.81, 0.92), clamp(rimRidge * 0.42 + rimSoft * 0.12, 0.0, 1.0) * botB * 0.75);
      float botGlint = gauss(inset - 1.4 * k, 0.6 * k) * smoothstep(0.45, 0.95, n.y) * gauss(bp.x / bH.x + u_lightX * 0.25, 0.5);
      liquid += vec3(0.92, 0.97, 1.0) * botGlint * 0.06;
      liquid += vec3(0.025, 0.032, 0.040) * (1.0 - smoothstep(0.0, 0.35, bny)) * (0.4 + 0.6 * u_lift);
      lensCol = liquid;
    }
  }

  float glassMask = max(aDock, lensMask);
  vec3 premul = vec3(0.0);
  float outA = 0.0;
  if (glassMask > 0.002) {
    float flatAlpha = clamp(1.0 - u_up, 0.0, 1.0);
    vec3 colPremul = vec3(0.0);
    float baseA = 0.0;
    if (aDock > 0.002) {
      colPremul = baseSceneAt(frag, k, flatAlpha) * aDock;
      baseA = aDock;
    }
    if (lensA > 0.002) {
      colPremul = colPremul * (1.0 - lensA) + lensCol * lensA;
      baseA = baseA + lensA * (1.0 - baseA);
    }
    premul = colPremul;
    outA = baseA;
  }

  float shadowOut = shadowA * (1.0 - outA);
  premul += vec3(0.20, 0.28, 0.40) * shadowOut;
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
    frostTint: [0.965, 0.982, 1.0],
    milk: 0.18,
    flatTint: [0.995, 0.998, 1.0],
    flatMix: 0.30,
  },
  dark: {
    uiIdle: [0.62, 0.72, 0.86],
    uiActive: [0.66, 0.82, 1.0],
    frostTint: [0.07, 0.14, 0.26],
    milk: 0.12,
    flatTint: [0.55, 0.68, 0.86],
    flatMix: 0.22,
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
  gl.uniform1f(this.u.strength, 4.8 * (1 + 0.10 * lift) * (d.height / 58));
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
