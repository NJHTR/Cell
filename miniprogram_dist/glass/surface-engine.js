/**
 * Cell UI · glass/surface-engine.js
 * 通用 WebGL 液态玻璃表面渲染器（供 c-liquid-glass 使用）。
 *
 * 能力：
 *  - 任意圆角矩形玻璃面板：背景多点模糊 + 边缘折射（色散：R/G/B 不同位移）+ 乳白染色 + 高光边 + 投影
 *  - 可选交互透镜：手指拖动玻璃凸透镜，放大 / 折射下方背景，带弹簧跟随
 *  - 背景纹理来自页面全屏背景图（与 <image mode="scaleToFill"> 保持一致）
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
uniform vec4 u_rect;
uniform float u_radius;
uniform float u_blur;
uniform float u_refract;
uniform float u_tintAlpha;
uniform vec4 u_lens;
uniform float u_lensOn;
uniform float u_lensZoom;
uniform float u_lensRefract;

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

// 边缘折射采样：越靠近边缘，采样越向中心推；R/G/B 轻微错位产生色散
vec3 refractSample(vec2 pos, vec2 n, float s, float refractPx, float blurRad) {
  vec2 off = -n * s * refractPx;
  float disp = 0.045 * s * refractPx;
  vec3 R = blurBg(pos + off + n * disp, blurRad);
  vec3 G = blurBg(pos + off, blurRad);
  vec3 B = blurBg(pos + off - n * disp, blurRad);
  vec3 c = vec3(R.r, G.g, B.b);
  // 饱和 + 轻对比：玻璃后的场景色彩更通透，避免糊成一片灰白
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(lum), c, 1.24);
  c = (c - 0.5) * 1.05 + 0.5;
  return max(c, vec3(0.0));
}

void main() {
  vec2 inner = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 frag = u_canvas.xy + inner * u_canvas.zw;

  // ---------- 玻璃面板 ----------
  vec2 sc = u_rect.xy + u_rect.zw * 0.5;
  vec2 shs = u_rect.zw * 0.5;
  float sr = min(u_radius, min(shs.x, shs.y));
  vec2 sp = frag - sc;
  float dS = sdRoundBox(sp, shs, sr);
  float aS = 1.0 - smoothstep(-0.6, 0.6, dS);
  float insetS = -dS;
  vec2 nS = gradBox(sp, shs, sr);
  // 折射边带收紧到 24px 以内：边缘几像素内就能看到明显的弯折与色散，中心保持清晰
  float bezelS = max(1.0, min(min(shs.x, shs.y) * 0.6, 24.0));
  float tS = clamp(1.0 - insetS / bezelS, 0.0, 1.0);
  float sS = tS * tS * (3.0 - 2.0 * tS);
  vec3 col = refractSample(frag, nS, sS, u_refract, u_blur);
  // 干净的玻璃体：只留极轻的光学提亮 + 可选染色，不做乳白糊面
  col = mix(col, vec3(1.0), 0.02);
  col = mix(col, vec3(0.965, 0.982, 1.0), u_tintAlpha);
  // 发丝高光边（方向性）：左上亮、右下压暗，像 Apple 液态玻璃的一条细亮线
  float rimS = 1.0 - smoothstep(0.0, 1.5, insetS);
  float lightS = clamp(dot(nS, normalize(vec2(-0.38, -0.92))), 0.0, 1.0);
  float lightK = pow(lightS, 1.4);
  col += rimS * (0.04 + 0.72 * lightK) * vec3(1.0);
  col *= 1.0 - rimS * (1.0 - lightK) * 0.28;
  // 底部内阴影（很轻，只托出体积）
  float botS = smoothstep(0.10, 0.95, nS.y) * exp(-max(insetS, 0.0) / (6.0 + 0.2 * min(shs.x, shs.y)));
  col = mix(col, col * vec3(0.80, 0.86, 0.96), clamp(botS, 0.0, 1.0) * 0.38);

  // ---------- 交互透镜 ----------
  float aL = 0.0;
  vec3 lensCol = vec3(0.0);
  if (u_lensOn > 0.002 && u_lens.z > 1.0) {
    vec2 lc = u_lens.xy + u_lens.zw * 0.5;
    vec2 lhs = u_lens.zw * 0.5;
    float lr = min(lhs.x, lhs.y);
    vec2 lp = frag - lc;
    float dL = sdRoundBox(lp, lhs, lr);
    aL = (1.0 - smoothstep(-0.7, 0.7, dL)) * u_lensOn;
    if (aL > 0.002) {
      float insetL = -dL;
      vec2 nL = gradBox(lp, lhs, lr);
      float bezelL = max(1.0, min(lhs.x, lhs.y) * 0.58);
      float tL = clamp(1.0 - insetL / bezelL, 0.0, 1.0);
      float sL = tL * tL * (3.0 - 2.0 * tL);
      // 放大：以透镜中心为基准采样更小的区域
      vec2 zoomed = lc + lp / u_lensZoom;
      lensCol = refractSample(zoomed, nL, sL, u_lensRefract, 0.5);
      lensCol = mix(lensCol, vec3(0.94, 0.97, 1.0), 0.03);
      // 透镜边缘：外圈发丝高光 + 内圈柔光 + 底部内阴影，暗背景上也清晰可辨
      float rimL = 1.0 - smoothstep(0.0, 2.0, insetL);
      float innerL = exp(-max(insetL - 2.0, 0.0) / 3.5) * smoothstep(1.0, 3.0, insetL);
      float lightL = clamp(dot(nL, normalize(vec2(-0.38, -0.92))), 0.0, 1.0);
      float lightKL = pow(lightL, 1.4);
      lensCol += rimL * (0.10 + 0.82 * lightKL) * vec3(1.0);
      lensCol += innerL * (0.03 + 0.10 * lightKL) * vec3(1.0);
      lensCol *= 1.0 - rimL * (1.0 - lightKL) * 0.30;
      float botL = smoothstep(0.15, 0.95, nL.y) * (rimL * 0.42 + exp(-max(insetL, 0.0) / (5.0 + 0.12 * lr)) * 0.16);
      lensCol = mix(lensCol, lensCol * vec3(0.68, 0.78, 0.92), clamp(botL, 0.0, 1.0) * 0.62);
    }
  }

  // ---------- 合成（预乘 alpha） ----------
  vec3 premul = col * aS;
  float outA = aS;
  if (aL > 0.002) {
    premul = premul * (1.0 - aL) + lensCol * aL;
    outA = outA + aL * (1.0 - outA);
  }

  // 投影：面板 + 透镜
  vec2 shP = frag - (sc + vec2(0.0, 6.0));
  float dSh = sdRoundBox(shP, shs, sr);
  float shadowA = 0.15 * exp(-max(dSh, 0.0) / 6.0) * (1.0 - smoothstep(16.0, 34.0, dSh));
  if (u_lensOn > 0.002 && u_lens.z > 1.0) {
    vec2 lc = u_lens.xy + u_lens.zw * 0.5;
    vec2 lhs = u_lens.zw * 0.5;
    float dLsh = sdRoundBox(frag - (lc + vec2(0.0, 7.0)), lhs, min(lhs.x, lhs.y));
    float lSh = 0.22 * exp(-max(dLsh, 0.0) / 5.0) * (1.0 - smoothstep(12.0, 28.0, dLsh)) * u_lensOn;
    shadowA = max(shadowA, lSh);
  }
  float shadowOut = shadowA * (1.0 - outA);
  premul += vec3(0.20, 0.28, 0.40) * shadowOut;
  outA += shadowOut;
  gl_FragColor = vec4(premul, outA);
}
`;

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
  this.lensZoom = opts.lensZoom || 1.18;
  this.lensRefract = opts.lensRefract || 20;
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
  return {
    x: core.clamp(x, g.left, g.left + g.width),
    y: core.clamp(y, g.top, g.top + g.height),
  };
};

/** 手指按下：透镜立即跳到手指位置 */
SurfaceRenderer.prototype.touchStart = function (clientX, clientY) {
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

/** 手指拖动：透镜弹簧跟随 */
SurfaceRenderer.prototype.touchMove = function (clientX, clientY) {
  if (!this.lensEnabled || !this.ready) return;
  const p = this._clampTarget(clientX, clientY);
  this.lens.tx = p.x;
  this.lens.ty = p.y;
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
  const follow = { response: 0.22, damping: 0.85 };
  const moving =
    core.stepSpring(this.lens.x, this.lens.tx, follow, 1 / 60, 1, 0.2) |
    core.stepSpring(this.lens.y, this.lens.ty, follow, 1 / 60, 1, 0.2);
  this._draw();
  if (moving) this._kick();
};

SurfaceRenderer.prototype._draw = function () {
  if (!this.ready || !this.gl) return;
  const gl = this.gl;
  const g = this.glassRect;
  const c = this.rect;
  const lsize = this.lensSize * (this.lens.on ? 1 : 0);
  const lx = this.lens.x.x - lsize / 2;
  const ly = this.lens.y.x - lsize / 2;
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(this.program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
  gl.uniform2f(this.u.screen, this.win.width, this.win.height);
  gl.uniform4f(this.u.canvas, c.left, c.top, c.width, c.height);
  gl.uniform4f(this.u.rect, g.left, g.top, g.width, g.height);
  gl.uniform1f(this.u.radius, this.radius);
  gl.uniform1f(this.u.blur, this.blur);
  gl.uniform1f(this.u.refract, this.refraction);
  gl.uniform1f(this.u.tintAlpha, this.tintAlpha);
  gl.uniform4f(this.u.lens, lx, ly, lsize, lsize);
  gl.uniform1f(this.u.lensOn, this.lensEnabled && this.lens.on ? 1 : 0);
  gl.uniform1f(this.u.lensZoom, this.lensZoom);
  gl.uniform1f(this.u.lensRefract, this.lensRefract);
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
