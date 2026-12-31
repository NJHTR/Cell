/* Cell UI · 首页交互式 3D 实验室（Three.js，按需懒加载）
 * 滚动拆解 / 合拢、鼠标拖动旋转、悬停高亮、点击部件放大并弹出说明卡，
 * 还能在卡片里拨动开关、滑动滑块旋钮（真 3D 物体的状态动画）。
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const MODEL_URL = 'assets/3d/lab-kit.glb';

const PARTS = {
  emblem: {
    label: 'Emblem · 品牌徽标',
    tag: '品牌徽标 · Blender 建模',
    title: 'Cell Emblem',
    desc: '圆角玻璃方块 + 凸起四角星：Cube 16 段倒角得到连续鹅卵石曲面，曲边星形由二次贝塞尔采样挤出；微发光陶瓷材质让它在透明玻璃上仍是焦点。',
    href: null,
    action: null,
    offset: [0, -64],
  },
  button: {
    label: 'c-button · 按钮',
    tag: '按钮 · 液态玻璃',
    title: 'c-button',
    desc: '胶囊按钮由 2D 胶囊截面挤出 + 小倒角构成；网页端用 MeshPhysicalMaterial 的透射 + 清漆层实时渲染，悬停会放大、点击可以聚焦查看。',
    href: '#/c/button',
    action: null,
    offset: [-18, -44],
  },
  switch: {
    label: 'c-switch · 开关',
    tag: '开关 · 液态玻璃',
    title: 'c-switch',
    desc: '蓝色玻璃轨道 + 陶瓷球形旋钮，在浏览器里是真实的 3D 物体。点下面「切换开关」，旋钮会在轨道上滑到另一侧。',
    href: '#/c/switch',
    action: 'toggle',
    actionLabel: '切换开关',
    offset: [22, -64],
  },
  slider: {
    label: 'c-slider · 滑块',
    tag: '滑块 · 液态玻璃',
    title: 'c-slider',
    desc: '磨砂轨道 + 蓝色玻璃填充 + 球形旋钮；点「滑动旋钮」，填充与旋钮会一起滑动，和真实组件的交互一致。',
    href: '#/c/slider',
    action: 'slide',
    actionLabel: '滑动旋钮',
    offset: [-16, 46],
  },
  lens: {
    label: 'Lens · 折射透镜',
    tag: '玻璃透镜 · 折射材质',
    title: 'Glass Lens',
    desc: '高透玻璃球体（IOR 1.5、粗糙度 0.012），在渐变环境贴图中实时折射与反射，和 WebGL 引擎里的液滴透镜是同一套材质语言。',
    href: '#/c/glass-guide',
    action: null,
    offset: [20, 54],
  },
};

const UNITS = [
  { key: 'emblem', names: ['Emblem'], anchor: 'Emblem', explode: [0, 0.05, 0.95], rot: [0.12, -0.35, 0.16] },
  { key: 'button', names: ['Button'], anchor: 'Button', explode: [-0.85, 1.15, 0.5], rot: [0.1, 0.32, -0.2] },
  { key: 'switch', names: ['SwitchTrack', 'SwitchKnob'], anchor: 'SwitchTrack', explode: [0.9, 1.95, 0.5], rot: [-0.08, -0.3, 0.12] },
  { key: 'slider', names: ['SliderTrack', 'SliderFill', 'SliderKnob'], anchor: 'SliderTrack', explode: [-0.95, -1.15, 0.55], rot: [0.08, 0.24, -0.1] },
  { key: 'lens', names: ['Lens'], anchor: 'Lens', explode: [1.0, -1.65, 0.9], rot: [0.16, 0.28, 0] },
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

function makeEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  // 给中性摄影棚加一点冷蓝 / 暖橙的光墙，玻璃反射不再灰白
  const tint = (hex, pos, scale) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex) }));
    m.position.set(pos[0], pos[1], pos[2]);
    m.scale.set(scale[0], scale[1], scale[2]);
    room.add(m);
  };
  tint(new THREE.Color(1.6, 2.3, 4.6), [5, 1.5, 2], [1.2, 6, 6]);
  tint(new THREE.Color(4.4, 2.2, 1.0), [-5, 0.5, 2], [1.2, 6, 6]);
  tint(new THREE.Color(0.05, 0.14, 0.6), [0, -4, 0], [10, 0.6, 10]);
  const rt = pmrem.fromScene(room, 0.035);
  pmrem.dispose();
  room.traverse((o) => { if (o.isMesh) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); } });
  return rt.texture;
}

function makeMaterial(name) {
  switch (name) {
    case 'G_Accent':
      return new THREE.MeshPhysicalMaterial({
        color: 0x3f87ff, metalness: 0, roughness: 0.02, transmission: 0.97, thickness: 0.9, ior: 1.48,
        clearcoat: 0.45, clearcoatRoughness: 0.02, envMapIntensity: 1.05,
        attenuationColor: new THREE.Color(0x9cc8ff), attenuationDistance: 4.0,
      });
    case 'G_Frost':
      return new THREE.MeshPhysicalMaterial({
        color: 0xf4faff, metalness: 0, roughness: 0.24, transmission: 1, thickness: 0.6, ior: 1.45,
        clearcoat: 0.3, clearcoatRoughness: 0.12, envMapIntensity: 1.0,
      });
    case 'G_Ceramic':
    case 'G_Star':
      return new THREE.MeshPhysicalMaterial({
        color: 0xf9fcff, metalness: 0, roughness: 0.18, clearcoat: 0.55, clearcoatRoughness: 0.05,
        envMapIntensity: 1.1, emissive: new THREE.Color(0xf4f8ff), emissiveIntensity: 0.06,
      });
    case 'G_Glass':
    default:
      return new THREE.MeshPhysicalMaterial({
        color: 0xcfe9ff, metalness: 0, roughness: 0.004, transmission: 1, thickness: 0.85, ior: 1.5,
        clearcoat: 0.5, clearcoatRoughness: 0.02, envMapIntensity: 1.0,
        attenuationColor: new THREE.Color(0xa8d4ff), attenuationDistance: 2.6,
      });
  }
}

export function mountLab(root) {
  const stage = root.querySelector('.gc-lab__stage');
  const canvas = root.querySelector('.gc-lab__canvas');
  if (!stage || !canvas) return { destroy() {} };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    root.dataset.fallback = 'true';
    return { destroy() {} };
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  scene.environment = makeEnvironment(renderer);
  scene.environmentIntensity = 1.0;

  // 不透明渐变背景平面：玻璃透射 / 折射采样它，颜色跟随页面深浅主题
  const isDarkNow = document.documentElement.classList.contains('cell-theme-dark');
  scene.background = new THREE.Color(isDarkNow ? 0x111215 : 0xf4f5f7);
  const backdropUniforms = { uTheme: { value: isDarkNow ? 1 : 0 }, uView: { value: new THREE.Vector2(0.162, 0.151) }, uCenter: { value: new THREE.Vector2(0.5, 0.5) } };
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 34),
    new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      uniforms: backdropUniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'varying vec2 vUv;',
        'uniform float uTheme;',
        'uniform vec2 uView;',
        'uniform vec2 uCenter;',
        'float blob(vec2 p, vec2 c, float r){ vec2 d = p - c; return exp(-dot(d, d) / (r * r)); }',
        'void main(){',
        '  vec2 p = (vUv - uCenter) / uView;',
        '  float fade = 1.0 - smoothstep(0.55, 0.92, max(abs(p.x), abs(p.y)));',
        '  float b1 = blob(p, vec2(0.02, -0.04), 0.58) * fade;',
        '  float b2 = blob(p, vec2(-0.58, 0.40), 0.50) * fade;',
        '  float b3 = blob(p, vec2(0.60, -0.44), 0.48) * fade;',
        '  float asp = (uView.x / uView.y) * (23.0 / 17.0);',
        '  vec2 q = vec2(p.x * asp, p.y);',
        '  vec2 cell = fract(q * 7.0 + 0.5) - 0.5;',
        '  float dots = smoothstep(0.085, 0.05, length(cell)) * fade;',
        '  vec3 base = mix(vec3(0.957, 0.961, 0.969), vec3(0.067, 0.071, 0.082), uTheme);',
        '  vec3 g1 = mix(vec3(0.74, 0.85, 1.0), vec3(0.12, 0.24, 0.58), uTheme);',
        '  vec3 g2 = mix(vec3(1.0, 0.86, 0.72), vec3(0.32, 0.17, 0.48), uTheme);',
        '  vec3 g3 = mix(vec3(0.82, 0.79, 1.0), vec3(0.07, 0.27, 0.42), uTheme);',
        '  float k = mix(0.86, 0.92, uTheme);',
        '  vec3 col = base;',
        '  col = mix(col, g1, clamp(b1 * k, 0.0, 1.0));',
        '  col = mix(col, g2, clamp(b2 * k * 0.74, 0.0, 1.0));',
        '  col = mix(col, g3, clamp(b3 * k * 0.62, 0.0, 1.0));',
        '  vec3 dotCol = mix(vec3(0.47, 0.56, 0.72), vec3(0.58, 0.70, 0.92), uTheme);',
        '  col = mix(col, dotCol, dots * mix(0.52, 0.5, uTheme));',
        '  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(2.2)), 1.0);',
        '  #include <colorspace_fragment>',
        '}',
      ].join('\n'),
    })
  );
  backdrop.position.set(0, 0, -7);
  backdrop.renderOrder = -10;
  scene.add(backdrop);
  const backdropObs = new MutationObserver(() => {
    const dark = document.documentElement.classList.contains('cell-theme-dark');
    backdropUniforms.uTheme.value = dark ? 1 : 0;
    scene.background.set(dark ? 0x111215 : 0xf4f5f7);
  });
  backdropObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.2, 12.4);

  // 灯光：主光暖白 / 补光冷蓝 / 轮廓光
  const key = new THREE.DirectionalLight(0xfff0dd, 3.2);
  key.position.set(-4.5, 6, 8);
  const fill = new THREE.DirectionalLight(0x7fb2ff, 2.6);
  fill.position.set(6, 2, 6);
  const rim = new THREE.DirectionalLight(0xffffff, 2.8);
  rim.position.set(0.5, 4, -6);
  scene.add(key, fill, rim);

  // 覆盖层 DOM（标签 / 引线 / HUD / 详情卡）
  const ui = document.createElement('div');
  ui.className = 'gc-lab__ui';
  ui.innerHTML =
    '<svg class="gc-lab__leaders" aria-hidden="true">' +
      Object.keys(PARTS).map((k) => '<line data-leader="' + k + '" /><circle data-dot="' + k + '" r="3.2" />').join('') +
    '</svg>' +
    '<div class="gc-lab__labels">' +
      Object.keys(PARTS).map((k) => '<button type="button" class="gc-lab__label" data-lab-label="' + k + '"><i></i>' + PARTS[k].label + '</button>').join('') +
    '</div>' +
    '<div class="gc-lab__hud">' +
      '<div class="gc-lab__meter"><span class="gc-lab__meter-label">拆解 <b data-lab-pct>0</b>%</span><span class="gc-lab__meter-bar"><i data-lab-bar></i></span></div>' +
      '<div class="gc-lab__hint">滚动拆解 · 拖动旋转 · 点击部件放大</div>' +
      '<div class="gc-lab__controls"><button type="button" class="gc-lab__btn" data-lab-toggle>一键拆解</button></div>' +
    '</div>' +
    '<aside class="gc-lab__card" data-lab-card aria-live="polite" hidden>' +
      '<button type="button" class="gc-lab__card-close" data-lab-close aria-label="关闭详情">×</button>' +
      '<span class="gc-lab__card-tag" data-lab-tag></span>' +
      '<h3 class="gc-lab__card-title" data-lab-title></h3>' +
      '<p class="gc-lab__card-desc" data-lab-desc></p>' +
      '<div class="gc-lab__card-actions">' +
        '<button type="button" class="gc-lab__card-btn gc-lab__card-btn--primary" data-lab-action hidden></button>' +
        '<a class="gc-lab__card-btn" data-lab-link hidden>查看组件文档 →</a>' +
      '</div>' +
    '</aside>';
  stage.appendChild(ui);

  const leaderEls = {};
  const dotEls = {};
  const labelEls = {};
  ui.querySelectorAll('[data-leader]').forEach((el) => { leaderEls[el.dataset.leader] = el; });
  ui.querySelectorAll('[data-dot]').forEach((el) => { dotEls[el.dataset.dot] = el; });
  ui.querySelectorAll('[data-lab-label]').forEach((el) => { labelEls[el.dataset.labLabel] = el; });
  const cardEl = ui.querySelector('[data-lab-card]');
  const cardTag = ui.querySelector('[data-lab-tag]');
  const cardTitle = ui.querySelector('[data-lab-title]');
  const cardDesc = ui.querySelector('[data-lab-desc]');
  const cardAction = ui.querySelector('[data-lab-action]');
  const cardLink = ui.querySelector('[data-lab-link]');
  const pctEl = ui.querySelector('[data-lab-pct]');
  const barEl = ui.querySelector('[data-lab-bar]');
  const toggleBtn = ui.querySelector('[data-lab-toggle]');

  let disposed = false;
  let ready = false;
  let raf = 0;
  let visible = true;
  let pageVisible = !document.hidden;
  let lastT = performance.now();
  let time = 0;

  // 交互状态
  let progress = 0;
  let explodeRaw = 0;
  let focusKey = null;
  let focusK = 0;
  let hoverKey = null;
  let hoverK = {};
  let switchState = 1; // 1 = on（旋钮在右）
  let switchX = 0;     // 0 = on，向 off 移动为 -1
  let sliderX = 0;
  let sliderTargetX = 0;
  let dragYaw = 0, dragPitch = 0;
  let pointerX = 0, pointerY = 0;
  let dragging = false;
  let dragMoved = 0;
  let lastPointer = { x: 0, y: 0 };
  let downPointer = { x: 0, y: 0 };

  const cluster = new THREE.Group();
  scene.add(cluster);
  const units = [];
  const unitByKey = {};
  const pickables = [];
  let switchKnob = null, switchKnobBaseX = 0, switchTravel = 0.9;
  let sliderKnob = null, sliderKnobBaseX = 0.4524, sliderFill = null, sliderFillBase = null, sliderHalf = 1.365, sliderMin = -1, sliderMax = 1, sliderFillWidth = 1.755;
  const allMats = [];

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const tmpV = new THREE.Vector3();
  const tmpF = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const tmpE = new THREE.Euler();
  const camTarget = new THREE.Vector3(0, -0.12, 0);
  const desiredTarget = new THREE.Vector3();

  function computeProgress() {
    const rect = root.getBoundingClientRect();
    const total = Math.max(1, root.offsetHeight - window.innerHeight);
    return clamp(-rect.top / total);
  }
  function explodeFrom(p) {
    if (p <= 0.5) return smooth(p / 0.5);
    if (p <= 0.76) return 1;
    return 1 - smooth((p - 0.76) / 0.24);
  }

  function setupModel(gltf) {
    gltf.scene.updateMatrixWorld(true);
    const nodes = {};
    gltf.scene.children.forEach((c) => { nodes[c.name] = c; });

    UNITS.forEach((def, idx) => {
      const anchorObj = nodes[def.anchor];
      if (!anchorObj) return;
      const anchorPos = anchorObj.position.clone();
      const group = new THREE.Group();
      group.position.copy(anchorPos);
      group.userData.unitKey = def.key;
      const parts = [];
      def.names.forEach((n) => {
        const node = nodes[n];
        if (!node) return;
        node.position.sub(anchorPos);
        group.add(node);
        parts.push({ name: n, node, baseX: node.position.x, baseY: node.position.y, baseZ: node.position.z });
        node.traverse((o) => {
          if (!o.isMesh) return;
          o.userData.unitKey = def.key;
          pickables.push(o);
          const m = makeMaterial(o.material && o.material.name ? o.material.name : 'G_Glass');
          m.transparent = false;
          m.opacity = 1;
          m.userData = { targetOpacity: 1 };
          o.material = m;
          allMats.push(m);
        });
      });
      group.userData.parts = parts;
      cluster.add(group);
      const unit = { key: def.key, def, group, parts, basePos: anchorPos.clone(), index: idx, opacity: 1 };
      units.push(unit);
      unitByKey[def.key] = unit;
      hoverK[def.key] = 0;

      if (def.key === 'switch') {
        const knob = parts.find((p) => p.name === 'SwitchKnob');
        if (knob) {
          switchKnob = knob.node;
          switchKnobBaseX = knob.baseX;
          switchTravel = Math.abs(knob.baseX) * 2;
        }
      }
      if (def.key === 'slider') {
        const knob = parts.find((p) => p.name === 'SliderKnob');
        const fill = parts.find((p) => p.name === 'SliderFill');
        if (knob) {
          sliderKnob = knob.node;
          sliderKnobBaseX = knob.baseX;
        }
        if (fill) {
          sliderFill = fill.node;
          sliderFillBase = fill.node.position.clone();
          sliderFillWidth = 1.575;
        }
        sliderX = knob ? knob.baseX : 0.406;
        sliderTargetX = sliderX;
        sliderHalf = 1.225;
        sliderFillWidth = 1.575;
        sliderMin = -sliderHalf + 0.308 + 0.03;
        sliderMax = sliderHalf - 0.308 - 0.03;
      }
    });

    sliderKnobBaseX = sliderKnob ? sliderKnob.position.x : 0.4524;

    // 标签点击 → 聚焦
    Object.keys(labelEls).forEach((k) => {
      labelEls[k].addEventListener('click', () => {
        if (focusKey === k) return;
        focus(k);
      });
    });
  }

  /* ---------------- 聚焦 / 详情卡 ---------------- */
  function focus(key) {
    const p = PARTS[key];
    if (!p || !unitByKey[key]) return;
    focusKey = key;
    cardTag.textContent = p.tag;
    cardTitle.textContent = p.title;
    cardDesc.textContent = p.desc;
    cardAction.hidden = !p.action;
    if (p.action) cardAction.textContent = p.actionLabel;
    cardLink.hidden = !p.href;
    if (p.href) cardLink.setAttribute('href', p.href);
    cardEl.hidden = false;
    requestAnimationFrame(() => cardEl.classList.add('is-open'));
    root.dataset.focused = key;
  }
  function closeFocus() {
    if (!focusKey) return;
    focusKey = null;
    cardEl.classList.remove('is-open');
    delete root.dataset.focused;
    setTimeout(() => { if (!focusKey) cardEl.hidden = true; }, 280);
  }
  function toggleSwitch() {
    switchState = switchState ? 0 : 1;
  }
  function slide() {
    const options = [sliderMax * 0.86, sliderMin * 0.72, (sliderMin + sliderMax) * 0.06];
    let next = options[0];
    for (const v of options) {
      if (Math.abs(v - sliderTargetX) > 0.25) { next = v; break; }
    }
    sliderTargetX = next;
  }
  cardEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-lab-close]')) { closeFocus(); return; }
    const act = e.target.closest('[data-lab-action]');
    if (act) {
      if (focusKey === 'switch') toggleSwitch();
      else if (focusKey === 'slider') slide();
    }
  });
  toggleBtn.addEventListener('click', () => {
    const total = Math.max(1, root.offsetHeight - window.innerHeight);
    const top = root.getBoundingClientRect().top + window.scrollY;
    if (progress > 0.42) {
      window.scrollTo({ top: Math.max(0, top + 2), behavior: 'smooth' });
    } else {
      window.scrollTo({ top: top + total * 0.56, behavior: 'smooth' });
    }
  });

  /* ---------------- 指针 / 拖动 / 拾取 ---------------- */
  function pickAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    for (const h of hits) {
      const o = h.object;
      if (o && o.userData.unitKey) return o.userData.unitKey;
    }
    return null;
  }
  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true;
    dragMoved = 0;
    downPointer = { x: e.clientX, y: e.clientY };
    lastPointer = { x: e.clientX, y: e.clientY };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    canvas.style.cursor = 'grabbing';
  }
  function onPointerMove(e) {
    const r = stage.getBoundingClientRect();
    pointerX = clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -1, 1);
    pointerY = clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1, -1, 1);
    if (dragging) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      lastPointer = { x: e.clientX, y: e.clientY };
      dragMoved += Math.abs(dx) + Math.abs(dy);
      if (dragMoved > 4) {
        dragYaw = clamp(dragYaw + dx * 0.0058, -1.2, 1.2);
        dragPitch = clamp(dragPitch + dy * 0.004, -0.55, 0.55);
      }
      return;
    }
    if (!ready || !visible) return;
    const key = pickAt(e.clientX, e.clientY);
    hoverKey = key;
    canvas.style.cursor = key ? 'pointer' : 'grab';
  }
  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    canvas.style.cursor = hoverKey ? 'pointer' : 'grab';
    if (dragMoved <= 5) {
      const key = pickAt(e.clientX, e.clientY);
      if (focusKey) {
        if (!key || key !== focusKey) closeFocus();
      } else if (key) {
        focus(key);
      }
    }
  }
  function onPointerLeave() {
    if (dragging) return;
    pointerX = 0; pointerY = 0;
    hoverKey = null;
    if (canvas.style.cursor !== 'grabbing') canvas.style.cursor = 'grab';
  }
  function onKeyDown(e) {
    if (e.key === 'Escape' && focusKey) closeFocus();
  }

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('keydown', onKeyDown);

  /* ---------------- 渲染循环 ---------------- */
  function resize() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.userData.fit = Math.max(1, 1.42 / camera.aspect);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => resize());
  ro.observe(stage);

  const io = new IntersectionObserver((entries) => {
    visible = !!(entries[0] && entries[0].isIntersecting);
    if (visible) { tick(performance.now(), true); } else { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '20% 0px', threshold: 0.01 });
  io.observe(root);

  function onVis() {
    pageVisible = !document.hidden;
    if (pageVisible && visible) tick(performance.now(), true);
  }
  document.addEventListener('visibilitychange', onVis);

  function tick(now, resume) {
    if (disposed) return;
    cancelAnimationFrame(raf);
    raf = 0;
    if (!ready) return;
    if (!visible || !pageVisible) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    time += dt;

    progress = computeProgress();
    explodeRaw = explodeFrom(progress);

    // 自动旋转 + 指针视差 + 拖动
    const sway = focusKey ? 0.25 : 1;
    const targetYaw = dragYaw + pointerX * 0.13 * sway + Math.sin(time * 0.22) * 0.05 * sway;
    const targetPitch = dragPitch + pointerY * 0.06 * sway + Math.sin(time * 0.17) * 0.015 * sway;
    cluster.rotation.y = damp(cluster.rotation.y, targetYaw, 5, dt);
    cluster.rotation.x = damp(cluster.rotation.x, targetPitch, 5, dt);
    cluster.position.y = Math.sin(time * 0.6) * 0.025;

    focusK = damp(focusK, focusKey ? 1 : 0, 6, dt);

    // 开关 / 滑块状态动画
    switchX = damp(switchX, switchState ? 0 : -1, 9, dt);
    if (switchKnob) switchKnob.position.x = switchKnobBaseX + switchX * switchTravel * 0.5 * 2; // +base → -base
    sliderX = damp(sliderX, sliderTargetX, 8, dt);
    if (sliderKnob) sliderKnob.position.x = sliderX;
    if (sliderFill) {
      const len = Math.max(0.05, sliderX + sliderHalf);
      sliderFill.scale.x = len / sliderFillWidth;
      sliderFill.position.x = (sliderX - sliderHalf) / 2;
      sliderFill.position.y = sliderFillBase ? sliderFillBase.y : 0;
      sliderFill.position.z = sliderFillBase ? sliderFillBase.z : 0;
    }

    // 各部件拆解 / 回弹 / 悬停 / 聚焦
    units.forEach((u, i) => {
      const delay = i * 0.055;
      const e = smooth(clamp((explodeRaw * (1 + delay) - delay) / 1));
      const local = explodeRaw > 0 ? e : 0;
      const def = u.def;
      const bob = Math.sin(time * 0.8 + i * 1.4) * 0.035 * local;
      u.group.position.set(
        u.basePos.x + def.explode[0] * local,
        u.basePos.y + def.explode[1] * local + bob,
        u.basePos.z + def.explode[2] * local
      );
      tmpE.set(def.rot[0] * local + Math.sin(time * 0.42 + i) * 0.05 * local, def.rot[1] * local + Math.sin(time * 0.33 + i * 2.1) * 0.07 * local, def.rot[2] * local);
      u.group.quaternion.setFromEuler(tmpE);

      const hk = damp(hoverK[u.key] || 0, (!focusKey && hoverKey === u.key) ? 1 : 0, 10, dt);
      hoverK[u.key] = hk;
      const focused = focusKey === u.key;
      const targetScale = 1 + hk * 0.045 + (focused ? focusK * 0.26 : 0);
      const s = damp(u.group.scale.x || 1, targetScale, 7, dt);
      u.group.scale.setScalar(s);

      // 透明度：聚焦时其他部件淡出
      const targetOp = focusKey && !focused ? 0.12 : 1;
      u.parts.forEach((p) => {
        p.node.traverse((o) => {
          if (!o.isMesh || !o.material) return;
          const m = o.material;
          const next = damp(m.opacity, targetOp, 8, dt);
          if (Math.abs(next - m.opacity) > 0.001) {
            m.opacity = next;
            const needsTransparent = next < 0.999;
            if (m.transparent !== needsTransparent) { m.transparent = needsTransparent; m.needsUpdate = true; }
          }
        });
      });
    });

    cluster.updateMatrixWorld(true);

    // 相机：拆解拉远、聚焦对准并放大
    if (focusKey && unitByKey[focusKey]) {
      unitByKey[focusKey].group.getWorldPosition(desiredTarget);
      if (camera.aspect >= 1.05) desiredTarget.x += 0.95;
      else desiredTarget.y -= 0.25;
    } else {
      desiredTarget.set(0, -0.12, 0);
    }
    camTarget.set(
      damp(camTarget.x, desiredTarget.x, 5, dt),
      damp(camTarget.y, desiredTarget.y, 5, dt),
      damp(camTarget.z, desiredTarget.z, 5, dt)
    );
    const fit = camera.userData.fit || 1;
    const narrow = fit > 1.2;
    const baseZ = (12.2 + explodeRaw * 1.15) * fit;
    const wantZ = baseZ - focusK * (narrow ? 4.4 : 2.3) * fit;
    const wantX = focusKey ? camTarget.x * 0.55 : pointerX * 0.25;
    const wantY = focusKey ? camTarget.y * 0.55 + 0.1 : 0.22 + pointerY * 0.12;
    camera.position.x = damp(camera.position.x, wantX, 4, dt);
    camera.position.y = damp(camera.position.y, wantY, 4, dt);
    camera.position.z = damp(camera.position.z, wantZ, 4, dt);
    const wantFov = 30 - focusK * (narrow ? 9.5 : 7.2);
    if (Math.abs(camera.fov - wantFov) > 0.02) {
      camera.fov = damp(camera.fov, wantFov, 5, dt);
      camera.updateProjectionMatrix();
    }
    camera.lookAt(camTarget);
    camera.getWorldDirection(tmpF);
    const tB = (backdrop.position.z - camera.position.z) / (tmpF.z || -1);
    const cxB = camera.position.x + tmpF.x * tB;
    const cyB = camera.position.y + tmpF.y * tB;
    backdropUniforms.uCenter.value.set(cxB / 46 + 0.5, cyB / 34 + 0.5);
    const distB = Math.max(1, camera.position.z - backdrop.position.z);
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distB;
    backdropUniforms.uView.value.set((halfH * camera.aspect) / 46, halfH / 34);

    updateOverlay(dt);
    renderer.render(scene, camera);

    raf = requestAnimationFrame((t) => tick(t, false));
  }

  function updateOverlay(dt) {
    const w = stage.clientWidth, h = stage.clientHeight;
    const labelsOn = explodeRaw > 0.3 ? smooth((explodeRaw - 0.3) / 0.24) : 0;
    units.forEach((u) => {
      const def = PARTS[u.key];
      u.group.getWorldPosition(tmpV);
      tmpV2.copy(tmpV).project(camera);
      const px = (tmpV2.x * 0.5 + 0.5) * w;
      const py = (-tmpV2.y * 0.5 + 0.5) * h;
      const label = labelEls[u.key];
      const line = leaderEls[u.key];
      const dot = dotEls[u.key];
      const off = def.offset;
      const lx = clamp(px + off[0], 68, w - 68);
      const ly = clamp(py + off[1], 34, h - 34);
      let op = labelsOn;
      if (focusKey) op *= focusKey === u.key ? 0 : 0.0;
      label.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0) translate(-50%,-50%)';
      label.style.opacity = op.toFixed(3);
      label.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
      const leaderVisible = labelsOn > 0.02 && !focusKey;
      line.style.opacity = (leaderVisible ? labelsOn * 0.9 : 0).toFixed(3);
      dot.style.opacity = (leaderVisible ? labelsOn : 0).toFixed(3);
      if (leaderVisible) {
        line.setAttribute('x1', px.toFixed(1));
        line.setAttribute('y1', py.toFixed(1));
        line.setAttribute('x2', lx.toFixed(1));
        line.setAttribute('y2', ly.toFixed(1));
        dot.setAttribute('cx', px.toFixed(1));
        dot.setAttribute('cy', py.toFixed(1));
      }
    });
    const pct = Math.round(explodeRaw * 100);
    if (pctEl.textContent !== String(pct)) pctEl.textContent = String(pct);
    barEl.style.transform = 'scaleX(' + explodeRaw.toFixed(3) + ')';
    const toggleText = progress > 0.42 ? '合拢' : '一键拆解';
    if (toggleBtn.textContent !== toggleText) toggleBtn.textContent = toggleText;
  }

  // 加载 GLB
  let gltfScene = null;
  const loader = new GLTFLoader();
  loader.load(MODEL_URL, (gltf) => {
    if (disposed) return;
    gltfScene = gltf.scene;
    setupModel(gltf);
    ready = true;
    resize();
    root.dataset.ready = 'true';
    // 暴露测试 / 调试 API
    window.__cellLab = {
      focus,
      close: closeFocus,
      toggleSwitch,
      slide,
      getState() {
        return {
          ready, progress: +progress.toFixed(3), explode: +explodeRaw.toFixed(3),
          focusedKey: focusKey, hoverKey, switchState, sliderX: +sliderX.toFixed(3),
          units: units.map((u) => u.key),
        };
      },
      project(key) {
        const u = unitByKey[key];
        if (!u) return null;
        u.group.getWorldPosition(tmpV);
        tmpV2.copy(tmpV).project(camera);
        const r = canvas.getBoundingClientRect();
        return {
          x: r.left + (tmpV2.x * 0.5 + 0.5) * r.width,
          y: r.top + (-tmpV2.y * 0.5 + 0.5) * r.height,
          visible: tmpV2.z < 1 && tmpV2.z > -1,
        };
      },
    };
    tick(performance.now(), true);
  }, undefined, (err) => {
    if (disposed) return;
    root.dataset.fallback = 'true';
    if (window.console) console.warn('[lab] model load failed', err);
  });

  resize();

  function destroy() {
    disposed = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('keydown', onKeyDown);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    backdropObs.disconnect();
    backdrop.geometry.dispose();
    backdrop.material.dispose();
    ui.remove();
    delete root.dataset.ready;
    delete root.dataset.focused;
    if (window.__cellLab) delete window.__cellLab;
    allMats.forEach((m) => m.dispose());
    if (gltfScene) {
      gltfScene.traverse((o) => {
        if (o.isMesh) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        }
      });
    }
    renderer.dispose();
    if (scene.environment) scene.environment.dispose();
  }

  return { destroy };
}
