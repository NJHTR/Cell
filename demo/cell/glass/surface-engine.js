/**
 * Cell UI · glass/surface-engine.js
 * 通用 WebGL 液态玻璃表面渲染器（供 c-liquid-glass 使用）。
 *
 * 能力：
 *  - 任意圆角矩形玻璃面板：12 点背景模糊 + 倒角带边缘折射（强色散）+ 淡染色
 *    + 「液态厚边」体积：发丝外高光 / 圆润倒角唇（受光侧光泽渐变、背光侧暗唇 + 底边反光）
 *    + 底部内阴影 + 投影
 *  - 可选交互透镜：手指拖动玻璃凸透镜，放大 / 折射下方背景，弹簧跟随；
 *    按下时透镜弹性胀大（液体按压感），面板光源方向跟随手指，透镜周围有液膜柔光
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
uniform vec2 u_light;
uniform vec3 u_glow;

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
// 玻璃后的场景色彩：饱和 +28% / 对比 +7%，通透有层次，不糊成灰白
vec3 glassTone(vec3 c) {
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(lum), c, 1.28);
  c = (c - 0.5) * 1.07 + 0.5;
  return max(c, vec3(0.0));
}
// 边缘折射采样：倒角带内沿法线把采样点向中心推（s 为折射权重），R/G/B 强色散（±8.5%）
vec3 refractSample(vec2 pos, vec2 n, float s, float refractPx, float blurRad) {
  vec2 off = -n * s * refractPx;
  float disp = 0.085 * s * refractPx;
  vec3 R = blurBg(pos + off + n * disp, blurRad);
  vec3 G = blurBg(pos + off, blurRad);
  vec3 B = blurBg(pos + off - n * disp, blurRad);
  return glassTone(vec3(R.r, G.g, B.b));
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

  // 折射倒角带：宽 max 26px，权重 s = t²（越贴边弯折越强）——边缘几像素内就有明显弯折与彩边
  float bezelS = max(1.0, min(min(shs.x, shs.y) * 0.6, 26.0));
  float tS = clamp(1.0 - insetS / bezelS, 0.0, 1.0);
  float sS = tS * tS;
  vec3 col = refractSample(frag, nS, sS, u_refract, u_blur);
  // 干净的玻璃体：极轻光学提亮 + 可选染色
  col = mix(col, vec3(1.0), 0.015);
  col = mix(col, vec3(0.955, 0.976, 1.0), u_tintAlpha);

  // 液膜柔光：手指 / 透镜附近的一团湿润高光
  if (u_glow.z > 0.001) {
    vec2 gp = frag - u_glow.xy;
    float gl = exp(-dot(gp, gp) / max(shs.y * shs.y * 1.7, 1.0));
    col += vec3(0.82, 0.92, 1.0) * gl * 0.15 * u_glow.z;
  }

  // ---------- 液态厚边：像一块有厚度的圆角玻璃 ----------
  vec2 L = normalize(u_light);
  float lightS = clamp(dot(nS, L), 0.0, 1.0);
  float lightK = pow(lightS, 1.35);

  // 1) 贴边 1.3px 发丝线：受光侧亮白，背光侧压暗成暗线
  float rimS = 1.0 - smoothstep(0.0, 1.3, insetS);
  col += rimS * (0.05 + 0.74 * lightK) * vec3(1.0);
  col *= 1.0 - rimS * (1.0 - lightK) * 0.42;

  // 2) 6.5px 圆润倒角唇：受光侧向内渐变的高光（果冻感），背光侧是内阴影
  float lipT = clamp(1.0 - insetS / 6.5, 0.0, 1.0);
  float lip = lipT * lipT * (3.0 - 2.0 * lipT);
  float lipGloss = pow(lipT, 1.6);
  col += vec3(0.86, 0.93, 1.0) * lipGloss * (0.05 + 0.38 * lightK);
  col *= 1.0 - lip * (1.0 - lightK) * 0.52;

  // 3) 背光侧唇内反射：玻璃底边托住液滴的一圈微光
  float bounce = exp(-pow((insetS - 2.4) / 1.25, 2.0)) * (1.0 - lightK);
  col += vec3(0.62, 0.76, 0.94) * bounce * 0.24;

  // 4) 受光侧倒角内的第二道柔光（厚玻璃的二次反射）
  float innerRim = exp(-pow((insetS - 3.8) / 1.7, 2.0)) * lightK;
  col += vec3(0.9, 0.96, 1.0) * innerRim * 0.10;

  // 5) 底部内阴影（托出体积）
  float botS = smoothstep(0.10, 0.95, nS.y) * exp(-max(insetS, 0.0) / (8.0 + 0.2 * min(shs.x, shs.y)));
  col = mix(col, col * vec3(0.74, 0.81, 0.93), clamp(botS, 0.0, 1.0) * 0.34);

  // ---------- 交互透镜（液滴） ----------
  float aL = 0.0;
  vec3 lensCol = vec3(0.0);
  float pressK = clamp(u_glow.z, 0.0, 1.0);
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
      float bezelL = max(1.0, lr * 0.52);
      float tL = clamp(1.0 - insetL / bezelL, 0.0, 1.0);
      float sL = tL * tL;
      // 放大：以透镜中心为基准采样更小的区域
      vec2 zoomed = lc + lp / u_lensZoom;
      lensCol = refractSample(zoomed, nL, sL, u_lensRefract, 0.5);
      lensCol = mix(lensCol, vec3(0.93, 0.965, 1.0), 0.025);

      float lightL = clamp(dot(nL, L), 0.0, 1.0);
      float lightKL = pow(lightL, 1.35);

      // 边缘高光 + 5.5px 倒角厚唇
      float rimL = 1.0 - smoothstep(0.0, 1.7, insetL);
      float lipLT = clamp(1.0 - insetL / 5.5, 0.0, 1.0);
      float lipL = lipLT * lipLT * (3.0 - 2.0 * lipLT);
      float lipLGloss = pow(lipLT, 1.7);
      lensCol += rimL * (0.10 + 0.80 * lightKL) * vec3(1.0);
      lensCol *= 1.0 - rimL * (1.0 - lightKL) * 0.34;
      lensCol += vec3(0.86, 0.94, 1.0) * lipLGloss * (0.06 + 0.34 * lightKL);
      lensCol *= 1.0 - lipL * (1.0 - lightKL) * 0.45;

      // 背光侧唇内反射
      float bL = exp(-pow((insetL - 2.2) / 1.15, 2.0)) * (1.0 - lightKL);
      lensCol += vec3(0.62, 0.76, 0.94) * bL * 0.28;

      // 顶部液滴高光点（按压时更亮）
      vec2 qL = lp / lr;
      float specDot = exp(-pow(length(qL - vec2(-0.36, -0.44)) / 0.30, 2.0));
      lensCol += vec3(1.0) * specDot * (0.16 + 0.12 * pressK);

      // 底部内阴影
      float botL = smoothstep(0.15, 0.95, nL.y) * exp(-max(insetL, 0.0) / (5.0 + 0.12 * lr));
      lensCol = mix(lensCol, lensCol * vec3(0.66, 0.76, 0.92), clamp(botL, 0.0, 1.0) * 0.5);
    }
  }

  // ---------- 合成（预乘 alpha） ----------
  vec3 premul = col * aS;
  float outA = aS;
  if (aL > 0.002) {
    premul = premul * (1.0 - aL) + lensCol * aL;
    outA = outA + aL * (1.0 - outA);
  }

  // 投影：面板 + 透镜（透镜按下时抬得更高）
  vec2 shP = frag - (sc + vec2(0.0, 6.0));
  float dSh = sdRoundBox(shP, shs, sr);
  float shadowA = 0.15 * exp(-max(dSh, 0.0) / 6.0) * (1.0 - smoothstep(16.0, 34.0, dSh));
  if (u_lensOn > 0.002 && u_lens.z > 1.0) {
    vec2 lc = u_lens.xy + u_lens.zw * 0.5;
    vec2 lhs = u_lens.zw * 0.5;
    float lOff = 6.0 + 4.0 * pressK;
    float dLsh = sdRoundBox(frag - (lc + vec2(0.0, lOff)), lhs, min(lhs.x, lhs.y));
    float lSh = (0.22 + 0.10 * pressK) * exp(-max(dLsh, 0.0) / (4.5 + 1.5 * pressK)) * (1.0 - smoothstep(11.0, 26.0 + 6.0 * pressK, dLsh)) * u_lensOn;
    shadowA = max(shadowA, lSh);
  }
  float shadowOut = shadowA * (1.0 - outA);
  premul += vec3(0.20, 0.28, 0.40) * shadowOut;
  outA += shadowOut;
  gl_FragColor = vec4(premul, outA);
}
`;

const DEFAULT_LIGHT = [-0.382, -0.924];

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
  // 按压弹簧（透镜胀大）、液膜高光弹簧、面板光源方向
  this.pressed = false;
  this.press = core.makeSpring(0);
  this.glow = core.makeSpring(0);
  this.light = { x: DEFAULT_LIGHT[0], y: DEFAULT_LIGHT[1] };
  this.lightTx = DEFAULT_LIGHT[0];
  this.lightTy = DEFAULT_LIGHT[1];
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

/** 手指按下：透镜立即跳到手指位置并弹性胀大，光源转向手指 */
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

