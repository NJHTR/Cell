/* Cell UI 展示站 · 应用逻辑：路由 / 组件文档 / 交互预览 / 源码联动 / WebGL 实时演示 */
(function () {
  'use strict';

  var CELL = window.CELL;
  var H = window.H;
  var esc = H.esc;

  /* ---------------- 浏览器中运行 WebGL 引擎所需的最小 wx 适配 ---------------- */
  window.wx = window.wx || {
    createOffscreenCanvas: function (o) {
      var c = document.createElement('canvas');
      c.width = o.width;
      c.height = o.height;
      c.createImage = function () { return new Image(); };
      return c;
    },
    getWindowInfo: function () {
      return {
        windowWidth: 375,
        windowHeight: 667,
        pixelRatio: Math.min(window.devicePixelRatio || 2, 2),
      };
    },
    getSystemInfoSync: function () {
      return window.wx.getWindowInfo();
    },
  };

  /* ---------------- 主题 ---------------- */
  var THEME_KEY = 'cell-site-theme';
  function readTheme() {
    try {
      var t = localStorage.getItem(THEME_KEY);
      if (t === 'dark' || t === 'light') return t;
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(t) {
    document.documentElement.classList.toggle('cell-theme-dark', t === 'dark');
    var b = document.getElementById('themeBtn');
    if (b) {
      var icEl = b.querySelector('.cell-ic');
      if (icEl) icEl.className = 'cell-ic cell-ic--' + (t === 'dark' ? 'sun' : 'moon') + ' cell-btn__icon';
      b.setAttribute('aria-label', t === 'dark' ? '切换到浅色主题' : '切换到深色主题');
    }
  }
  function toggleTheme() {
    var next = document.documentElement.classList.contains('cell-theme-dark') ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    applyTheme(next);
  }

  /* ---------------- 路由数据 ---------------- */
  var FLAT = [];
  CELL.categories.forEach(function (cat) {
    cat.components.forEach(function (id) {
      if (CELL.components[id]) FLAT.push({ id: id, cat: cat });
    });
  });

  /* ---------------- 顶栏 / 侧边栏 / 页脚（全部由 Cell UI 组件搭建） ---------------- */
  var topTabs = [
    { label: '首页', value: 'home' },
    { label: '组件', value: 'components' },
    { label: '开始使用', value: 'start' },
  ];

  function renderTopbar() {
    var el = document.getElementById('topbar');
    if (!el) return;
    el.innerHTML =
      H.btn('', { circle: true, icon: 'menu', attrs: 'id="menuBtn" aria-label="打开组件导航"', cls: 'topbar__menu' }) +
      '<a class="brand" href="#/">' +
        '<span class="brand-logo"><span class="cell-ic cell-ic--sparkle brand-logo-ic"></span></span>' +
        '<span class="brand-name">Cell UI</span>' +
        H.tag('v' + CELL.version, { size: 'small', type: 'primary', effect: 'light', round: true, cls: 'brand-ver' }) +
      '</a>' +
      '<div class="topbar__nav">' + H.tabsEl({ type: 'pill', tabs: topTabs, value: 'home', attrs: 'id="topnavTabs"' }) + '</div>' +
      '<div class="topbar__spacer"></div>' +
      '<div class="topsearch" id="searchBtn" role="button" tabindex="0" aria-label="搜索组件、示例或属性">' +
        H.searchEl({ placeholder: '搜索组件', readonly: true, cls: 'topsearch__search', inputAttrs: 'tabindex="-1" aria-hidden="true"' }) +
        '<kbd>⌘K</kbd>' +
      '</div>' +
      H.btn('', { circle: true, icon: 'moon', attrs: 'id="themeBtn" aria-label="切换深浅主题"' }) +
      H.btn('GitHub ↗', { size: 'small', round: true, href: 'https://github.com/NJHTR/Cell', attrs: 'target="_blank" rel="noopener"', cls: 'topbar__gh' });

    el.querySelector('#menuBtn').addEventListener('click', function () {
      document.body.classList.toggle('sidebar-open');
    });
    el.querySelector('#themeBtn').addEventListener('click', toggleTheme);
    var tabs = el.querySelector('#topnavTabs');
    tabs.addEventListener('click', function (e) {
      var item = e.target.closest('.cell-tabs__item');
      if (!item) return;
      var v = item.dataset.tabValue;
      if (v === 'home') location.hash = '#/';
      else if (v === 'components') location.hash = '#/c/button';
      else if (v === 'start') {
        if (location.hash === '#start') render();
        else location.hash = '#start';
      }
    });
    layoutTabs(tabs);
  }

  function setTopnav(value) {
    var tabs = document.getElementById('topnavTabs');
    if (!tabs) return;
    var items = tabs.querySelectorAll('.cell-tabs__item');
    var active = 0;
    items.forEach(function (it, i) { if (it.dataset.tabValue === value) active = i; });
    items.forEach(function (it, i) { it.classList.toggle('is-active', i === active); });
    layoutTabs(tabs);
  }

  function renderSidebar() {
    var sb = document.getElementById('sidebar');
    if (!sb) return;
    var items = [];
    CELL.categories.forEach(function (cat) {
      items.push({ group: true, label: cat.name, extra: cat.count + ' 个' });
      cat.components.forEach(function (id) {
        var c = CELL.components[id];
        if (!c) return;
        items.push({ label: c.cn, value: id, extra: c.name });
      });
    });
    sb.innerHTML = H.menuEl({ items: items, value: '', attrs: 'data-sidebar' });
    sb.addEventListener('click', function (e) {
      var item = e.target.closest('.cell-menu__item');
      if (!item) return;
      location.hash = '#/c/' + item.dataset.value;
      closeSidebar();
    });
  }

  function markSidebar(activeId) {
    document.querySelectorAll('#sidebar .cell-menu__item').forEach(function (it) {
      it.classList.toggle('is-active', it.dataset.value === activeId);
    });
    var active = document.querySelector('#sidebar .cell-menu__item.is-active');
    if (active && active.scrollIntoView) {
      try { active.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
  }

  function closeSidebar() {
    document.body.classList.remove('sidebar-open');
  }

  function renderFooter() {
    var el = document.getElementById('footer');
    if (!el) return;
    el.innerHTML = '<div class="footer__inner">' +
      '<div class="footer__brand">' + H.ic('sparkle', 'footer__ic') + '<span>Cell UI · MIT License · 为微信小程序打造的 Liquid Glass 组件库</span></div>' +
      '<div class="footer__links">' +
        H.btn('GitHub', { size: 'small', plain: true, round: true, href: 'https://github.com/NJHTR/Cell', attrs: 'target="_blank" rel="noopener"' }) +
        H.btn('快速开始', { size: 'small', plain: true, round: true, href: 'https://github.com/NJHTR/Cell/blob/dev/docs/getting-started.md', attrs: 'target="_blank" rel="noopener"' }) +
        H.btn('更新日志', { size: 'small', plain: true, round: true, href: 'https://github.com/NJHTR/Cell/blob/dev/CHANGELOG.md', attrs: 'target="_blank" rel="noopener"' }) +
      '</div></div>';
  }

  /* ---------------- 首页（全部由 Cell UI 组件搭建） ---------------- */
  function renderHome(main) {
    var stats = [['40', '原子组件'], ['48', '内置图标'], ['3', 'WebGL 引擎'], ['2', '深浅主题']];
    var featureList = [
      ['sparkle', '真 WebGL 液态玻璃', 'Dock、玻璃面板、滑块三个独立引擎：圆角 SDF、边缘折射、RGB 色散、12 点模糊与弹簧物理，都是着色器实时算出来的。'],
      ['grid', '形态穷举 + 源码同步', '每个组件页都可以切换类型、尺寸、状态等选项，预览与 WXML / JS 源码同步更新——看到什么形态，就拿到什么代码。'],
      ['eye', '令牌化深浅双主题', 'scripts/tokens.mjs 单一数据源生成 119 个 CSS 变量；根节点加 class="cell-theme-dark" 即可整站切换。'],
      ['book', '40 个原子组件', '按钮、输入框家族（Textarea / CodeInput / SearchBar / Stepper / Select / Segmented）、菜单、面包屑、代码块、表格、卡片、弹窗、抽屉、底部导航一应俱全。'],
      ['shield', '零运行时依赖', '纯原生 Component / WXML / WXSS（外加自研 WebGL 引擎），无第三方包；可直接复制 miniprogram_dist 到项目中使用。'],
      ['settings', '吃自己的狗粮', '这个展示站本身就是用 Cell UI 组件搭建的：顶栏 Tabs、侧边栏 Menu、演示卡片 Card、选项 Segmented、源码 CodeBlock、搜索 SearchBar、提示 Alert。'],
    ];
    var startSteps = [
      { step: 'STEP 1', title: '获取组件', desc: '克隆仓库，把 <code>miniprogram_dist</code> 复制为项目里的 <code>components/cell</code>。', file: '终端', lang: 'Bash', code: 'git clone https://github.com/NJHTR/Cell.git\ncp -r Cell/miniprogram_dist 你的项目/components/cell' },
      { step: 'STEP 2', title: '引入令牌与基础样式', desc: '在 <code>app.wxss</code> 引入令牌与图标；页面 JSON 按需注册组件。', file: 'app.wxss', lang: 'CSS', code: '/* app.wxss */\n@import "./cell/tokens.wxss";\n@import "./cell/base.wxss";\n\n/* index.json */\n{ "usingComponents": {\n  "c-button": "../../cell/c-button/index"\n} }' },
      { step: 'STEP 3', title: '使用组件', desc: '按需组合原子组件；需要真折射液态玻璃时，再引入全屏背景与 <code>src</code>。', file: 'index.wxml', lang: 'WXML', code: '<c-button type="primary" bind:click="onTap">\n  开始使用\n</c-button>\n\n<c-switch checked="{{on}}" bind:change="onChange" />' },
    ];
    var html = '<div class="main-inner">' +
      '<section class="hero">' +
        '<div class="hero__copy">' +
          H.tag('WeChat Mini Program · Liquid Glass', { type: 'primary', effect: 'light', round: true, cls: 'eyebrow' }) +
          '<h1 class="hero__title">Cell UI</h1>' +
          '<p class="hero__sub">为微信小程序打造的 Liquid Glass 组件库：<b>40 个原子组件</b>、真 WebGL 折射玻璃引擎、深浅双主题与零运行时依赖。每个组件都有可切换的形态与一一对应的源码；连这个展示站本身也是用这些组件搭建的。</p>' +
          '<div class="hero__actions">' +
            H.btn('浏览组件 →', { type: 'primary', size: 'large', round: true, href: '#/c/button' }) +
            H.btn('GitHub 源码 ↗', { size: 'large', round: true, href: 'https://github.com/NJHTR/Cell', attrs: 'target="_blank" rel="noopener"', cls: 'btn-ghost' }) +
          '</div>' +
          '<div class="hero__stats">' + stats.map(function (st) {
            return H.cardEl({ glass: 'regular', cls: 'stat-card', padding: '10px 14px' }, '<div class="stat"><b>' + st[0] + '</b><span>' + st[1] + '</span></div>');
          }).join('') + '</div>' +
        '</div>' +
        '<div class="hero__visual">' +
          H.cardEl({ glass: 'regular', cls: 'hero__stage', padding: '14px 14px 8px' }, '<div class="glass-live-slot" data-glass-stage="full"></div>') +
          '<div class="hero__visual-caption">真实运行的 WebGL 引擎 · 拖动透镜 / 滑块 / Dock 试试</div>' +
        '</div>' +
      '</section>' +

      '<section class="landing-section">' +
        '<div class="landing-section__head"><h2 class="landing-section__title">为什么是 Cell UI</h2>' +
        '<p class="landing-section__desc">从令牌、组件到 WebGL 引擎全部自研；展示站的顶栏、侧边栏、演示卡片、命令面板与代码块也全部由 Cell UI 组件搭建。</p></div>' +
        '<div class="feature-grid">' + featureList.map(function (f) {
          return H.cardEl({ glass: 'none', cls: 'feature-card', padding: '18px' },
            '<div class="feature-card__icon">' + H.iconEl({ name: f[0], size: 20 }) + '</div>' +
            '<div class="feature-card__title">' + esc(f[1]) + '</div>' +
            '<div class="feature-card__desc">' + esc(f[2]) + '</div>');
        }).join('') + '</div>' +
      '</section>' +

      '<section class="landing-section" id="components">' +
        '<div class="landing-section__head"><h2 class="landing-section__title">组件总览</h2>' +
        '<p class="landing-section__desc">按 6 个分类组织 40 个原子组件；点击任意分类进入交互文档。</p></div>' +
        '<div class="cat-grid">' + CELL.categories.map(function (cat) {
          var items = cat.components.map(function (id) { return CELL.components[id] ? CELL.components[id].cn : id; }).join(' · ');
          return '<a class="cat-link" href="#/c/' + cat.components[0] + '">' +
            H.cardEl({ glass: 'regular', cls: 'cat-card', padding: '18px' },
              '<div class="cat-card__top"><div><div class="cat-card__name">' + esc(cat.name) + '</div><div class="cat-card__en">' + esc(cat.en) + '</div></div>' +
              H.tag(cat.count + ' 个组件', { type: 'primary', effect: 'light', size: 'small', round: true }) + '</div>' +
              '<div class="cat-card__items">' + esc(items) + '</div>') +
            '</a>';
        }).join('') + '</div>' +
      '</section>' +

      '<section class="landing-section" id="start">' +
        '<div class="landing-section__head"><h2 class="landing-section__title">开始使用</h2>' +
        '<p class="landing-section__desc">三步把 Cell UI 接入你的微信小程序：</p></div>' +
        '<div class="start-grid">' + startSteps.map(function (st) {
          return H.cardEl({ glass: 'regular', cls: 'start-card', padding: '18px' },
            H.tag(st.step, { type: 'primary', effect: 'light', size: 'small', round: true }) +
            '<div class="start-card__title">' + st.title + '</div>' +
            '<div class="start-card__desc">' + st.desc + '</div>' +
            '<div class="start-card__code">' + H.codeBlockEl({ title: st.file, lang: st.lang, code: st.code, copyable: false }) + '</div>');
        }).join('') + '</div>' +
        '<div class="start-note">' + H.alertEl({
          type: 'info',
          inner: '<span>完整文档见 <a href="https://github.com/NJHTR/Cell/blob/dev/docs/getting-started.md" target="_blank" rel="noopener">docs/getting-started.md</a>，令牌清单见 <a href="https://github.com/NJHTR/Cell/blob/dev/docs/tokens.md" target="_blank" rel="noopener">docs/tokens.md</a>，液态玻璃引擎说明见 <a href="#/c/glass-guide">引擎指南</a>。展示站本身由 Cell UI 组件搭建：顶栏 Tabs、侧边栏 Menu、演示卡片 Card、选项 Segmented、源码 CodeBlock、搜索 SearchBar、提示 Alert。</span>',
        }) + '</div>' +
      '</section>' +
      '</div>';
    main.innerHTML = html;
    mountGlassStages(main);
  }

  /* ---------------- 组件文档页（Card / Segmented / CodeBlock / Table / Menu / Breadcrumb） ---------------- */
  var demoStates = {};

  function codeLangFor(file) {
    if (/\.js$/.test(file)) return 'JavaScript';
    if (/\.json$/.test(file)) return 'JSON';
    if (/\.css$/.test(file) || /\.wxss$/.test(file)) return 'CSS';
    if (/\.html$/.test(file)) return 'HTML';
    return 'WXML';
  }

  function buildCode(demo, state) {
    var blocks = [{ file: demo.wxmlFile || 'index.wxml', code: demo.wxml(state) }];
    if (demo.js) blocks.push({ file: 'index.js', code: demo.js(state) });
    return blocks.map(function (b) {
      return H.codeBlockEl({ title: b.file, lang: codeLangFor(b.file), code: b.code, copyable: true });
    }).join('');
  }

  function buildDemo(comp, demo, index) {
    var key = comp.id + ':' + index;
    if (!demoStates[key]) {
      var init = {};
      (demo.controls || []).forEach(function (c) { init[c.key] = c.default; });
      demoStates[key] = init;
    }
    var state = demoStates[key];
    var cardId = comp.id + '-demo-' + index;

    var controlsHtml = (demo.controls || []).map(function (ctrl) {
      return '<div class="ctrl-group"><span class="ctrl-label">' + esc(ctrl.label) + '</span>' +
        H.segmentedEl({ options: ctrl.options, value: state[ctrl.key], size: 'small', attrs: 'data-ctrl="' + esc(ctrl.key) + '"' }) + '</div>';
    }).join('');

    var bodyHtml =
      '<div class="demo-head"><h3>' + esc(demo.title) + '</h3>' + (demo.desc ? '<p>' + esc(demo.desc) + '</p>' : '') + '</div>' +
      '<div class="demo-bar">' +
        '<div class="demo-controls">' + controlsHtml + '</div>' +
        '<div class="demo-modes">' + H.segmentedEl({ options: [['preview', '预览'], ['code', '源码']], value: 'preview', size: 'small', attrs: 'data-demo-mode' }) + '</div>' +
      '</div>' +
      '<div class="demo-body"><div class="demo-preview"></div><div class="demo-code" hidden></div></div>';

    var holder = document.createElement('div');
    holder.innerHTML = H.cardEl({ glass: 'none', cls: 'demo-card', padding: '0', attrs: 'id="' + cardId + '" data-spy' }, bodyHtml);
    var card = holder.firstElementChild;

    var previewEl = card.querySelector('.demo-preview');
    var codeEl = card.querySelector('.demo-code');
    var modeSeg = card.querySelector('.demo-modes .cell-segmented');

    var frame = document.createElement('div');
    frame.className = 'preview-frame' + (demo.frame === 'phone' ? ' is-phone' : '') + (demo.frame === 'plain' ? ' is-plain' : '') + (demo.center ? ' is-center' : '');
    var body = document.createElement('div');
    body.className = 'preview-body';
    frame.appendChild(body);
    previewEl.appendChild(frame);

    var mode = 'preview';

    function paint() {
      destroyStagesIn(body);
      body.innerHTML = demo.render(state);
      enhance(body);
      mountGlassStages(body);
      codeEl.innerHTML = buildCode(demo, state);
    }
    function paintCode() {
      codeEl.innerHTML = buildCode(demo, state);
    }

    function setMode(m) {
      mode = m;
      H.setSegmented(modeSeg, m === 'preview' ? 0 : 1);
      previewEl.hidden = m !== 'preview';
      codeEl.hidden = m !== 'code';
      if (m !== 'preview') {
        destroyStagesIn(body);
      } else if (body.querySelector('[data-glass-stage]')) {
        body.innerHTML = '';
        paint();
      } else {
        requestAnimationFrame(function () { body.querySelectorAll('[data-tabs]').forEach(layoutTabs); });
      }
    }

    card.addEventListener('click', function (e) {
      var item = e.target.closest('.cell-segmented__item');
      if (!item || item.classList.contains('is-disabled')) return;
      var seg = item.closest('.cell-segmented');
      if (!seg || !card.contains(seg)) return;
      var idx = Number(item.dataset.segIndex);
      if (seg === modeSeg) {
        var nextMode = idx === 0 ? 'preview' : 'code';
        if (nextMode !== mode) setMode(nextMode);
        return;
      }
      var ctrlName = seg.dataset.ctrl;
      if (!ctrlName) return;
      var ctrl = (demo.controls || []).filter(function (c) { return c.key === ctrlName; })[0];
      var opt = ctrl && ctrl.options[idx];
      if (!opt) return;
      state[ctrlName] = opt[0];
      H.setSegmented(seg, idx);
      if (mode === 'preview') paint();
      else paintCode();
    });

    paint();
    return card;
  }

  function apiHtml(comp) {
    var api = comp.api;
    if (!api) return '';
    var parts = [];
    function table(title, cols, rows) {
      if (!rows || !rows.length || !cols) return '';
      var data = rows.map(function (r) {
        var o = {};
        r.forEach(function (c, i) { o['c' + i] = c; });
        return o;
      });
      var flexMap = { 2: [0.55, 1.6], 3: [0.75, 0.85, 1.65], 4: [0.7, 0.62, 0.52, 1.85] };
      var flex = flexMap[cols.length] || cols.map(function () { return 1; });
      var columns = cols.map(function (c, i) { return { key: 'c' + i, title: c, flex: flex[i] || 1 }; });
      return '<div class="api-table-wrap"><h4>' + esc(title) + '</h4><div class="api-table-scroll">' +
        H.tableEl({ columns: columns, data: data, size: 'small', border: true }) + '</div></div>';
    }
    if (api.props && api.props.length) parts.push(table('Props 属性', ['属性', '类型', '默认值', '说明'], api.props));
    if (api.events && api.events.length) parts.push(table('Events 事件', ['事件', '回调参数', '说明'], api.events));
    if (api.slots && api.slots.length) parts.push(table('Slots 插槽', ['插槽', '说明'], api.slots));
    if (api.methods && api.methods.length) parts.push(table('Methods 实例方法', ['方法', '返回值 / 回调', '说明'], api.methods));
    (api.extra || []).forEach(function (t) { parts.push(table(t.title, t.columns, t.rows)); });
    if (!parts.length) return '';
    return '<h2 class="comp-section-title" id="api" data-spy>API</h2><div class="api-grid">' + parts.join('') + '</div>';
  }

  function pagerHtml(prev, next) {
    if (!prev && !next) return '';
    var p = prev ? H.btn('← 上一个 · ' + prev.cn + ' ' + prev.name, { href: '#/c/' + prev.id, round: true, plain: true, cls: 'pager__link' }) : '';
    var n = next ? H.btn('下一个 · ' + next.cn + ' ' + next.name + ' →', { href: '#/c/' + next.id, round: true, plain: true, cls: 'pager__link pager__link--next' }) : '';
    return '<nav class="pager">' + p + n + '</nav>';
  }

  /* 指南文章：把静态 HTML 升级为组件（note-box → c-alert，pre → c-code-block，table → c-table） */
  function upgradeArticle(root) {
    var article = root.querySelector('.doc-article');
    if (!article) return;
    article.querySelectorAll('.note-box').forEach(function (box) {
      var tmp = document.createElement('div');
      tmp.innerHTML = H.alertEl({ type: 'info', inner: box.innerHTML, showIcon: true });
      box.replaceWith(tmp.firstElementChild);
    });
    article.querySelectorAll('pre').forEach(function (pre) {
      var codeEl = pre.querySelector('code') || pre;
      var text = codeEl.textContent;
      var prevEl = pre.previousElementSibling;
      var file = prevEl && /^H3$/.test(prevEl.tagName) ? prevEl.textContent.trim() : '';
      var lang = /\.json$/.test(file) ? 'JSON' : (/\.js$/.test(file) ? 'JavaScript' : (/\.wxss$|\.css$/.test(file) ? 'CSS' : (/\.wxml$/.test(file) ? 'WXML' : '')));
      var tmp = document.createElement('div');
      tmp.innerHTML = H.codeBlockEl({ title: file, lang: lang, code: text, copyable: true });
      pre.replaceWith(tmp.firstElementChild);
    });
    article.querySelectorAll('table').forEach(function (table) {
      var ths = Array.prototype.slice.call(table.querySelectorAll('thead th'));
      var firstRow = table.querySelector('tbody tr');
      var headers = ths.length ? ths.map(function (th) { return th.textContent.trim(); })
        : (firstRow ? Array.prototype.slice.call(firstRow.children).map(function (_, i) { return '列 ' + (i + 1); }) : []);
      var rows = [];
      table.querySelectorAll('tbody tr').forEach(function (tr) {
        var obj = {};
        Array.prototype.forEach.call(tr.children, function (td, i) { obj['c' + i] = td.textContent.trim(); });
        rows.push(obj);
      });
      if (!headers.length) return;
      var n = headers.length;
      var flex = n === 4 ? [0.8, 0.8, 0.9, 1.6] : (n === 3 ? [0.9, 0.9, 1.6] : [1, 2]);
      var columns = headers.map(function (h, i) { return { key: 'c' + i, title: h, flex: flex[i] || 1 }; });
      var tmp = document.createElement('div');
      tmp.innerHTML = '<div class="doc-table-wrap">' + H.tableEl({ columns: columns, data: rows, size: 'small', border: true }) + '</div>';
      table.replaceWith(tmp.firstElementChild);
    });
  }

  function renderComp(main, comp) {
    var cat = CELL.categories.filter(function (c) { return c.id === comp.cat; })[0] || { name: '', id: '' };
    var idx = FLAT.map(function (f) { return f.id; }).indexOf(comp.id);
    var prev = idx > 0 ? CELL.components[FLAT[idx - 1].id] : null;
    var next = idx >= 0 && idx < FLAT.length - 1 ? CELL.components[FLAT[idx + 1].id] : null;

    var wrap = document.createElement('div');
    wrap.className = 'main-inner';

    if (comp.article) {
      wrap.innerHTML = comp.article + pagerHtml(prev, next);
      upgradeArticle(wrap);
    } else {
      var outlineItems = (comp.demos || []).map(function (d, i) {
        return { label: d.title, value: comp.id + '-demo-' + i };
      });
      outlineItems.push({ label: 'API', value: 'api' });
      wrap.innerHTML =
        '<div class="comp-layout"><div class="comp-main">' +
        H.breadcrumbEl({ items: [{ label: '首页', icon: 'home', href: '#/' }, { label: cat.name }, { label: comp.name }], cls: 'comp-crumb' }) +
        '<div class="comp-head">' +
          '<div>' +
            '<h1 class="comp-head__title">' + esc(comp.name) + ' <small>' + esc(comp.cn) + '</small></h1>' +
            '<p class="comp-head__summary">' + esc(comp.summary || '') + '</p>' +
          '</div>' +
          '<div class="comp-head__meta">' +
            H.tag(cat.name, { type: 'primary', effect: 'light', round: true }) +
            (comp.doc ? H.btn('完整文档 ↗', { size: 'small', round: true, href: 'https://github.com/NJHTR/Cell/blob/dev/' + comp.doc, attrs: 'target="_blank" rel="noopener"' }) : '') +
          '</div>' +
        '</div>' +
        '<h2 class="comp-section-title" style="margin-top:26px">交互演示</h2>' +
        '<div class="demos"></div>' +
        apiHtml(comp) +
        pagerHtml(prev, next) +
        '</div><nav class="page-outline" aria-label="本页内容"><div class="page-outline__title">本页内容</div>' +
          H.menuEl({ items: outlineItems, value: outlineItems[0].value, size: 'small', attrs: 'data-outline' }) +
        '</nav></div>';

      var demosEl = wrap.querySelector('.demos');
      (comp.demos || []).forEach(function (demo, i) {
        demosEl.appendChild(buildDemo(comp, demo, i));
      });
    }

    main.innerHTML = '';
    main.appendChild(wrap);
    mountGlassStages(wrap);
    requestAnimationFrame(function () {
      wrap.querySelectorAll('[data-tabs]').forEach(layoutTabs);
    });
    var detail = { comp: comp, wrap: wrap, article: !!comp.article };
    // 记录最近一次页面信息：features.js 若晚于首次渲染加载，会据此补做演示设置条 / 本页目录初始化
    window.__cellLastPage = { detail: detail };
    document.dispatchEvent(new CustomEvent('cell:page', { detail: detail }));
  }

  /* ---------------- 预览增强：交互 ---------------- */
  function layoutTabs(tabs) {
    var inner = tabs.querySelector('.cell-tabs__inner');
    var active = tabs.querySelector('.cell-tabs__item.is-active');
    var ind = tabs.querySelector('.cell-tabs__indicator');
    if (!inner || !active || !ind) return;
    var ir = inner.getBoundingClientRect();
    var ar = active.getBoundingClientRect();
    var x = ar.left - ir.left;
    if (tabs.classList.contains('cell-tabs--pill')) {
      ind.style.width = ar.width + 'px';
      ind.style.height = '32px';
      ind.style.transform = 'translateX(' + x + 'px)';
      ind.style.opacity = '1';
    } else {
      var w = Math.max(16, Math.min(28, ar.width * 0.42));
      ind.style.width = w + 'px';
      ind.style.height = '3px';
      ind.style.transform = 'translateX(' + (x + (ar.width - w) / 2) + 'px)';
      ind.style.opacity = '1';
    }
  }

  function bindSlider(slider) {
    if (slider.classList.contains('is-disabled')) return;
    var wrap = slider.querySelector('.cell-slider__wrap');
    var fill = slider.querySelector('.cell-slider__fill');
    var thumb = slider.querySelector('.cell-slider__thumb');
    var valueEl = slider.querySelector('.cell-slider__value');
    if (!wrap || !fill || !thumb) return;
    var min = Number(slider.dataset.min);
    var max = Number(slider.dataset.max);
    var step = Number(slider.dataset.step) || 1;
    var dragging = false;
    var grab = 0;
    var curPercent = parseFloat(fill.style.width) || 0;
    // 液滴速度拉伸（与组件 / WebGL 一致：宽 ×(1+s)、高 ×(1−0.5s)，最大 0.22）
    var stretch = 0, stretchTarget = 0, lastX = 0, lastT = 0, raf = 0;
    function setThumbScale(st) {
      thumb.style.transform = 'scaleX(' + (1 + st).toFixed(3) + ') scaleY(' + (1 - st * 0.5).toFixed(3) + ')';
    }
    function tickStretch() {
      raf = 0;
      if (dragging) stretchTarget *= 0.55;
      var tgt = dragging ? stretchTarget : 0;
      stretch += (tgt - stretch) * 0.35;
      var idle = tgt < 0.003 && Math.abs(stretch) < 0.004;
      if (idle) stretch = 0;
      setThumbScale(stretch);
      if (!idle) raf = requestAnimationFrame(tickStretch);
      else if (!dragging) thumb.style.transition = '';
    }
    function kickStretch() { if (!raf) raf = requestAnimationFrame(tickStretch); }
    // 轨道左右各内缩 13px（旋钮半径）：圆心 = 13 + (W - 26) * ratio
    function update(clientX) {
      var now = performance.now();
      if (dragging) {
        var dt = Math.max(8, now - (lastT || now));
        var v = Math.abs(clientX - (lastX || clientX)) / dt;
        stretchTarget = Math.min(0.22, v * 0.22);
        lastX = clientX;
        lastT = now;
        kickStretch();
      }
      var r = wrap.getBoundingClientRect();
      var span = Math.max(1, r.width - 26);
      var ratio = Math.min(1, Math.max(0, (clientX - r.left - 13) / span));
      var val = min + ratio * (max - min);
      val = Math.round(val / step) * step;
      val = Math.min(max, Math.max(min, Number(val.toFixed(6))));
      var percent = max > min ? ((val - min) / (max - min)) * 100 : 0;
      curPercent = percent;
      fill.style.width = percent + '%';
      thumb.style.left = 'calc(13px + (100% - 26px) * ' + (percent / 100) + ')';
      if (valueEl) valueEl.textContent = String(val);
    }
    wrap.addEventListener('pointerdown', function (e) {
      var r = wrap.getBoundingClientRect();
      var span = Math.max(1, r.width - 26);
      var tx = r.left + 13 + (curPercent / 100) * span;
      grab = Math.abs(e.clientX - tx) <= 24 ? tx - e.clientX : 0;
      dragging = true;
      lastX = e.clientX;
      lastT = performance.now();
      stretchTarget = 0;
      thumb.style.transition = 'none';
      slider.classList.add('is-dragging');
      try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
      update(e.clientX + grab);
      e.preventDefault();
    });
    wrap.addEventListener('pointermove', function (e) {
      if (dragging) update(e.clientX + grab);
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      slider.classList.remove('is-dragging');
      stretchTarget = 0;
      kickStretch();
    }
    wrap.addEventListener('pointerup', end);
    wrap.addEventListener('pointercancel', end);
  }

  function bindCodeInput(el) {
    var input = el.querySelector('.cell-code__input');
    var boxes = el.querySelector('.cell-code__boxes');
    var length = Number(el.dataset.length) || 6;
    var type = el.dataset.type || 'number';
    var mask = el.dataset.mask === '1';
    var disabled = el.classList.contains('is-disabled');
    if (!input || !boxes) return;
    function render(v) {
      boxes.innerHTML = H.codeBoxes(v, length, mask, disabled);
    }
    if (disabled) return;
    input.addEventListener('input', function () {
      var v = input.value || '';
      if (type === 'number') v = v.replace(/[^\d]/g, '');
      v = v.slice(0, length);
      if (input.value !== v) input.value = v;
      render(v);
    });
    input.addEventListener('focus', function () { el.classList.add('is-focus'); });
    input.addEventListener('blur', function () { el.classList.remove('is-focus'); });
    render(input.value);
  }

  function showToast(host, type) {
    var map = {
      text: { text: '这是一条普通提示' },
      success: { icon: 'check-circle', text: '保存成功' },
      fail: { icon: 'close', text: '提交失败，请重试' },
      warning: { icon: 'alert', text: '请先填写必填项' },
      loading: { text: '提交中…', loading: true },
    };
    var cfg = map[type] || map.text;
    host.innerHTML = '<div class="cell-toast__box">' +
      (cfg.loading ? '<div class="cell-toast__spinner"></div>' : cfg.icon ? '<div class="cell-ic cell-ic--' + cfg.icon + ' cell-toast__icon"></div>' : '') +
      '<div class="cell-toast__text">' + cfg.text + '</div></div>';
    host.hidden = false;
    if (host.__timer) clearTimeout(host.__timer);
    host.__timer = setTimeout(function () { host.hidden = true; }, type === 'loading' ? 1500 : 1800);
  }

  function enhance(root) {
    root.querySelectorAll('[data-tabs]').forEach(function (tabs) {
      layoutTabs(tabs);
      tabs.querySelectorAll('.cell-tabs__item').forEach(function (item) {
        item.addEventListener('click', function () {
          tabs.querySelectorAll('.cell-tabs__item').forEach(function (i) { i.classList.remove('is-active'); });
          item.classList.add('is-active');
          layoutTabs(tabs);
        });
      });
    });

    root.querySelectorAll('.cell-switch').forEach(function (el) {
      el.addEventListener('click', function () {
        if (el.classList.contains('is-disabled')) return;
        el.classList.toggle('is-on');
        el.setAttribute('aria-checked', el.classList.contains('is-on') ? 'true' : 'false');
      });
    });

    root.querySelectorAll('.cell-checkbox').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (el.classList.contains('is-disabled')) return;
        el.classList.toggle('is-checked');
        e.stopPropagation();
      });
    });

    root.querySelectorAll('.cell-radio').forEach(function (el) {
      el.addEventListener('click', function () {
        if (el.classList.contains('is-disabled')) return;
        var group = el.closest('.cell-radio-group');
        if (!group) { el.classList.toggle('is-checked'); return; }
        group.querySelectorAll('.cell-radio').forEach(function (r) { r.classList.remove('is-checked'); });
        el.classList.add('is-checked');
      });
    });

    root.querySelectorAll('[data-tabbar]').forEach(function (bar) {
      bar.querySelectorAll('.cell-tab-bar__item').forEach(function (item) {
        item.addEventListener('click', function () {
          bar.querySelectorAll('.cell-tab-bar__item').forEach(function (i) { i.classList.remove('is-active'); });
          item.classList.add('is-active');
        });
      });
    });

    root.querySelectorAll('.cell-menu').forEach(function (menu) {
      menu.addEventListener('click', function (e) {
        var item = e.target.closest('.cell-menu__item');
        if (!item || item.classList.contains('is-disabled')) return;
        menu.querySelectorAll('.cell-menu__item').forEach(function (it) { it.classList.toggle('is-active', it === item); });
      });
    });

    root.querySelectorAll('[data-slider]').forEach(bindSlider);

    root.querySelectorAll('.cell-input__inner, .cell-textarea__inner, .cell-search__inner').forEach(function (inp) {
      var sel = inp.classList.contains('cell-textarea__inner') ? '.cell-textarea' : inp.classList.contains('cell-search__inner') ? '.cell-search' : '.cell-input';
      var wrap = inp.closest(sel);
      if (!wrap) return;
      inp.addEventListener('focus', function () { wrap.classList.add('is-focus'); });
      inp.addEventListener('blur', function () { wrap.classList.remove('is-focus'); });
    });

    root.querySelectorAll('.cell-input__clear, .cell-search__clear').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var wrap = btn.closest('.cell-input, .cell-search');
        var inp = wrap && wrap.querySelector('input');
        if (!inp) return;
        inp.value = '';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.focus();
      });
    });

    root.querySelectorAll('.cell-textarea').forEach(function (taWrap) {
      var ta = taWrap.querySelector('textarea');
      var countEl = taWrap.querySelector('.cell-textarea__count');
      if (!ta) return;
      var auto = taWrap.hasAttribute('data-auto-height');
      function sync() {
        if (countEl) {
          var max = Number(countEl.dataset.max);
          countEl.textContent = max > 0 ? (ta.value.length + '/' + max) : String(ta.value.length);
        }
        if (auto) {
          ta.style.height = 'auto';
          ta.style.height = ta.scrollHeight + 'px';
        }
      }
      ta.addEventListener('input', sync);
      if (auto) sync();
    });

    root.querySelectorAll('[data-code]').forEach(bindCodeInput);

    root.querySelectorAll('[data-stepper]').forEach(function (stepper) {
      var min = Number(stepper.dataset.min);
      var max = Number(stepper.dataset.max);
      var step = Number(stepper.dataset.step) || 1;
      var valEl = stepper.querySelector('.cell-stepper__value');
      var minus = stepper.querySelector('[data-op="minus"]');
      var plus = stepper.querySelector('[data-op="plus"]');
      if (!valEl || !minus || !plus) return;
      function sync() {
        var v = Number(valEl.textContent);
        var dis = stepper.classList.contains('is-disabled');
        minus.classList.toggle('is-disabled', v <= min || dis);
        plus.classList.toggle('is-disabled', v >= max || dis);
      }
      function tap(delta) {
        if (stepper.classList.contains('is-disabled')) return;
        var v = Number(valEl.textContent) + delta;
        v = Math.min(max, Math.max(min, v));
        valEl.textContent = String(v);
        sync();
      }
      minus.addEventListener('click', function () { tap(-step); });
      plus.addEventListener('click', function () { tap(step); });
    });

    root.querySelectorAll('[data-select-demo]').forEach(function (box) {
      var trigger = box.querySelector('[data-select-trigger]');
      var overlay = box.querySelector('[data-select-overlay]');
      var label = box.querySelector('[data-select-label]');
      var caret = box.querySelector('[data-select-caret]');
      if (!trigger || !overlay || !label || !caret) return;
      function close() {
        overlay.hidden = true;
        caret.classList.remove('cell-ic--arrow-up');
        caret.classList.add('cell-ic--arrow-down');
      }
      trigger.addEventListener('click', function () {
        if (trigger.classList.contains('is-disabled')) return;
        overlay.hidden = false;
        caret.classList.remove('cell-ic--arrow-down');
        caret.classList.add('cell-ic--arrow-up');
      });
      overlay.querySelectorAll('[data-select-close]').forEach(function (el) {
        el.addEventListener('click', close);
      });
      overlay.querySelectorAll('.cell-select__option').forEach(function (opt) {
        opt.addEventListener('click', function () {
          if (opt.classList.contains('is-disabled')) return;
          label.textContent = opt.dataset.option;
          label.classList.remove('is-placeholder');
          overlay.querySelectorAll('.cell-select__option').forEach(function (o) {
            o.classList.remove('is-selected');
            var chk = o.querySelector('.cell-select__check');
            if (chk) chk.remove();
          });
          opt.classList.add('is-selected');
          var chk = document.createElement('div');
          chk.className = 'cell-ic cell-ic--check cell-select__check';
          opt.appendChild(chk);
          close();
        });
      });
    });

    root.querySelectorAll('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var overlay = root.querySelector('#' + btn.dataset.open);
        if (overlay) overlay.hidden = false;
      });
    });
    root.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var overlay = el.closest('[data-overlay]');
        if (overlay) {
          e.stopPropagation();
          overlay.hidden = true;
        }
      });
    });

    root.querySelectorAll('[data-alert-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        var a = el.closest('.cell-alert');
        if (a) a.hidden = true;
      });
    });

    root.querySelectorAll('[data-toast]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var host = root.querySelector('[data-toast-host]');
        if (host) showToast(host, btn.dataset.toast);
      });
    });
  }

  /* ---------------- WebGL 实时演示（与小程序端同一套引擎） ---------------- */
  var stageSlots = [];

  function destroyStagesIn(root) {
    if (!root) return;
    root.querySelectorAll('[data-glass-stage]').forEach(function (slot) {
      if (slot.__destroy) {
        try { slot.__destroy(); } catch (e) {}
        slot.__destroy = null;
      }
      slot.innerHTML = '';
    });
    stageSlots = stageSlots.filter(function (s) { return s.isConnected; });
  }

  function destroyAllStages() {
    stageSlots.forEach(function (slot) {
      if (slot.__destroy) {
        try { slot.__destroy(); } catch (e) {}
        slot.__destroy = null;
      }
    });
    stageSlots = [];
  }

  function buildGlassPhone() {
    var el = document.createElement('div');
    el.className = 'glass-phone';
    el.innerHTML =
      '<img class="glass-phone__bg" src="assets/bg-scene.jpg" alt="" draggable="false" />' +
      '<div class="glass-phone__top">' +
        '<div class="glass-phone__tags">' +
          '<span class="cell-tag cell-tag--primary cell-tag--dark cell-tag--default"><span class="cell-tag__text">WebGL 液态玻璃</span></span>' +
          '<span class="cell-tag cell-tag--success cell-tag--dark cell-tag--default"><span class="cell-tag__text">真折射</span></span>' +
        '</div>' +
        '<div class="glass-phone__title">拖动透镜 · 按住 Dock</div>' +
        '<div class="glass-phone__hint">正在初始化 WebGL…</div>' +
      '</div>' +
      '<div class="glass-phone__card">' +
        '<canvas class="glass-phone__surface"></canvas>' +
        '<div class="glass-phone__card-inner">' +
          '<div class="glass-phone__card-title">Liquid Glass</div>' +
          '<div class="glass-phone__card-desc">玻璃面板真实折射背景；拖动凸透镜可放大并弯曲下方的雪山、冷杉林与湖面波纹。</div>' +
        '</div>' +
      '</div>' +
      '<div class="glass-phone__slider">' +
        '<div class="glass-phone__slider-head"><span>亮度 · <b data-bright>60</b>%</span><span>WebGL 滑块 · 按住拖动</span></div>' +
        '<canvas class="glass-phone__slider-canvas"></canvas>' +
      '</div>' +
      '<canvas class="glass-phone__dock"></canvas>';
    return {
      el: el,
      hint: el.querySelector('.glass-phone__hint'),
      bright: el.querySelector('[data-bright]'),
      surface: el.querySelector('.glass-phone__surface'),
      slider: el.querySelector('.glass-phone__slider-canvas'),
      dock: el.querySelector('.glass-phone__dock'),
    };
  }

  function initGlassPhone(phone, slot) {
    var G = window.__glass;
    if (!G) throw new Error('glass-engine.js 未加载');
    var el = phone.el;
    var W = 320, H = 640;
    var base = el.getBoundingClientRect();
    var scale = base.width / W || 1;
    var pr = Math.min(window.devicePixelRatio || 1, 2);
    var bgSrc = 'assets/bg-scene.jpg';
    var canvases = [phone.surface, phone.slider, phone.dock];
    canvases.forEach(function (c) {
      c.createImage = function () { return new Image(); };
    });

    function localRect(r) {
      return {
        left: (r.left - base.left) / scale,
        top: (r.top - base.top) / scale,
        width: r.width / scale,
        height: r.height / scale,
      };
    }

    var surfaceRect = localRect(phone.surface.getBoundingClientRect());
    var sliderRect = localRect(phone.slider.getBoundingClientRect());
    var dockRect = localRect(phone.dock.getBoundingClientRect());

    var cleanups = [];
    var errors = [];

    var surface = new G.SurfaceRenderer({
      canvas: phone.surface,
      rect: surfaceRect,
      pad: 18,
      windowWidth: W, windowHeight: H, pixelRatio: pr,
      src: bgSrc, radius: 26, blur: 5, refraction: 34, tintAlpha: 0.03,
      lens: true, lensSize: 86, lensZoom: 1.14,
      onReady: function () {
        phone.hint.textContent = '液态玻璃已就绪 · 拖动玻璃上的凸透镜试试折射';
      },
      onError: function (m) { errors.push('surface: ' + m); },
    });
    cleanups.push(function () { surface.destroy(); });

    var slider = new G.SliderRenderer({
      canvas: phone.slider,
      rect: sliderRect,
      windowWidth: W, windowHeight: H, pixelRatio: pr,
      src: bgSrc, min: 0, max: 100, step: 5, value: 60, accent: '', theme: 'dark',
      onInput: function (v) { phone.bright.textContent = v; },
      onChange: function () {},
      onReady: function () {},
      onError: function (m) { errors.push('slider: ' + m); },
    });
    cleanups.push(function () { if (slider.destroy) slider.destroy(); });

    var items = [
      { key: 'home', label: '首页', icon: 'home' },
      { key: 'chat', label: '消息', icon: 'chat', badge: 3 },
      { key: 'doc', label: '记录', icon: 'doc' },
      { key: 'book', label: '资料', icon: 'book' },
      { key: 'user', label: '我', icon: 'user' },
    ];
    var dock = new G.DockRenderer({
      canvas: phone.dock,
      rect: dockRect,
      windowWidth: W, windowHeight: H, pixelRatio: pr,
      items: items, active: 0, src: bgSrc, theme: 'dark',
      onChange: function (index, item) {
        phone.hint.textContent = '当前标签：' + item.label;
      },
      onReady: function () {},
      onError: function (m) { errors.push('dock: ' + m); },
    });
    cleanups.push(function () { if (dock.destroy) dock.destroy(); });

    // 每次按需读取当前布局：页面滚动后手机位置会变化，不能用初始化时的缓存 rect
    function toPhone(e) {
      var r = el.getBoundingClientRect();
      var sc = r.width / W || 1;
      return { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
    }
    function toCanvas(canvas, e) {
      var r = canvas.getBoundingClientRect();
      var sc = r.width / W || 1;
      return { x: (e.clientX - r.left) / sc, y: (e.clientY - r.top) / sc };
    }
    function bindPointer(canvas, down, move, up) {
      var active = false;
      canvas.addEventListener('pointerdown', function (e) {
        active = true;
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        down(e);
        e.preventDefault();
      });
      canvas.addEventListener('pointermove', function (e) {
        if (active) move(e);
      });
      function end(e) {
        if (!active) return;
        active = false;
        if (up) up(e);
      }
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
    }

    bindPointer(phone.surface,
      function (e) { var p = toPhone(e); surface.touchStart(p.x, p.y); },
      function (e) { var p = toPhone(e); surface.touchMove(p.x, p.y); },
      function () { surface.touchEnd(); });
    bindPointer(phone.slider,
      function (e) { slider.touchStart(toCanvas(phone.slider, e)); },
      function (e) { slider.touchMove(toCanvas(phone.slider, e)); },
      function () { slider.touchEnd(); });
    bindPointer(phone.dock,
      function (e) { dock.touchStart(toCanvas(phone.dock, e)); },
      function (e) { dock.touchMove(toCanvas(phone.dock, e)); },
      function () { dock.touchEnd(); });

    // 初始透镜位置
    surface.placeLens(238, 182);

    if (errors.length) {
      phone.hint.textContent = 'WebGL 初始化失败：' + errors[0];
    }

    slot.__destroy = function () {
      cleanups.forEach(function (fn) { try { fn(); } catch (e) {} });
      cleanups = [];
    };
  }

  function mountGlassStages(root) {
    var slots = root.querySelectorAll('[data-glass-stage]');
    slots.forEach(function (slot) {
      if (slot.__destroy) return;
      var phone = buildGlassPhone();
      slot.innerHTML = '';
      slot.appendChild(phone.el);
      stageSlots.push(slot);
      setTimeout(function () {
        if (!slot.isConnected) return;
        try {
          initGlassPhone(phone, slot);
        } catch (e) {
          phone.hint.textContent = 'WebGL 初始化失败，已降级';
          if (window.console) console.warn('[glass]', e);
        }
      }, 30);
    });
  }

  /* ---------------- 路由与渲染 ---------------- */
  function currentRoute() {
    var h = location.hash || '';
    if (h.indexOf('#/c/') === 0) {
      return { page: 'comp', id: decodeURIComponent(h.slice(4)) };
    }
    return { page: 'home', anchor: h === '#start' ? 'start' : (h === '#components' ? 'components' : '') };
  }

  function render() {
    destroyAllStages();
    closeSidebar();
    var main = document.getElementById('main');
    var route = currentRoute();
    if (route.page === 'comp') {
      var comp = CELL.components[route.id];
      if (comp) {
        renderComp(main, comp);
        markSidebar(comp.id);
        setTopnav('components');
      } else {
        main.innerHTML = '<div class="main-inner" style="margin-top:40px">' + H.alertEl({ type: 'warning', title: '未找到组件', description: route.id, inner: '<div style="margin-top:6px"><a href="#/">返回首页</a></div>' }) + '</div>';
        markSidebar('');
      }
      window.scrollTo(0, 0);
    } else {
      renderHome(main);
      var homeDetail = { home: true, wrap: main };
      window.__cellLastPage = { detail: homeDetail };
      document.dispatchEvent(new CustomEvent('cell:page', { detail: homeDetail }));
      markSidebar('');
      setTopnav(route.anchor === 'start' ? 'start' : 'home');
      if (route.anchor) {
        setTimeout(function () {
          var target = document.getElementById(route.anchor);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else {
        window.scrollTo(0, 0);
      }
    }
  }

  /* ---------------- 启动 ---------------- */
  renderTopbar();
  renderSidebar();
  renderFooter();
  applyTheme(readTheme());
  document.getElementById('sidebarMask').addEventListener('click', closeSidebar);
  window.addEventListener('hashchange', render);
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      document.querySelectorAll('[data-tabs]').forEach(layoutTabs);
    }, 120);
  });
  render();
})();
