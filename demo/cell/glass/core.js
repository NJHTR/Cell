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