/** 手指抬起：透镜回弹到原尺寸，光源回到左上默认方向 */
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
  const follow = { response: 0.22, damping: 0.85 };
  const pressSpec = { response: 0.34, damping: 0.62 };
  const glowSpec = { response: 0.26, damping: 0.88 };
  let moving = 0;
  moving |= core.stepSpring(this.lens.x, this.lens.tx, follow, 1 / 60, 1, 0.2);
  moving |= core.stepSpring(this.lens.y, this.lens.ty, follow, 1 / 60, 1, 0.2);
  moving |= core.stepSpring(this.press, this.pressed ? 1 : 0, pressSpec, 1 / 60, 1, 0.004);
  moving |= core.stepSpring(this.glow, this.lens.on ? 1 : 0, glowSpec, 1 / 60, 1, 0.004);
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
  const lsize = this.lensSize * (this.lens.on ? 1 + 0.09 * press : 0);
  const lx = this.lens.x.x - lsize / 2;
  const ly = this.lens.y.x - lsize / 2;
  const glowK = this.lens.on ? (0.2 + 0.8 * core.clamp(this.glow.x, 0, 1)) * (0.55 + 0.45 * core.clamp(press, 0, 1)) : 0;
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
  gl.uniform1f(this.u.refract, this.refraction);
  gl.uniform1f(this.u.tintAlpha, this.tintAlpha);
  gl.uniform4f(this.u.lens, lx, ly, lsize, lsize);
  gl.uniform1f(this.u.lensOn, this.lensEnabled && this.lens.on ? 1 : 0);
  gl.uniform1f(this.u.lensZoom, this.lensZoom);
  gl.uniform1f(this.u.lensRefract, this.lensRefract);
  gl.uniform2f(this.u.light, this.light.x / llen, this.light.y / llen);
  gl.uniform3f(this.u.glow, this.lens.x.x, this.lens.y.x, glowK);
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
