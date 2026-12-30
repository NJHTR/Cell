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
// 玻璃后的场景色彩：饱和 +30% / 对比 +6%，像透过液体看到的颜色，通透不发灰
vec3 glassTone(vec3 c) {
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(lum), c, 1.30);
  c = (c - 0.5) * 1.06 + 0.5;
  return max(c, vec3(0.0));
}
// 边缘折射采样：倒角带内沿法线把采样点向中心推（s 为折射权重），R/G/B 色散（±9%）
vec3 refractSample(vec2 pos, vec2 n, float s, float refractPx, float blurRad) {
  vec2 off = -n * s * refractPx;
  float disp = 0.09 * s * refractPx;
  vec3 R = blurBg(pos + off + n * disp, blurRad);
  vec3 G = blurBg(pos + off, blurRad);
  vec3 B = blurBg(pos + off - n * disp, blurRad);
  return glassTone(vec3(R.r, G.g, B.b));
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
  // 干净的玻璃体：极轻提亮 + 淡染色
  col = mix(col, vec3(1.0), 0.015);
  col = mix(col, vec3(0.955, 0.976, 1.0), u_tintAlpha + 0.015 * u_press);
  // 极淡的内折射阴影（inset 0 0 14px -11px rgba(0,0,0,.3) 的等效）：只压出一点厚度，不是硬描边
  col *= 1.0 - 0.15 * exp(-insetS / 3.2);

  // 指针 / 透镜辉光：柔和的光池（从中心向外 2.3 次幂衰减）
  if (u_glow.z > 0.001) {
    vec2 gp = frag - u_glow.xy;
    float gt = clamp(length(gp) / max(length(shs), 1.0), 0.0, 1.0);
    float gl = pow(1.0 - gt, 2.3);
    col += vec3(1.0) * gl * 0.12 * u_glow.z;
  }

  // 一条游走的发丝高光边（conic 渐变 rim）：受光弧白色、背面暗色，随光源方向滑动
  float rimS = 1.0 - smoothstep(0.0, 1.35, insetS);
  float lit = clamp(dot(nS, L) * 0.5 + 0.5, 0.0, 1.0);
  float litK = smoothstep(0.14, 0.88, lit);
  col = mix(col, mix(vec3(0.0), vec3(1.0), litK), rimS * mix(0.32, 0.60, litK));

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
    float bezelL = max(1.0, lr * 0.55);
    float tL = clamp(1.0 - insetL / bezelL, 0.0, 1.0);
    float sL = tL * tL;
    // 放大：以透镜中心为基准采样更小的区域
    vec2 zoomed = lc + lp / u_lensZoom;
    lensCol = refractSample(zoomed, nL, sL, u_lensRefract, 0.5);
    lensCol = mix(lensCol, vec3(0.94, 0.97, 1.0), 0.02);
    // 内圈柔影
    lensCol *= 1.0 - 0.14 * exp(-insetL / 3.0);
    // 发丝高光边（受光弧亮、背面暗）
    float rimL = 1.0 - smoothstep(0.0, 1.5, insetL);
    float litL = clamp(dot(nL, L) * 0.5 + 0.5, 0.0, 1.0);
    float litKL = smoothstep(0.14, 0.88, litL);
    lensCol = mix(lensCol, mix(vec3(0.0), vec3(1.0), litKL), rimL * mix(0.30, 0.66, litKL));
    // 顶部柔和液滴高光（宽而软，像水珠反光；按压时略亮）
    vec2 qL = lp / max(lr, 1.0);
    float specDot = exp(-pow(length(qL - vec2(-0.34, -0.40)) / 0.34, 2.0));
    lensCol += vec3(1.0) * specDot * (0.06 + 0.08 * u_press);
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
  gl.uniform1f(this.u.refract, this.refraction * (1 + 0.55 * pressK));
  gl.uniform1f(this.u.tintAlpha, this.tintAlpha);
  gl.uniform4f(this.u.lens, lx, ly, lsize, lsize);
  gl.uniform1f(this.u.lensOn, this.lensEnabled && this.lens.on ? 1 : 0);
  gl.uniform1f(this.u.lensZoom, this.lensZoom);
  gl.uniform1f(this.u.lensRefract, this.lensRefract * (1 + 0.5 * pressK));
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
