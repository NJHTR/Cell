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
