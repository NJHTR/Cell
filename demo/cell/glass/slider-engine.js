/**
 * Cell UI · glass/slider-engine.js
 * WebGL 液态玻璃滑块渲染器（供 c-slider 在传入 src 时使用）。
 *
 * 视觉参考 iOS 26 Liquid Glass Slider：
 *  - 轨道：6px 中性半透明胶囊（背景提灰 20%，无描边无高光）+ 实心强调色填充（iOS 蓝）
 *  - 旋钮：静止是 26px 纯白圆 + 柔和投影；按住 / 拖动时弹起为 32px 液体玻璃透镜（放大加深 + 边缘折射 / 色散 + 发丝高光边 + 径向光池 + 速度拉伸）
 *  - 触摸：按在滑块附近（±24px）抓起并相对拖动不跳变；点轨道任意位置滑块弹簧滑过去
 *
 * 依赖：glass/core.js
 */
const core = require('./core');

const FRAG = `
precision highp float;
varying vec2 v_uv;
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
      // 按住：透明玻璃透镜 —— 放大 + 边缘折射 + 轻微 RGB 色散，看到下方的轨道与湖面
      float bezel = max(1.0, br * 0.58);
      float t = clamp(1.0 - inset / bezel, 0.0, 1.0);
      float s = t * t;
      // 按压加深折射（press-time lensing）+ 放大加深
      float zoom = 1.0 + 0.12 * lensOn;
      vec2 zoomed = bc + bp / zoom;
      vec2 off = -n * s * (5.2 * lensOn);
      float disp = 0.11 * s * 5.2 * lensOn;
      // 2×2 柔焦采样（半径 2px），让透镜里的轨道边界与湖面柔和过渡
      vec3 R = (sceneAt(zoomed + off + n * disp + vec2(2.0, 2.0)) + sceneAt(zoomed + off + n * disp - vec2(2.0, 2.0))) * 0.5;
      vec3 G = (sceneAt(zoomed + off + vec2(2.0, -2.0)) + sceneAt(zoomed + off - vec2(2.0, -2.0))) * 0.5;
      vec3 B = (sceneAt(zoomed + off - n * disp + vec2(-2.0, 2.0)) + sceneAt(zoomed + off - n * disp - vec2(-2.0, 2.0))) * 0.5;
      vec3 glass = vec3(R.r, G.g, B.b);
      // 干净的玻璃体：轻微冷白 + 内圈柔影 + 柔和液滴高光点（不画大面积反光）
      glass = mix(glass, vec3(0.92, 0.96, 1.0), 0.10 * lensOn);
      glass *= 1.0 - 0.12 * exp(-inset / 3.0) * lensOn;
      vec2 q = bp / br;
      float specDot = exp(-pow(length(q - vec2(-0.30, -0.40)) / 0.34, 2.0));
      glass += vec3(1.0) * specDot * (0.05 + 0.07 * lensOn) * lensOn;
      // 发丝高光边：受光弧白、背面暗（同面板 / Dock 的语言）
      float rim = 1.0 - smoothstep(0.0, 2.0, inset);
      float lit = clamp(dot(n, normalize(vec2(-0.35, -0.94))) * 0.5 + 0.5, 0.0, 1.0);
      float litK = smoothstep(0.14, 0.88, lit);
      glass = mix(glass, mix(vec3(0.0), vec3(1.0), litK), rim * mix(0.28, 0.62, litK));
      // 底部柔和内阴影（很轻）
      float bot = smoothstep(0.15, 0.95, n.y) * exp(-max(inset, 0.0) / 5.5);
      glass = mix(glass, glass * vec3(0.70, 0.79, 0.92), clamp(bot, 0.0, 1.0) * 0.28);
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
    float gl = pow(1.0 - gt, 2.3) * 0.12 * lensOnG;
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
