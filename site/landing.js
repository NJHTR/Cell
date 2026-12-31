/* Cell UI · GoodCrew 风格首页（landing.js）
 * 设计令牌、排版节奏、吸附变形导航、生命周期/Bento/业务结果/底部 CTA 结构与
 * ASCII 流体 / 涟漪画布算法均按 goodcrew.ai4c.cn 源码级复刻并重写；
 * 文案、品牌与 SVG 线稿插画为 Cell UI 原创。
 */
(function () {
  'use strict';

  var H = window.H;
  var GLYPHS = ['@', '#', 'S', '0', '8', 'X', 'x', '+', '=', '-', ';', ':', '.', ' '];
  var HERO_PALETTE_VARS = ['--accent-subtle', '--accent-subtle-pressed', '--accent-border-hover', '--accent-default', '--accent-foreground'];
  var HERO_LOGO = 'assets/hero-mark.svg';
  var HERO_STATES = { rest: 1000, reveal: 2400, hold: 1200, conceal: 2000 };
  var HERO_NEXT = { rest: 'reveal', reveal: 'hold', hold: 'conceal', conceal: 'rest' };

  var ICON = function (name, cls) {
    return '<span class="cell-ic cell-ic--' + name + (cls ? ' ' + cls : '') + '"></span>';
  };

  /* ---------------- 首页文案 ---------------- */
  var LANDING = {
    hero: {
      title: 'Cell UI——微信小程序 Liquid Glass 组件库',
      description: '像搭积木一样，搭建原生小程序界面',
    },
    lifecycle: {
      title: '从令牌到组件，再到液态玻璃引擎',
      description: '一条令牌统管深浅主题；每个组件穷举形态并同步源码；玻璃效果由真实 WebGL 着色器实时计算。',
      tabs: [
        { id: 'tokens', icon: 'settings', title: '令牌', desc: '颜色、圆角、模糊与动效收敛到 scripts/tokens.mjs，生成 119 个 CSS 变量，深浅主题只换一层颜色。', media: 'assets/landing/life-1' },
        { id: 'components', icon: 'grid', title: '组件', desc: '从图标、按钮、表单到导航、反馈与代码块，全部原生 WXML / WXSS / JS，零运行时依赖。', media: 'assets/landing/life-2' },
        { id: 'variants', icon: 'eye', title: '形态', desc: '每个组件页可切换类型、尺寸、状态与内容；看到什么形态，就拿到什么 WXML / JS 源码。', media: 'assets/landing/life-3' },
        { id: 'glass', icon: 'sparkle', title: '引擎', desc: 'Surface / Dock / Slider 三个独立渲染器共享同一份材质代码：边缘折射、色散、发丝高光与弹簧物理。', media: 'assets/landing/life-4' },
      ],
    },
    productivity: {
      title: '构建完整的小程序界面生产力闭环',
      description: '从原子组件、形态穷举到液态玻璃引擎与零依赖令牌，覆盖界面搭建的每一步。',
      cards: [
        { size: 'narrow', title: '40 个原子组件', desc: '按钮、输入框家族、表格、弹窗、抽屉、导航与代码块，像积木一样自由组合。', art: 'components' },
        { size: 'wide', title: '形态穷举，源码同步', desc: '类型、尺寸、状态一次展开；预览与 WXML / JS 一一对应，复制即用。', art: 'variants' },
        { size: 'wide', title: 'WebGL 液态玻璃引擎', desc: '圆角 SDF、边缘折射、RGB 色散、12 点模糊与弹簧物理，全部由着色器实时计算。', art: 'glass' },
        { size: 'narrow', title: '零依赖令牌系统', desc: '119 个 CSS 变量一份数据源，深浅双主题与自定义品牌色只需覆盖变量。', art: 'tokens' },
      ],
    },
    boundary: {
      title: '从第一个组件开始，把真实项目交给 Cell UI',
      description: '把令牌、组件、形态与玻璃引擎沉淀为可持续复用的界面底座；可预览、可复制、可持续演进。',
      tabs: [
        { id: 'themes', title: '深浅双主题', desc: '同一套令牌在浅色与深色下自动换肤，组件无需重复适配。', media: 'assets/landing/bound-1' },
        { id: 'forms', title: '全场景表单', desc: '输入框、验证码、选择器、步进器、开关与滑块覆盖常见输入场景。', media: 'assets/landing/bound-2' },
        { id: 'glass', title: '液态玻璃', desc: '真实 WebGL 折射玻璃面板、滑块与底部导航，可直接在小程序中运行。', media: 'assets/landing/bound-3' },
      ],
    },
    cta: {
      title: '下一个上架的小程序，可以用 Cell UI',
      description: '从一个原子组件开始。',
    },
  };

  /* ---------------- Bento 线稿插画（原创 SVG，沿用 GoodCrew 的蒙版模糊 + 边缘晕染技法） ---------------- */
  var ART = {
    /* 1. 40 个原子组件：三张叠放的真实控件卡（按钮 / 输入 + 开关 / 滑块 + 步进器 + 选择控件） */
    components: '<svg viewBox="0 0 312 236" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><filter id="gcShadow1" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".08"/></filter></defs>' +
      // 第三张卡（最上，按钮）
      '<g filter="url(#gcShadow1)">' +
      '<rect x="96" y="18" width="196" height="78" rx="14" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '</g>' +
      '<text x="110" y="33" fill="var(--illustration-gray-12)" opacity=".72" font-size="7.6" font-weight="600">按钮 · c-button</text>' +
      '<rect x="110" y="44" width="62" height="24" rx="12" fill="var(--illustration-gray-12)"/>' +
      '<rect x="126" y="53" width="30" height="6" rx="3" fill="var(--illustration-gray-03)"/>' +
      '<rect x="180" y="44" width="60" height="24" rx="12" fill="none" stroke="var(--illustration-gray-09)" stroke-width="1.3"/>' +
      '<rect x="196" y="53" width="28" height="6" rx="3" fill="var(--illustration-gray-09)" opacity=".55"/>' +
      '<circle cx="258" cy="56" r="12" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '<path d="M258 50.5v11M252.5 56h11" stroke="var(--illustration-gray-09)" stroke-width="1.5" stroke-linecap="round"/>' +
      // 第二张卡（中间，输入 + 开关）
      '<g filter="url(#gcShadow1)">' +
      '<rect x="68" y="76" width="196" height="78" rx="14" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '</g>' +
      '<text x="82" y="91" fill="var(--illustration-gray-12)" opacity=".72" font-size="7.6" font-weight="600">输入 · c-input</text>' +
      '<rect x="82" y="102" width="124" height="28" rx="9" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '<circle cx="96" cy="116" r="4.2" stroke="var(--illustration-gray-09)" stroke-width="1.4"/><path d="M99.2 119.2l3 3" stroke="var(--illustration-gray-09)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect x="110" y="113" width="38" height="6" rx="3" fill="var(--illustration-gray-09)" opacity=".5"/>' +
      '<path d="M127 108v16" stroke="var(--illustration-gray-12)" stroke-width="1.4" stroke-linecap="round"/>' +
      // 开关
      '<rect x="214" y="107" width="40" height="20" rx="10" fill="var(--illustration-gray-12)"/>' +
      '<circle cx="244" cy="117" r="7" fill="var(--illustration-gray-03)"/>' +
      // 第三张卡（最前，滑块 + 步进器 + 复选）
      '<g filter="url(#gcShadow1)">' +
      '<rect x="40" y="134" width="196" height="80" rx="14" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '</g>' +
      '<text x="54" y="148" fill="var(--illustration-gray-12)" opacity=".72" font-size="7.6" font-weight="600">滑块 · c-slider · 步进器</text>' +
      // 滑块
      '<rect x="54" y="164" width="110" height="9" rx="4.5" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.1"/>' +
      '<rect x="54" y="164" width="72" height="9" rx="4.5" fill="var(--illustration-gray-12)"/>' +
      '<circle cx="126" cy="168.5" r="9" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-12)" stroke-width="1.6"/>' +
      // 步进器
      '<rect x="174" y="156" width="50" height="26" rx="13" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '<path d="M182 169h8M206 169h8M210 165v8" stroke="var(--illustration-gray-09)" stroke-width="1.5" stroke-linecap="round"/>' +
      '<text x="198" y="172" fill="var(--illustration-gray-12)" font-size="8" font-weight="600" text-anchor="middle">3</text>' +
      // 复选 / 单选 / 标签
      '<rect x="54" y="186" width="16" height="16" rx="5" fill="var(--illustration-gray-12)"/>' +
      '<path d="M58.5 194l2.6 2.6 4.6-5" stroke="var(--illustration-gray-03)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<circle cx="88" cy="194" r="8" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-09)" stroke-width="1.4"/>' +
      '<circle cx="88" cy="194" r="3.4" fill="var(--illustration-gray-12)"/>' +
      '<rect x="108" y="185" width="42" height="18" rx="9" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.2"/>' +
      '<rect x="118" y="191" width="22" height="6" rx="3" fill="var(--illustration-gray-09)" opacity=".6"/>' +
      '<rect x="162" y="186" width="58" height="16" rx="8" fill="none" stroke="var(--illustration-gray-06)" stroke-width="1.2"/>' +
      '<rect x="172" y="191.5" width="38" height="5" rx="2.5" fill="var(--illustration-gray-09)" opacity=".45"/>' +
      '</svg>',

    /* 2. 形态穷举 × 源码同步：预览面板（控件 + 按钮）→ 同步箭头 → 代码编辑器（真实 WXML） */
    variants: '<svg viewBox="0 0 312 236" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><filter id="gcShadow2" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".08"/></filter></defs>' +
      // 左侧：预览
      '<g filter="url(#gcShadow2)">' +
      '<rect x="20" y="30" width="124" height="166" rx="14" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '</g>' +
      '<text x="34" y="50" fill="var(--illustration-gray-12)" font-size="8.6" font-weight="600">预览</text>' +
      '<circle cx="128" cy="47" r="3" fill="var(--illustration-gray-09)" opacity=".55"/>' +
      // 类型分段控件
      '<rect x="34" y="60" width="96" height="22" rx="11" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.2"/>' +
      '<rect x="37" y="63" width="27" height="16" rx="8" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1"/>' +
      '<text x="50.5" y="73.5" fill="var(--illustration-gray-12)" font-size="6.7" font-weight="600" text-anchor="middle">主要</text>' +
      '<text x="74" y="73.5" fill="var(--illustration-gray-09)" font-size="6.7" text-anchor="middle">次要</text>' +
      '<text x="94" y="73.5" fill="var(--illustration-gray-09)" font-size="6.7" text-anchor="middle">文字</text>' +
      '<text x="115" y="73.5" fill="var(--illustration-gray-09)" font-size="6.7" text-anchor="middle">危险</text>' +
      // 预览舞台
      '<rect x="34" y="90" width="96" height="48" rx="10" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.2"/>' +
      '<rect x="53" y="102" width="58" height="24" rx="12" fill="var(--illustration-gray-12)"/>' +
      '<rect x="68" y="111" width="28" height="6" rx="3" fill="var(--illustration-gray-03)"/>' +
      // 下方控制项
      '<rect x="34" y="148" width="96" height="34" rx="9" fill="none" stroke="var(--illustration-gray-06)" stroke-width="1.2" stroke-dasharray="2.5 4"/>' +
      '<rect x="42" y="157" width="30" height="16" rx="8" fill="var(--illustration-gray-12)"/>' +
      '<circle cx="64" cy="165" r="5.5" fill="var(--illustration-gray-03)"/>' +
      '<rect x="80" y="161" width="38" height="7" rx="3.5" fill="var(--illustration-gray-09)" opacity=".4"/>' +
      // 中间同步箭头
      '<text x="168" y="95" fill="var(--illustration-gray-12)" opacity=".72" font-size="7.6" font-weight="600" text-anchor="middle">同步</text>' +
      '<path d="M150 116h30" stroke="var(--illustration-gray-09)" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="3 3.5"/>' +
      '<path d="M174 110l6.5 6-6.5 6" stroke="var(--illustration-gray-09)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="168" cy="158" r="13" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '<path d="M162 158a6 6 0 0 1 10.4-4.1M174 158a6 6 0 0 1-10.4 4.1" stroke="var(--illustration-gray-12)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M172.8 151.2v3.2h-3.2M163.2 164.8V161.6h3.2" stroke="var(--illustration-gray-12)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      // 右侧：源码编辑器
      '<g filter="url(#gcShadow2)">' +
      '<rect x="180" y="30" width="114" height="166" rx="14" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '</g>' +
      '<text x="194" y="50" fill="var(--illustration-gray-12)" font-size="8.6" font-weight="600">源码</text>' +
      '<rect x="236" y="40" width="22" height="14" rx="7" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1"/>' +
      '<text x="247" y="50" fill="var(--illustration-gray-09)" font-size="6.3" font-weight="600" text-anchor="middle">WXML</text>' +
      '<rect x="264" y="40" width="16" height="14" rx="7" fill="none" stroke="var(--illustration-gray-06)" stroke-width="1"/>' +
      '<text x="272" y="50" fill="var(--illustration-gray-09)" font-size="6.3" text-anchor="middle">JS</text>' +
      '<path d="M192 58h90" stroke="var(--illustration-gray-06)" stroke-width="1.1"/>' +
      // 真实代码行
      '<g font-family="ui-monospace, Consolas, monospace" font-size="7.3">' +
      '<text x="192" y="76" fill="var(--illustration-gray-09)">&lt;c-button</text>' +
      '<text x="200" y="90" fill="var(--illustration-gray-12)">type=<tspan fill="var(--illustration-gray-09)">"primary"</tspan></text>' +
      '<text x="200" y="104" fill="var(--illustration-gray-12)">size=<tspan fill="var(--illustration-gray-09)">"small"</tspan></text>' +
      '<text x="200" y="118" fill="var(--illustration-gray-09)">round</text>' +
      '<text x="192" y="132" fill="var(--illustration-gray-09)">&gt;</text>' +
      '<text x="200" y="146" fill="var(--illustration-gray-12)">主要按钮</text>' +
      '<text x="192" y="160" fill="var(--illustration-gray-09)">&lt;/c-button&gt;</text>' +
      '</g>' +
      '<path d="M192 176h64" stroke="var(--illustration-gray-03)" stroke-width="5" stroke-linecap="round"/>' +
      '</svg>',

    /* 3. WebGL 液态玻璃引擎：玻璃面板 + 透镜折射 + 滑块 + Dock + 共享材质 */
    glass: '<svg viewBox="0 0 312 236" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><filter id="gcShadow3" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".08"/></filter>' +
      '<clipPath id="gcLensClip"><circle cx="176" cy="96" r="31"/></clipPath></defs>' +
      // 玻璃面板（SurfaceRenderer）
      '<g filter="url(#gcShadow3)">' +
      '<rect x="52" y="42" width="190" height="104" rx="18" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.4"/>' +
      '</g>' +
      '<rect x="54" y="44" width="186" height="100" rx="16" stroke="var(--illustration-gray-03)" stroke-width="1.6"/>' +
      // 背景场景：山与湖面波纹
      '<path d="M64 118l34-30 22 18 26-26 38 38" stroke="var(--illustration-gray-06)" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M64 126c18-5 34-4 50 0s32 5 50 0 34-4 56 2" stroke="var(--illustration-gray-06)" stroke-width="1.1" opacity=".7"/>' +
      '<path d="M64 134c18-4 34-3 50 0s32 4 50 0 34-3 56 1" stroke="var(--illustration-gray-06)" stroke-width="1.1" opacity=".45"/>' +
      // 透镜：放大折射的山与波纹
      '<circle cx="176" cy="96" r="31" fill="var(--illustration-gray-03)"/>' +
      '<g clip-path="url(#gcLensClip)">' +
      '<path d="M150 112l20-18 13 11 15-16 20 21" stroke="var(--illustration-gray-12)" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M150 122c12-3 22-2 34 0s20 3 34 0" stroke="var(--illustration-gray-09)" stroke-width="1.4"/>' +
      '<path d="M150 130c12-2 22-1 34 0s20 2 34 0" stroke="var(--illustration-gray-09)" stroke-width="1.2" opacity=".7"/>' +
      '</g>' +
      // 色散双环
      '<circle cx="176" cy="96" r="31" stroke="var(--illustration-gray-09)" stroke-width="1.5"/>' +
      '<path d="M148 103a31 31 0 0 1 4-20" stroke="var(--illustration-gray-12)" stroke-width="1.7" stroke-linecap="round"/>' +
      '<path d="M204 88a31 31 0 0 1-4 21" stroke="var(--illustration-gray-06)" stroke-width="1.7" stroke-linecap="round"/>' +
      '<circle cx="176" cy="96" r="22" stroke="var(--illustration-gray-06)" stroke-width="1" stroke-dasharray="2 3" opacity=".8"/>' +
      // 面板高光
      '<path d="M70 56c12-6 28-8 44-7" stroke="var(--surface-overlay, #fff)" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>' +
      // 滑块（SliderRenderer）
      '<rect x="34" y="174" width="118" height="10" rx="5" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.2"/>' +
      '<rect x="34" y="174" width="72" height="10" rx="5" fill="var(--illustration-gray-12)"/>' +
      '<circle cx="106" cy="179" r="10" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-12)" stroke-width="1.7"/>' +
      '<circle cx="106" cy="179" r="3" fill="var(--illustration-gray-09)" opacity=".5"/>' +
      // Dock（DockRenderer）
      '<g filter="url(#gcShadow3)">' +
      '<rect x="170" y="162" width="112" height="34" rx="17" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '</g>' +
      '<circle cx="196" cy="179" r="11" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.1"/>' +
      '<path d="M192 183v-8l4-2.5 4 2.5v8h-2.6v-4h-2.8v4z" fill="var(--illustration-gray-12)"/>' +
      '<rect x="216" y="173" width="12" height="12" rx="3.5" stroke="var(--illustration-gray-09)" stroke-width="1.4"/>' +
      '<path d="M220 176h4M220 179h4M220 182h2.5" stroke="var(--illustration-gray-09)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<circle cx="248" cy="179" r="6" stroke="var(--illustration-gray-09)" stroke-width="1.4"/>' +
      '<path d="M248 175.5a3.5 3.5 0 0 0 0 7" fill="var(--illustration-gray-12)"/>' +
      '<circle cx="268" cy="175" r="1.6" fill="var(--illustration-gray-09)"/><circle cx="268" cy="183" r="1.6" fill="var(--illustration-gray-09)"/>' +
      // 标注
      '<g fill="var(--illustration-gray-12)" opacity=".72" font-size="7.8" font-weight="600">' +
      '<text x="10" y="29">面板 · SurfaceRenderer</text>' +
      '<text x="20" y="214">滑块 · SliderRenderer</text>' +
      '<text x="306" y="214" text-anchor="end">导航 · DockRenderer</text>' +
      '</g>' +
      '<text x="306" y="29" text-anchor="end" fill="var(--illustration-gray-12)" opacity=".72" font-size="7.8" font-weight="600">材质 · <tspan font-family="ui-monospace, Consolas, monospace" font-weight="400">material.js</tspan></text>' +
      '<path d="M96 34l20-1M28 206l24-14M216 206l-1-10M230 34l22-1" stroke="var(--illustration-gray-06)" stroke-width="1" stroke-dasharray="2 4" stroke-linecap="round"/>' +
      '</svg>',

    /* 4. 零依赖令牌系统：tokens.mjs → 119 个 CSS 变量 → 浅色 / 深色主题 */
    tokens: '<svg viewBox="0 0 312 236" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><filter id="gcShadow4" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".08"/></filter></defs>' +
      // 顶部文件
      '<g filter="url(#gcShadow4)">' +
      '<rect x="100" y="14" width="112" height="30" rx="9" fill="var(--surface-overlay, #fff)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '</g>' +
      '<path d="M115 24l-4 5 4 5M122 24l4 5-4 5M119.5 21l-2 16" stroke="var(--illustration-gray-09)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="132" y="33" fill="var(--illustration-gray-12)" font-size="8.2" font-weight="600" font-family="ui-monospace, Consolas, monospace">tokens.mjs</text>' +
      // 连接线
      '<path d="M156 44v14" stroke="var(--illustration-gray-09)" stroke-width="1.3" stroke-linecap="round"/>' +
      // 119 变量面板
      '<rect x="64" y="58" width="184" height="42" rx="14" fill="var(--illustration-gray-03)" stroke="var(--illustration-gray-06)" stroke-width="1.3"/>' +
      '<circle cx="82" cy="79" r="6" fill="var(--illustration-gray-12)"/>' +
      '<rect x="93" y="73" width="12" height="12" rx="4" fill="none" stroke="var(--illustration-gray-09)" stroke-width="1.4"/>' +
      '<circle cx="115" cy="79" r="6" stroke="var(--illustration-gray-09)" stroke-width="1.4" stroke-dasharray="2 2"/>' +
      '<text x="132" y="77" fill="var(--illustration-gray-12)" font-size="9" font-weight="600">119 个 CSS 变量</text>' +
      '<text x="132" y="90" fill="var(--illustration-gray-12)" opacity=".55" font-size="6.6">color · radius · blur · motion</text>' +
      // 分支箭头
      '<path d="M156 100v10M88 126v-16h136v16M88 110h68M224 110h-68" stroke="var(--illustration-gray-09)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M84.5 122l3.5 4 3.5-4M220.5 122l3.5 4 3.5-4" stroke="var(--illustration-gray-09)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      // 浅色主题卡
      '<g filter="url(#gcShadow4)">' +
      '<rect x="26" y="126" width="124" height="88" rx="13" fill="#ffffff" stroke="#d9dde6" stroke-width="1.3"/>' +
      '</g>' +
      '<circle cx="128" cy="146" r="7" stroke="#7e8594" stroke-width="1.3"/>' +
      '<path d="M128 135v-2.5M128 159.5V157M117 146h-2.5M141.5 146H139M120.3 138.3l-1.8-1.8M137.5 155.5l-1.8-1.8M135.7 138.3l1.8-1.8M118.5 155.5l1.8-1.8" stroke="#7e8594" stroke-width="1.2" stroke-linecap="round"/>' +
      '<rect x="40" y="142" width="46" height="20" rx="10" fill="#14161a"/>' +
      '<rect x="52" y="149" width="22" height="6" rx="3" fill="#ffffff"/>' +
      '<rect x="40" y="172" width="70" height="6" rx="3" fill="#7e8594" opacity=".5"/>' +
      '<rect x="40" y="184" width="46" height="6" rx="3" fill="#7e8594" opacity=".3"/>' +
      '<text x="40" y="204" fill="#525866" font-size="7.8" font-weight="600">浅色主题</text>' +
      // 深色主题卡（反色）
      '<rect x="162" y="126" width="124" height="88" rx="13" fill="#14161a" stroke="#2a2e38" stroke-width="1.3"/>' +
      '<path d="M264 140a7 7 0 1 1-6.5-9.5 8.4 8.4 0 1 0 6.5 9.5z" fill="#f2f4f8"/>' +
      '<rect x="176" y="142" width="46" height="20" rx="10" fill="#f2f4f8"/>' +
      '<rect x="188" y="149" width="22" height="6" rx="3" fill="#14161a"/>' +
      '<rect x="176" y="172" width="70" height="6" rx="3" fill="#f2f4f8" opacity=".55"/>' +
      '<rect x="176" y="184" width="46" height="6" rx="3" fill="#f2f4f8" opacity=".32"/>' +
      '<text x="176" y="204" fill="#f2f4f8" font-size="7.8" font-weight="600">深色主题</text>' +
      '</svg>',
  };

  /* ---------------- 图标 ---------------- */
  var logoSvg = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3.6c1 4.9 3.3 7.2 8.2 8.2-4.9 1-7.2 3.3-8.2 8.2-1-4.9-3.3-7.2-8.2-8.2 4.9-1 7.2-3.3 8.2-8.2Z" fill="currentColor"/></svg>';
  var themeIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 21L20.9 12.1M12 15.7L18.3 9.4M12 10.2L15.7 6.5M12 3v18"/></svg>';
  var arrowSvg = function (dir) {
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (dir === 'prev' ? '<path d="M15 6l-6 6 6 6"/>' : '<path d="M9 6l6 6-6 6"/>') + '</svg>';
  };
  var brandLockup = '<span class="gc-brand" aria-label="Cell UI">' +
    '<span class="gc-brand__mark" aria-hidden="true">' + logoSvg + '</span>' +
    '<span class="gc-brand__name">Cell UI</span></span>';

  /* ---------------- 页面模板 ---------------- */
  function renderMarkup() {
    var life = LANDING.lifecycle;
    var prod = LANDING.productivity;
    var bound = LANDING.boundary;

    var lifeTabs = life.tabs.map(function (t, i) {
      return '<button class="gc-life-tab" id="gc-life-tab-' + t.id + '" type="button" role="tab" aria-controls="gc-life-panel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-life-index="' + i + '">' +
        '<span class="gc-life-tab__icon" aria-hidden="true">' + ICON(t.icon) + '</span>' +
        '<span class="gc-life-tab__copy"><span class="gc-life-tab__title">' + H.esc(t.title) + '</span>' +
        '<span class="gc-life-tab__description" aria-hidden="true" data-visible="' + (i === 0) + '"><span class="gc-life-tab__description-inner">' + H.esc(t.desc) + '</span></span></span></button>';
    }).join('');
    var lifeSlides = life.tabs.map(function (t, i) {
      return '<div class="gc-life-slide' + (i === 0 ? ' is-active' : '') + '" data-life-slide="' + i + '">' +
        '<img class="gc-img-light" src="' + t.media + '-light.jpg" alt="' + H.esc(t.title) + '演示截图" loading="' + (i === 0 ? 'eager' : 'lazy') + '" decoding="async" />' +
        '<img class="gc-img-dark" src="' + t.media + '-dark.jpg" alt="' + H.esc(t.title) + '演示截图（深色）" loading="' + (i === 0 ? 'eager' : 'lazy') + '" decoding="async" />' +
        '</div>';
    }).join('');

    var prodCards = prod.cards.map(function (c) {
      var art = ART[c.art] || '';
      var artBlur = art.replace(/<text[\s\S]*?<\/text>/g, '');
      return '<article class="gc-productivity-card gc-productivity-card--' + c.size + '">' +
        '<div class="gc-productivity-card__copy"><h3>' + H.esc(c.title) + '</h3><p>' + H.esc(c.desc) + '</p></div>' +
        '<div class="gc-productivity-card__media-fade" aria-hidden="true">' +
          '<span class="gc-productivity-card__media-blur">' + artBlur + '</span>' +
          '<span class="gc-productivity-card__media-image">' + art + '</span>' +
          '<span class="gc-productivity-card__media-wash"></span>' +
        '</div></article>';
    }).join('');

    var boundTabs = bound.tabs.map(function (t, i) {
      return '<button class="gc-boundary-tab" id="gc-boundary-tab-' + t.id + '" type="button" role="tab" aria-controls="gc-boundary-panel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-bound-index="' + i + '">' +
        '<span class="gc-boundary-tab__title">' + H.esc(t.title) + '</span>' +
        '<span class="gc-boundary-tab__description">' + H.esc(t.desc) + '</span></button>';
    }).join('');
    var boundSlides = bound.tabs.map(function (t, i) {
      return '<div class="gc-boundary__foreground-wrap' + (i === 0 ? ' is-active' : '') + '" data-bound-slide="' + i + '">' +
        '<img class="gc-boundary__foreground gc-img-light" src="' + t.media + '-light.jpg" alt="" loading="' + (i === 0 ? 'eager' : 'lazy') + '" decoding="async" />' +
        '<img class="gc-boundary__foreground gc-img-dark" src="' + t.media + '-dark.jpg" alt="" loading="' + (i === 0 ? 'eager' : 'lazy') + '" decoding="async" />' +
        '</div>';
    }).join('');

    return '<div class="gc-page">' +
      '<header class="gc-header" data-scrolled="false">' +
        '<div class="gc-container gc-header__inner">' +
          '<a class="gc-header__brand" href="#top" aria-label="返回页面顶部">' + brandLockup + '</a>' +
          '<div class="gc-header__actions">' +
            '<a class="gc-header__link" href="#/c/button">组件文档</a>' +
            '<button class="gc-theme-toggle" type="button" aria-label="切换深浅主题" title="切换深浅主题">' + themeIconSvg + '</button>' +
            '<a class="gc-button gc-button--primary gc-header__cta" href="#/c/button">浏览组件</a>' +
          '</div>' +
        '</div>' +
      '</header>' +

      '<section class="gc-hero" id="top" aria-labelledby="gc-hero-title">' +
        '<div class="gc-hero__field">' +
          '<div class="gc-hero__ascii-layer" aria-hidden="true"><canvas class="gc-ascii-fluid" data-logo="off" aria-hidden="true"></canvas></div>' +
          '<span class="sr-only">Cell UI 品牌标志</span>' +
        '</div>' +
        '<div class="gc-hero__art" aria-hidden="true"><img src="assets/3d/hero-kit.webp" alt="" width="1500" height="1250" decoding="async" /></div>' +
        '<div class="gc-container gc-hero__content">' +
          '<h1 id="gc-hero-title"><span>Cell UI</span><span>——微信小程序 Liquid Glass 组件库</span></h1>' +
          '<p>' + H.esc(LANDING.hero.description) + '</p>' +
          '<div class="gc-hero__actions">' +
            '<a class="gc-button gc-button--primary" href="#/c/button">浏览组件</a>' +
            '<a class="gc-button gc-button--secondary" href="https://github.com/NJHTR/Cell" target="_blank" rel="noopener">GitHub 源码 ↗</a>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="gc-lab" id="lab" aria-labelledby="gc-lab-title">' +
        '<div class="gc-lab__sticky">' +
          '<div class="gc-lab__intro gc-section-intro">' +
            '<span class="gc-lab__eyebrow">Interactive 3D · Blender × Three.js</span>' +
            '<h2 class="gc-section-heading" id="gc-lab-title">把液态玻璃，拆开来看</h2>' +
            '<p class="gc-section-description">滚动拆解、拖动旋转、点击任意部件放大——由 Blender 建模的 Cell UI 液态玻璃资产，现在运行在你的浏览器里。</p>' +
          '</div>' +
          '<div class="gc-lab__stage">' +
            '<img class="gc-lab__poster" src="assets/3d/hero-kit.webp" alt="" width="1500" height="1250" loading="lazy" decoding="async" />' +
            '<canvas class="gc-lab__canvas" aria-label="Cell UI 液态玻璃 3D 互动拆解演示"></canvas>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="gc-lifecycle" aria-labelledby="gc-lifecycle-title">' +
        '<div class="gc-container">' +
          '<div class="gc-section-intro"><h2 class="gc-section-heading" id="gc-lifecycle-title">' + H.esc(life.title) + '</h2>' +
          '<p class="gc-section-description">' + H.esc(life.description) + '</p></div>' +
          '<div class="gc-lifecycle__showcase">' +
            '<div class="gc-lifecycle__rail">' +
              '<div class="gc-lifecycle__tabs" role="tablist" aria-label="Cell UI 能力">' + lifeTabs + '</div>' +
              '<div class="gc-lifecycle__navigation">' +
                '<button class="gc-lifecycle__arrow" type="button" data-life-prev aria-label="上一项">' + arrowSvg('prev') + '</button>' +
                '<button class="gc-lifecycle__arrow" type="button" data-life-next aria-label="下一项">' + arrowSvg('next') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="gc-lifecycle__media" id="gc-life-panel" role="tabpanel">' + lifeSlides + '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="gc-productivity" aria-labelledby="gc-productivity-title">' +
        '<div class="gc-container">' +
          '<div class="gc-section-intro"><h2 class="gc-section-heading" id="gc-productivity-title">' + H.esc(prod.title) + '</h2>' +
          '<p class="gc-section-description">' + H.esc(prod.description) + '</p></div>' +
          '<div class="gc-productivity__grid">' + prodCards + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="gc-boundary" aria-labelledby="gc-boundary-title">' +
        '<div class="gc-container">' +
          '<div class="gc-section-intro"><h2 class="gc-section-heading" id="gc-boundary-title">' + H.esc(bound.title) + '</h2>' +
          '<p class="gc-section-description gc-boundary__description">' + H.esc(bound.description) + '</p></div>' +
          '<div class="gc-boundary__content">' +
            '<div class="gc-boundary__stage" id="gc-boundary-panel" role="tabpanel" aria-live="polite">' +
              '<img class="gc-boundary__background gc-img-light" src="assets/landing/stage-bg-light.svg" alt="" loading="lazy" decoding="async" />' +
              '<img class="gc-boundary__background gc-img-dark" src="assets/landing/stage-bg-dark.svg" alt="" loading="lazy" decoding="async" />' +
              '<span class="gc-boundary__background-scrim" aria-hidden="true"></span>' +
              boundSlides +
            '</div>' +
            '<div class="gc-boundary__tabs" role="tablist" aria-label="Cell UI 业务结果">' + boundTabs + '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<section class="gc-bottom-cta" id="start" aria-labelledby="gc-cta-title">' +
        '<div class="gc-bottom-cta__field" aria-hidden="true"><canvas class="gc-ascii-ripple" aria-hidden="true"></canvas></div>' +
        '<div class="gc-container gc-bottom-cta__content">' +
          '<img class="gc-cta__art" src="assets/3d/cta-emblem.webp" alt="" width="900" height="900" loading="lazy" decoding="async" />' +
          '<h2 id="gc-cta-title">' + H.esc(LANDING.cta.title) + '</h2>' +
          '<p>' + H.esc(LANDING.cta.description) + '</p>' +
          '<a class="gc-button gc-button--primary" href="#/c/button">浏览组件</a>' +
        '</div>' +
      '</section>' +

      '<footer class="gc-footer">' +
        '<div class="gc-container gc-footer__legal">' +
          brandLockup +
          '<p>© 2026 Cell UI. MIT License.</p>' +
          '<div class="gc-footer__meta"><span class="gc-footer__separator" aria-hidden="true">｜</span>' +
          '<a href="https://github.com/NJHTR/Cell" target="_blank" rel="noopener">GitHub · NJHTR/Cell</a></div>' +
        '</div>' +
      '</footer>' +
    '</div>';
  }

  /* ============================================================
   * ASCII 引擎（忠实复刻 GoodCrew 的算法结构）
   * ============================================================ */
  function clamp(v, lo, hi) { return Math.min(hi === undefined ? 1 : hi, Math.max(lo === undefined ? 0 : lo, v)); }
  function smooth(t) { t = clamp(t); return t * t * (3 - 2 * t); }

  function hash3(x, y, z) {
    var r = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
    r = Math.imul(r ^ (r >>> 13), 1274126177);
    return ((r ^ (r >>> 16)) >>> 0) / 4294967295;
  }
  function noise3(x, y, z) {
    var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    var tx = smooth(x - xi), ty = smooth(y - yi), tz = smooth(z - zi);
    var l = function (a, b, t) { return a + (b - a) * t; };
    return l(
      l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), tx), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), tx), ty),
      l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), tx), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), tx), ty),
      tz
    );
  }
  function rng32(seed) {
    var t = seed >>> 0;
    return function () {
      t += 1831565813;
      var e = t;
      e = Math.imul(e ^ (e >>> 15), e | 1);
      e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
      return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 调色板：字形阶梯 → 颜色 / 透明度（accent → muted，共 14 级） */
  function parseHex(hex) {
    var t = String(hex).trim().replace('#', '');
    if (t.length === 3) t = t.split('').map(function (c) { return c + c; }).join('');
    return [0, 2, 4].map(function (i) { return parseInt(t.slice(i, i + 2), 16); });
  }
  function makeGlyphPalette(accentHex, mutedHex, maxAlpha, minAlpha) {
    var a = parseHex(accentHex), m = parseHex(mutedHex);
    return GLYPHS.map(function (g, i) {
      var o = 1 - i / (GLYPHS.length - 1);
      var color = 'rgb(' + m.map(function (c, k) { return Math.round(c + (a[k] - c) * o); }).join(', ') + ')';
      return { glyph: g, color: color, opacity: g === ' ' ? 0 : minAlpha + (maxAlpha - minAlpha) * Math.pow(o, 1.2), brandWeight: o };
    });
  }

  /* 字形图集：每行一种颜色（rows 模式）或每个字形一种颜色（glyphs 模式） */
  function makeAtlas(colors, dpr, opts) {
    opts = opts || {};
    var fontSize = opts.fontSize || 9;
    var cellSize = opts.cellSize || 12;
    var font = '400 ' + fontSize + 'px "Cell ASCII Mono", ui-monospace, SFMono-Regular, Consolas, monospace';
    var rows = opts.mode === 'rows' ? Math.max(1, colors.length) : 1;
    var c = document.createElement('canvas');
    var u = Math.round(cellSize * dpr);
    var d = u / cellSize;
    c.width = u * GLYPHS.length;
    c.height = u * rows;
    var ctx = c.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var r = 0; r < rows; r++) {
      for (var i = 0; i < GLYPHS.length; i++) {
        ctx.fillStyle = opts.mode === 'rows' ? (colors[r] || colors[0] || 'transparent') : (colors[i] || colors[0] || 'transparent');
        ctx.fillText(GLYPHS[i], i * cellSize + cellSize / 2, r * cellSize + cellSize / 2);
      }
    }
    return { canvas: c, cellSize: cellSize, dpr: dpr, rowCount: rows };
  }
  function drawGlyph(ctx, atlas, glyph, row, x, y, scale) {
    if (!atlas) return;
    var gi = Math.max(0, GLYPHS.indexOf(glyph));
    var rr = Math.min(atlas.rowCount - 1, Math.max(0, row));
    var srcSize = Math.round(atlas.cellSize * atlas.dpr);
    var sx = gi * srcSize, sy = rr * srcSize;
    var size = atlas.cellSize * (scale || 1);
    var dx = Math.round((x - size / 2) * atlas.dpr) / atlas.dpr;
    var dy = Math.round((y - size / 2) * atlas.dpr) / atlas.dpr;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(atlas.canvas, sx, sy, srcSize, srcSize, dx, dy, size, size);
  }

  function glyphIndexFor(brightness, dither) {
    return Math.round((1 - clamp(brightness + (dither || 0))) * (GLYPHS.length - 1));
  }
  function tileStep(t, phase) {
    var n = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
    return Math.floor((t + n * 50) / 50);
  }

  /* ---------------- 首屏：ASCII 流体 + 品牌标志 + 指针涟漪 ---------------- */
  function mountHeroFluid(canvas, container) {
    var ctx = canvas.getContext('2d');
    if (!ctx || !container) return function () {};
    var W = 0, H = 0, dpr = 1, cells = [], bodyMask = new Uint8Array(0), stepCache = new Int32Array(0), glyphCache = new Uint8Array(0);
    var atlas = null, logo = null, logoImg = new Image(), logoReady = false, destroyed = false;
    var state = 'rest', stateStart = 0, clock = 0, prevNow = null, raf = 0;
    var running = true, visible = true, pageVisible = !document.hidden;
    var samples = [], pointerTrack = null;
    var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    var reduced = mqReduce.matches;
    var interactive = mqFine.matches && !reduced;

    function gridFor(w, h) {
      var rnd = rng32(Math.imul(Math.round(w), 73856093) ^ Math.imul(Math.round(h), 19349663));
      var out = [];
      for (var y = 5.5; y < h - 5.5; y += 11) {
        for (var x = 5; x < w - 5; x += 10) {
          if (rnd() < 0.05) continue;
          out.push({
            baseX: x + (rnd() - 0.5) * 2.4,
            baseY: y + (rnd() - 0.5) * 2.64,
            phase: rnd() * Math.PI * 2,
            dither: (rnd() * 2 - 1) * 0.035,
          });
        }
      }
      return out;
    }

    function buildAtlas() {
      var cs = getComputedStyle(canvas);
      var colors = HERO_PALETTE_VARS.map(function (v) { return cs.getPropertyValue(v).trim(); });
      if (!colors[0]) colors = ['#dbeafe', '#bfdbfe', '#93c5fd', '#2563eb', '#1d4ed8'];
      atlas = makeAtlas(colors, dpr, { fontSize: 9, cellSize: 12, mode: 'rows' });
    }

    /* 读取品牌标志：采样成 body / outline 两层遮罩（与 GoodCrew 相同方式） */
    function buildLogo() {
      if (!logoReady || !cells.length) return null;
      var cols = Math.max(1, Math.ceil(W / 10)), rows = Math.max(1, Math.ceil(H / 11));
      var off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      var c2 = off.getContext('2d', { willReadFrequently: true });
      if (!c2) return null;
      var iw = logoImg.naturalWidth || logoImg.width || 1, ih = logoImg.naturalHeight || logoImg.height || 1;
      var rowsH = (W < 600 ? 169.5 : 300) / 11;
      var rowsW = (iw / ih) * rowsH;
      var cx = cols / 2, cy = rows * 0.32;
      c2.clearRect(0, 0, cols, rows);
      c2.drawImage(logoImg, cx - rowsW / 2, cy - rowsH / 2, rowsW, rowsH);
      var data = c2.getImageData(0, 0, cols, rows).data;
      var body = new Float32Array(cols * rows);
      for (var i = 0; i < body.length; i++) {
        var o = i * 4;
        var a = clamp((data[o + 3] || 0) / 255);
        var lum = ((data[o] || 0) * 0.2126 + (data[o + 1] || 0) * 0.7152 + (data[o + 2] || 0) * 0.0722) / 255;
        body[i] = (a >= 0.08 && lum <= 0.5) ? a : 0;
      }
      var outline = new Float32Array(body.length);
      for (var yy = 0; yy < rows; yy++) {
        for (var xx = 0; xx < cols; xx++) {
          var idx = yy * cols + xx;
          if (body[idx] > 0) continue;
          var hit = 0;
          for (var oy = -2; oy <= 2 && !hit; oy++) {
            for (var ox = -2; ox <= 2; ox++) {
              var nx = xx + ox, ny = yy + oy;
              if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && body[ny * cols + nx] > 0) { hit = 1; break; }
            }
          }
          outline[idx] = hit;
        }
      }
      var bodyC = new Float32Array(cells.length), outlineC = new Float32Array(cells.length);
      cells.forEach(function (cell, k) {
        var gx = Math.max(0, Math.min(cols - 1, Math.round((cell.baseX - 5) / 10)));
        var gy = Math.max(0, Math.min(rows - 1, Math.round((cell.baseY - 5.5) / 11)));
        var gi = gy * cols + gx;
        bodyC[k] = body[gi] || 0;
        outlineC[k] = outline[gi] || 0;
      });
      return {
        body: bodyC,
        outline: outlineC,
        centerX: cx * 10,
        centerY: cy * 11,
        maximumDistance: Math.hypot((rowsW / 2 + 2) * 10, (rowsH / 2 + 2) * 12),
      };
    }

    function resize() {
      var rect = container.getBoundingClientRect();
      var w = Math.max(1, Math.round(rect.width));
      var h = Math.max(1, Math.round(rect.height));
      var d = Math.min(window.devicePixelRatio || 1, 2);
      if (w === W && h === H && d === dpr && cells.length && atlas) return false;
      W = w; H = h; dpr = d;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = gridFor(W, H);
      bodyMask = new Uint8Array(cells.length);
      stepCache = new Int32Array(cells.length).fill(-1);
      glyphCache = new Uint8Array(cells.length);
      samples = [];
      pointerTrack = null;
      buildAtlas();
      logo = buildLogo();
      return true;
    }

    /* 流体底纹：三层 3D value noise 叠加，缓慢流动（复刻 GoodCrew xe） */
    function fluidAt(nx, ny, t, phase) {
      var tt = phase / (Math.PI * 2);
      var a = t * 0.17, b = t * -0.11;
      var s = (noise3(nx * 2.1 + a + 7.4, ny * 2.5 + b, 2 + tt * 0.03) - 0.5) * 0.72;
      var c = (noise3(nx * 2.4 - b, ny * 2.05 + a + 11.2, 7 + tt * 0.03) - 0.5) * 0.72;
      var l = noise3(nx * 3.05 + s + t * 0.22 + tt * 0.04, ny * 2.6 + c - t * 0.14, 13);
      var u = noise3(nx * 7.8 - c - t * 0.31 + 17.3, ny * 6.4 + s + t * 0.2 + tt * 0.06, 23);
      return clamp(0.06 + smooth((l * 0.78 + u * 0.22 - 0.18) / 0.7) * 0.56, 0.06, 0.62);
    }
    function fieldBrightness(v) {
      var t = 0.04 + smooth(clamp((v - 0.06) / 0.56)) * 0.92;
      return v <= 0.62 ? t : 0.96 + smooth((v - 0.62) / 0.38) * 0.04;
    }
    function edgeFade(x, y, w, h) {
      var ex = Math.min(x / w, 1 - x / w), ey = Math.min(y / h, 1 - y / h);
      return smooth(Math.min(ex / 0.16, ey / 0.18));
    }
    function alphaCombine(density, fade, breathe) { return clamp((0.86 + clamp(density) * 0.14) * clamp(fade) * (0.94 + clamp(breathe) * 0.06)); }

    /* 指针涟漪：采样轨迹 → 650ms 内的高斯衰减波纹 */
    function makeTrack(x, y, t) { return { anchorX: x, anchorY: y, latestX: x, latestY: y, lastBatchAt: t }; }
    function sampleMove(track, x, y, now) {
      var moved = Math.hypot(x - track.anchorX, y - track.anchorY);
      var dt = now - track.lastBatchAt;
      if (moved < 2 || dt < 24) { track.latestX = x; track.latestY = y; return []; }
      var speed = Math.max(0, moved / Math.max(1, dt) * 1000);
      var strength = Math.min(1, 0.65 + speed / 2000 * 0.35);
      var n = Math.max(1, Math.ceil(moved / 12));
      var out = [];
      for (var i = 0; i < n; i++) {
        var k = Math.min(moved, (i + 1) * 12) / moved;
        out.push({ x: track.anchorX + (x - track.anchorX) * k, y: track.anchorY + (y - track.anchorY) * k, createdAt: now, strength: strength });
      }
      track.anchorX = x; track.anchorY = y; track.latestX = x; track.latestY = y; track.lastBatchAt = now;
      return out.slice(-18);
    }
    function pruneSamples(now) {
      samples = samples.filter(function (s) { return now - s.createdAt < 650; });
    }
    function rippleAt(x, y, now) {
      var out = 0;
      for (var i = 0; i < samples.length; i++) {
        var s = samples[i];
        var age = now - s.createdAt;
        if (age < 0 || age >= 650) continue;
        var d = Math.hypot(x - s.x, y - s.y);
        if (d >= 110) continue;
        var fade = Math.pow(1 - age / 650, 2);
        var gauss = Math.exp(-(d * d) / (2 * 50.6 * 50.6));
        out = Math.max(out, gauss * fade * s.strength);
      }
      return out;
    }

    /* 标志出现 / 停留 / 消失的径向波（复刻 GoodCrew Ne） */
    function logoWeight(st, u, dist, wave) {
      if (st === 'rest') return 0;
      if (st === 'hold') {
        var e = clamp(u);
        return 1 - Math.pow(Math.sin(Math.PI * e), 2) * ((clamp(wave, -1, 1) + 1) / 2) * 0.04;
      }
      var band = 0.15, a = clamp(u);
      var o = st === 'reveal' ? -0.33 + a * 1.66 : 1.33 - a * 1.66;
      var s = dist + clamp(wave, -1, 1) * 0.1;
      return smooth((o + band - s) / (band * 2));
    }
    function advanceState(c) {
      var t = c - stateStart;
      while (t >= HERO_STATES[state]) {
        stateStart += HERO_STATES[state];
        state = HERO_NEXT[state];
        t = c - stateStart;
      }
      return clamp(t / HERO_STATES[state]);
    }

    function frame(now, still) {
      ctx.clearRect(0, 0, W, H);
      var t = still ? 0.35 : now / 1000;
      var st = still ? 'hold' : state;
      var u = still ? 0.5 : advanceState(clock);
      if (!still) pruneSamples(now);
      for (var i = 0; i < cells.length; i++) {
        var cell = cells[i];
        var nx = cell.baseX / W, ny = cell.baseY / H;
        var ripple = still ? 0 : rippleAt(cell.baseX, cell.baseY, now);
        var f = Math.max(fluidAt(nx, ny, t, cell.phase), ripple);
        var ly = 0, lb = 0, lw = 0;
        if (logo) {
          var dist = Math.hypot(cell.baseX - logo.centerX, cell.baseY - logo.centerY) / logo.maximumDistance;
          lw = logoWeight(st, u, dist, Math.sin(cell.phase + t * 0.7));
          ly = (logo.body[i] || 0) * lw;
          lb = (logo.outline[i] || 0) * lw;
        }
        var bright = Math.max(fieldBrightness(f), ly, lb * 0.34);
        var step = tileStep(still ? 0 : now, cell.phase);
        if (still || stepCache[i] !== step) {
          glyphCache[i] = Math.max(0, Math.min(GLYPHS.length - 2, glyphIndexFor(bright, cell.dither)));
          stepCache[i] = step;
        }
        var glyph = GLYPHS[glyphCache[i]];
        if (glyph === ' ') continue;
        var row;
        if (ly >= 0.12) row = 4;
        else if (lb >= 0.06) row = 0;
        else if (f >= 0.56) row = 3;
        else if (f >= 0.32) row = 2;
        else row = f >= 0.16 ? 1 : 0;
        var fade = edgeFade(cell.baseX, cell.baseY, W, H);
        var breathe = 0.82 + Math.sin(t * 0.54 + cell.phase + cell.baseX * 0.007) * 0.18;
        ctx.globalAlpha = Math.max(alphaCombine(bright, fade, breathe), ly * fade, lb * fade * 0.68);
        drawGlyph(ctx, atlas, glyph, row, cell.baseX, cell.baseY, 1);
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (destroyed || !running || !visible || !pageVisible || reduced) { prevNow = null; return; }
      if (prevNow === null) prevNow = now;
      var dt = Math.min(100, Math.max(0, now - prevNow));
      prevNow = now;
      clock += dt;
      frame(now, false);
      raf = requestAnimationFrame(loop);
    }
    function start() {
      cancelAnimationFrame(raf);
      if (destroyed) return;
      if (reduced) { frame(performance.now(), true); return; }
      if (!running || !visible || !pageVisible) return;
      prevNow = null;
      raf = requestAnimationFrame(loop);
    }
    function stop() { cancelAnimationFrame(raf); }

    var ro = new ResizeObserver(function () {
      if (!running) return;
      if (resize()) start();
    });
    var io = new IntersectionObserver(function (entries) {
      visible = !!(entries[0] && entries[0].isIntersecting);
      if (!visible) stop(); else { resize(); start(); }
    }, { rootMargin: '120px 0px', threshold: 0.01 });
    var mo = new MutationObserver(function () {
      if (!running) return;
      buildAtlas();
      if (reduced) frame(performance.now(), true);
    });

    function localPoint(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function onEnter(e) {
      if (reduced) return;
      var p = localPoint(e);
      pointerTrack = makeTrack(p.x, p.y, performance.now());
    }
    function onMove(e) {
      if (reduced) return;
      var p = localPoint(e), now = performance.now();
      if (!pointerTrack) { pointerTrack = makeTrack(p.x, p.y, now); return; }
      var fresh = sampleMove(pointerTrack, p.x, p.y, now);
      if (fresh.length) samples = samples.concat(fresh).slice(-18);
    }
    function onLeave() { pointerTrack = null; }
    function onVis() {
      pageVisible = !document.hidden;
      if (!pageVisible) stop(); else { resize(); start(); }
    }
    function onReduceChange(e) {
      reduced = e.matches;
      interactive = mqFine.matches && !reduced;
      samples = []; pointerTrack = null;
      start();
    }
    function onFineChange(e) {
      interactive = e.matches && !reduced;
    }

    ro.observe(container);
    io.observe(canvas);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    if (interactive) {
      container.addEventListener('pointerenter', onEnter);
      container.addEventListener('pointermove', onMove, { passive: true });
      container.addEventListener('pointerleave', onLeave);
    }
    document.addEventListener('visibilitychange', onVis);
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduceChange);
    if (mqFine.addEventListener) mqFine.addEventListener('change', onFineChange);

    var logoUrl = canvas.dataset.logo === 'off' ? '' : HERO_LOGO;
    logoImg.onload = function () { logoReady = true; if (running) { logo = buildLogo(); start(); } };
    logoImg.onerror = function () { logoReady = false; logo = null; };
    if (logoUrl) logoImg.src = logoUrl;

    running = true;
    resize();
    start();

    return function cleanup() {
      destroyed = true;
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      if (interactive) {
        container.removeEventListener('pointerenter', onEnter);
        container.removeEventListener('pointermove', onMove);
        container.removeEventListener('pointerleave', onLeave);
      }
      document.removeEventListener('visibilitychange', onVis);
      if (mqReduce.removeEventListener) mqReduce.removeEventListener('change', onReduceChange);
      if (mqFine.removeEventListener) mqFine.removeEventListener('change', onFineChange);
      logoImg.onload = null;
      logoImg.onerror = null;
    };
  }

  /* ---------------- 底部 CTA：ASCII 涟漪 ---------------- */
  function mountRipple(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return function () {};
    var W = 0, H = 0, dpr = 1, pts = [], atlas = null, palette = null;
    var raf = 0, destroyed = false, visible = true, pageVisible = !document.hidden, running = true;
    var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var reduced = mqReduce.matches;
    var gridPulse = function (a, b) {
      if (a === b) return 1;
      var d = Math.abs(a - b);
      return Math.min(d, 1 - d);
    };
    var gauss = function (x, s) { return Math.exp(-(x * x) / (2 * s * s)); };

    function makePoints(w, h) {
      var cx = w / 2, cy = h * 0.46;
      var maxD = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
      var out = [];
      for (var y = 5.5; y < h - 5.5; y += 11) {
        for (var x = 5; x < w - 5; x += 10) {
          if (Math.random() < 0.05) continue;
          var px = x + (Math.random() - 0.5) * 2.4;
          var py = y + (Math.random() - 0.5) * 2.64;
          var dx = px - cx, dy = py - cy;
          var d = Math.max(1, Math.hypot(dx, dy));
          out.push({
            x: px, y: py,
            phase: Math.random() * Math.PI * 2,
            char: GLYPHS[Math.floor(Math.random() * GLYPHS.length)] || '.',
            alpha: 0.045 + Math.random() * 0.075,
            radialDistance: d / maxD,
            radialX: dx / d, radialY: dy / d,
          });
        }
      }
      return out;
    }
    function buildPalette() {
      var cs = getComputedStyle(canvas);
      var accent = cs.getPropertyValue('--accent-default').trim() || '#2563eb';
      var muted = cs.getPropertyValue('--foreground-muted').trim() || '#7e8594';
      if (accent.indexOf('#') !== 0) accent = '#2563eb';
      if (muted.indexOf('#') !== 0) muted = '#7e8594';
      palette = makeGlyphPalette(accent, muted, 0.66, 0.04);
      atlas = makeAtlas(palette.map(function (p) { return p.color; }), dpr, { fontSize: 9, cellSize: 12, mode: 'glyphs' });
    }
    /* 双环扫光：从中心向外扩散的两道波峰 */
    function ringIntensity(dist, t) {
      var n1 = ((0.04 + t * 0.08) % 1 + 1) % 1;
      var n2 = (n1 + 0.48) % 1;
      var a = gauss(gridPulse(dist, n1), 0.115);
      var b = gauss(gridPulse(dist, n2), 0.115) * 0.92;
      return Math.min(1, Math.max(a, b));
    }
    function rippleDensity(dist, t, dither) {
      return clamp(0.05 + ringIntensity(dist, t) * 0.95 + dither);
    }
    function edgeMask(x, y, w, h) {
      var ex = Math.min(x / w, 1 - x / w), ey = Math.min(y / h, 1 - y / h);
      return smooth(Math.min(ex / 0.19, ey / 0.24));
    }
    function resize() {
      var r = canvas.parentElement.getBoundingClientRect();
      var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      var d = Math.min(window.devicePixelRatio || 1, 2);
      if (w === W && h === H && d === dpr && pts.length && atlas) return false;
      W = w; H = h; dpr = d;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = makePoints(W, H);
      buildPalette();
      return true;
    }
    function draw(now, still) {
      ctx.clearRect(0, 0, W, H);
      var t = still ? 0.35 : now / 1000;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var ring = ringIntensity(p.radialDistance, t);
        var dens = rippleDensity(p.radialDistance, t, (noise1(p.phase) * 2 - 1) * 0.035);
        var glyph = GLYPHS[Math.max(0, Math.min(GLYPHS.length - 2, glyphIndexFor(dens)))];
        var swatch = palette[glyphIndexFor(dens)];
        if (!swatch || swatch.opacity === 0 || glyph === ' ') continue;
        var push = ring * 3.8;
        var x = p.x + p.radialX * push, y = p.y + p.radialY * push;
        var mask = edgeMask(x, y, W, H);
        ctx.globalAlpha = swatch.opacity * mask * (0.9 + p.alpha);
        drawGlyph(ctx, atlas, glyph, 0, x, y, 1);
      }
      ctx.globalAlpha = 1;
    }
    function noise1(p) { var x = Math.sin(p * 12.9898) * 43758.5453; return x - Math.floor(x); }
    function loop(now) {
      if (destroyed || !running || !visible || !pageVisible || reduced) return;
      draw(now, false);
      raf = requestAnimationFrame(loop);
    }
    function start() {
      cancelAnimationFrame(raf);
      if (destroyed) return;
      if (reduced) { draw(performance.now(), true); return; }
      if (!running || !visible || !pageVisible) return;
      raf = requestAnimationFrame(loop);
    }
    var ro = new ResizeObserver(function () { if (running && resize()) start(); });
    var io = new IntersectionObserver(function (en) {
      visible = !!(en[0] && en[0].isIntersecting);
      if (!visible) cancelAnimationFrame(raf); else { resize(); start(); }
    }, { rootMargin: '120px 0px', threshold: 0.01 });
    var mo = new MutationObserver(function () {
      if (!running) return;
      buildPalette();
      if (reduced) draw(performance.now(), true);
    });
    function onVis() { pageVisible = !document.hidden; if (!pageVisible) cancelAnimationFrame(raf); else { resize(); start(); } }
    function onReduce(e) { reduced = e.matches; start(); }

    ro.observe(canvas.parentElement);
    io.observe(canvas);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    document.addEventListener('visibilitychange', onVis);
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduce);
    running = true;
    resize();
    start();

    return function cleanup() {
      destroyed = true; running = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      if (mqReduce.removeEventListener) mqReduce.removeEventListener('change', onReduce);
    };
  }

  /* ---------------- 生命周期切换（自动轮播 5s + 箭头 + 键盘） ---------------- */
  function mountLifecycle(root, cleanups) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.gc-life-tab'));
    var slides = Array.prototype.slice.call(root.querySelectorAll('.gc-life-slide'));
    if (!tabs.length) return;
    var active = 0, timer = null, paused = false;
    function select(index, focus) {
      active = (index + tabs.length) % tabs.length;
      tabs.forEach(function (tab, i) {
        var on = i === active;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        var desc = tab.querySelector('.gc-life-tab__description');
        if (desc) desc.setAttribute('data-visible', String(on));
        if (on && focus) tab.focus();
      });
      slides.forEach(function (slide, i) {
        var on = i === active;
        slide.classList.remove('is-active');
        if (on) {
          void slide.offsetWidth;
          slide.classList.add('is-active');
        }
      });
      if (window.__cellLastLifecycle) { /* noop */ }
    }
    function schedule() {
      clearInterval(timer);
      if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(function () { if (!paused) select(active + 1); }, 5000);
    }
    var showcase = root.querySelector('.gc-lifecycle__showcase');
    function onTabClick(e) {
      var tab = e.target.closest('.gc-life-tab');
      if (!tab) return;
      select(Number(tab.dataset.lifeIndex));
      schedule();
    }
    function onKey(e) {
      var tab = e.target.closest('.gc-life-tab');
      if (!tab) return;
      var last = tabs.length - 1;
      var idx = active;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (active + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (active - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') idx = 0;
      else if (e.key === 'End') idx = last;
      else return;
      e.preventDefault();
      select(idx, true);
      schedule();
    }
    function onPrev() { select(active - 1); schedule(); }
    function onNext() { select(active + 1); schedule(); }
    function onEnter() { paused = true; clearInterval(timer); }
    function onLeave() { paused = false; schedule(); }
    var tabsEl = root.querySelector('.gc-lifecycle__tabs');
    var prevBtn = root.querySelector('[data-life-prev]');
    var nextBtn = root.querySelector('[data-life-next]');
    tabsEl.addEventListener('click', onTabClick);
    tabsEl.addEventListener('keydown', onKey);
    if (prevBtn) prevBtn.addEventListener('click', onPrev);
    if (nextBtn) nextBtn.addEventListener('click', onNext);
    if (showcase) {
      showcase.addEventListener('pointerenter', onEnter);
      showcase.addEventListener('pointerleave', onLeave);
      showcase.addEventListener('focusin', onEnter);
      showcase.addEventListener('focusout', onLeave);
    }
    schedule();
    cleanups.push(function () {
      clearInterval(timer);
      tabsEl.removeEventListener('click', onTabClick);
      tabsEl.removeEventListener('keydown', onKey);
      if (prevBtn) prevBtn.removeEventListener('click', onPrev);
      if (nextBtn) nextBtn.removeEventListener('click', onNext);
      if (showcase) {
        showcase.removeEventListener('pointerenter', onEnter);
        showcase.removeEventListener('pointerleave', onLeave);
        showcase.removeEventListener('focusin', onEnter);
        showcase.removeEventListener('focusout', onLeave);
      }
    });
  }

  /* ---------------- 业务结果切换（三个 Tab + 大舞台） ---------------- */
  function mountBoundary(root, cleanups) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.gc-boundary-tab'));
    var slides = Array.prototype.slice.call(root.querySelectorAll('.gc-boundary__foreground-wrap'));
    if (!tabs.length) return;
    var active = 0;
    function select(index) {
      active = (index + tabs.length) % tabs.length;
      tabs.forEach(function (tab, i) {
        var on = i === active;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
      });
      slides.forEach(function (slide, i) {
        var on = i === active;
        slide.classList.remove('is-active');
        if (on) { void slide.offsetWidth; slide.classList.add('is-active'); }
      });
    }
    function onClick(e) {
      var tab = e.target.closest('.gc-boundary-tab');
      if (!tab) return;
      select(Number(tab.dataset.boundIndex));
    }
    function onKey(e) {
      var tab = e.target.closest('.gc-boundary-tab');
      if (!tab) return;
      var idx = active;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (active + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (active - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') idx = 0;
      else if (e.key === 'End') idx = tabs.length - 1;
      else return;
      e.preventDefault();
      select(idx);
      tabs[idx].focus();
    }
    var tabsEl = root.querySelector('.gc-boundary__tabs');
    tabsEl.addEventListener('click', onClick);
    tabsEl.addEventListener('keydown', onKey);
    cleanups.push(function () {
      tabsEl.removeEventListener('click', onClick);
      tabsEl.removeEventListener('keydown', onKey);
    });
  }

  /* ---------------- 吸附变形导航 + 主题按钮 ---------------- */
  function mountHeader(root, cleanups) {
    var header = root.querySelector('.gc-header');
    if (!header) return;
    function update() {
      header.dataset.scrolled = window.scrollY > 8 ? 'true' : 'false';
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    cleanups.push(function () { window.removeEventListener('scroll', update); });

    var themeBtn = header.querySelector('.gc-theme-toggle');
    if (themeBtn) {
      function syncLabel() {
        var dark = document.documentElement.classList.contains('cell-theme-dark');
        themeBtn.setAttribute('aria-label', dark ? '切换至浅色主题' : '切换至深色主题');
        themeBtn.title = dark ? '切换至浅色主题' : '切换至深色主题';
      }
      function onThemeClick() {
        if (typeof window.__cellToggleTheme === 'function') window.__cellToggleTheme();
        else document.documentElement.classList.toggle('cell-theme-dark');
        syncLabel();
      }
      syncLabel();
      themeBtn.addEventListener('click', onThemeClick);
      cleanups.push(function () { themeBtn.removeEventListener('click', onThemeClick); });
    }
  }

  /* ---------------- 对外接口 ---------------- */
  var activeCleanups = [];

  function destroy() {
    activeCleanups.forEach(function (fn) { try { fn(); } catch (e) {} });
    activeCleanups = [];
  }

  function render(main) {
    destroy();
    main.innerHTML = renderMarkup();
    document.body.classList.add('is-landing');
  }

  function mount(main) {
    var root = main.querySelector('.gc-page');
    if (!root) return;
    var cleanups = activeCleanups;
    mountHeader(root, cleanups);
    mountLifecycle(root, cleanups);
    mountBoundary(root, cleanups);
    var fluid = root.querySelector('.gc-ascii-fluid');
    if (fluid && fluid.parentElement) {
      cleanups.push(mountHeroFluid(fluid, fluid.parentElement.parentElement));
    }
    var ripple = root.querySelector('.gc-ascii-ripple');
    if (ripple) cleanups.push(mountRipple(ripple));
    // 交互式 3D 拆解实验室：按需懒加载 three.js bundle（减少动效 / 无 WebGL 时只显示静态海报）
    var lab = root.querySelector('.gc-lab');
    if (lab) {
      var labReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var canGl = (function () { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();
      if (labReduced || !canGl) {
        lab.dataset.fallback = 'true';
      } else {
        (function () {
          var cancelled = false, api = null;
          cleanups.push(function () { cancelled = true; if (api) api.destroy(); });
          var ver = (window.CELL && window.CELL.version) ? ('?v=' + window.CELL.version) : '';
          import('./lab.bundle.js' + ver).then(function (mod) {
            if (cancelled || !lab.isConnected) return;
            api = mod.mountLab(lab);
            if (cancelled && api) { api.destroy(); api = null; }
          }).catch(function (err) {
            if (!cancelled) { lab.dataset.fallback = 'true'; if (window.console) console.warn('[lab] load failed', err); }
          });
        })();
      }
    }
  }

  window.CellLanding = { render: render, mount: mount, destroy: destroy };
})();
