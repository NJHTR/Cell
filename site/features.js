/* Cell UI 展示站 · 增强特性（吸收自 liquid-glass-react 文档站与控件交互，MIT） */
(function () {
  'use strict';
  var CELL = window.CELL;
  var H = window.H;

  var pendingScroll = null;

  /* ---------------- 演示设置：外观 + 背景（作用于本页全部预览舞台） ---------------- */
  var SETTINGS_KEY = 'cell-site-demo-settings';
  var settings = { scheme: null, surface: 'plain' };
  try {
    var saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (saved) {
      if (saved.scheme === 'light' || saved.scheme === 'dark' || saved.scheme === null) settings.scheme = saved.scheme;
      if (saved.surface === 'plain' || saved.surface === 'media') settings.surface = saved.surface;
    }
  } catch (e) {}
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
  }
  function siteTheme() {
    return document.documentElement.classList.contains('cell-theme-dark') ? 'dark' : 'light';
  }
  function setSegByValue(seg, value) {
    if (!seg) return;
    var items = seg.querySelectorAll('.cell-segmented__item');
    var idx = 0;
    items.forEach(function (it, i) { if (String(it.dataset.value) === String(value)) idx = i; });
    H.setSegmented(seg, idx);
  }
  function applyDemoSettings() {
    var scheme = settings.scheme || siteTheme();
    document.querySelectorAll('.preview-frame').forEach(function (frame) {
      frame.classList.toggle('cell-theme-dark', scheme === 'dark');
      frame.classList.toggle('cell-theme-light', scheme === 'light');
      frame.dataset.surface = frame.classList.contains('is-plain') ? 'plain' : settings.surface;
    });
    // 演示设置条本身也是 c-segmented 组件
    setSegByValue(document.querySelector('[data-demo-scheme]'), settings.scheme || 'auto');
    setSegByValue(document.querySelector('[data-demo-surface]'), settings.surface);
  }
  function insertDemoSettings(wrap) {
    if (!wrap || wrap.querySelector('.demo-settings')) return;
    var demos = wrap.querySelector('.demos');
    if (!demos) return;
    var holder = document.createElement('div');
    holder.innerHTML = H.cardEl({ glass: 'none', cls: 'demo-settings', padding: '10px 14px' },
      '<div class="demo-settings__row">' +
        '<div class="ctrl-group"><span class="ctrl-label">演示外观</span>' +
          H.segmentedEl({ options: [['auto', '跟随站点'], ['light', '浅色'], ['dark', '深色']], value: settings.scheme || 'auto', size: 'small', attrs: 'data-demo-scheme' }) +
        '</div>' +
        '<div class="ctrl-group"><span class="ctrl-label">演示背景</span>' +
          H.segmentedEl({ options: [['plain', '纯色'], ['media', '图片']], value: settings.surface, size: 'small', attrs: 'data-demo-surface' }) +
        '</div>' +
        '<div class="demo-settings__hint">切换外观与背景，检验玻璃在深浅主题与图片上的表现</div>' +
      '</div>');
    var bar = holder.firstElementChild;
    bar.addEventListener('click', function (e) {
      var item = e.target.closest('.cell-segmented__item');
      if (!item || item.classList.contains('is-disabled')) return;
      var seg = item.closest('.cell-segmented');
      if (!seg) return;
      H.setSegmented(seg, Number(item.dataset.segIndex));
      if (seg.hasAttribute('data-demo-scheme')) settings.scheme = item.dataset.value === 'auto' ? null : item.dataset.value;
      else if (seg.hasAttribute('data-demo-surface')) settings.surface = item.dataset.value;
      saveSettings();
      applyDemoSettings();
    });
    demos.parentNode.insertBefore(bar, demos);
  }
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function () { setTimeout(applyDemoSettings, 0); });

  /* ---------------- 本页目录 outline + 滚动高亮 ---------------- */
  var spyObserver = null;
  function setupOutline(wrap, comp) {
    var outline = wrap && wrap.querySelector('.page-outline');
    if (!outline) return;
    if (spyObserver) { spyObserver.disconnect(); spyObserver = null; }
    var items = Array.prototype.slice.call(outline.querySelectorAll('.cell-menu__item'));
    outline.addEventListener('click', function (e) {
      var item = e.target.closest('.cell-menu__item');
      if (!item) return;
      var target = document.getElementById(item.dataset.value);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    function setActive(id) {
      items.forEach(function (l) { l.classList.toggle('is-active', l.dataset.value === id); });
    }
    var targets = Array.prototype.slice.call(wrap.querySelectorAll('[data-spy]'));
    if (!targets.length || !('IntersectionObserver' in window)) return;
    if (targets[0].id) setActive(targets[0].id);
    spyObserver = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (en) { return en.isIntersecting; })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; })[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: '-96px 0px -62% 0px', threshold: 0 });
    targets.forEach(function (t) { if (t.id) spyObserver.observe(t); });
  }

  function handlePageEvent(e) {
    var detail = e.detail || {};
    var wrap = detail.wrap;
    if (wrap && !detail.home) insertDemoSettings(wrap);
    applyDemoSettings();
    if (detail.comp) {
      setupOutline(wrap, detail.comp);
      if (pendingScroll && pendingScroll.comp === detail.comp.id) {
        var anchor = pendingScroll.anchor;
        pendingScroll = null;
        setTimeout(function () {
          var target = document.getElementById(anchor);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }
  document.addEventListener('cell:page', handlePageEvent);
  // app.js 首次渲染（同步）发生在 features.js 加载之前：这里补做一次初始化，直接刷新组件页也能看到演示设置条与本页目录
  if (window.__cellLastPage) handlePageEvent(window.__cellLastPage);

  /* ---------------- 代码块「复制」 ---------------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.cell-code-block__copy');
    if (!btn) return;
    var block = btn.closest('.cell-code-block');
    var codeEl = block && block.querySelector('.cell-code-block__code');
    if (!codeEl) return;
    var text = codeEl.textContent;
    var textEl = btn.querySelector('.cell-code-block__copy-text');
    var icEl = btn.querySelector('.cell-code-block__copy-ic');
    function done(ok) {
      block.classList.toggle('is-copied', ok);
      if (textEl) textEl.textContent = ok ? '已复制' : '复制失败';
      if (icEl) icEl.className = 'cell-code-block__copy-ic cell-ic cell-ic--' + (ok ? 'check' : 'copy');
      clearTimeout(block.__copyTimer);
      block.__copyTimer = setTimeout(function () {
        block.classList.remove('is-copied');
        if (textEl) textEl.textContent = '复制';
        if (icEl) icEl.className = 'cell-code-block__copy-ic cell-ic cell-ic--copy';
      }, 1400);
    }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        done(ok);
      } catch (err) { done(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else fallback();
  });

  /* ---------------- ⌘K / Ctrl K 命令面板 ---------------- */
  var palette = document.getElementById('palette');
  if (palette) {
    palette.innerHTML =
      '<div class="palette__mask" data-palette-close></div>' +
      '<div class="palette__panel" role="dialog" aria-modal="true" aria-label="站内搜索">' +
        '<div class="palette__field">' +
          H.searchEl({ placeholder: '搜索组件、示例或属性…', clearable: true, cls: 'palette__search', inputAttrs: 'id="paletteInput" autocomplete="off" spellcheck="false"' }) +
          H.tag('Esc', { size: 'small', type: 'info', effect: 'light', round: true, cls: 'palette__esc' }) +
        '</div>' +
        '<div class="palette__list" id="paletteList"></div>' +
      '</div>';
  }
  var paletteInput = palette && palette.querySelector('#paletteInput');
  var paletteList = palette && palette.querySelector('#paletteList');
  var searchBtn = document.getElementById('searchBtn');
  var paletteIndex = [];
  var paletteResults = [];
  var paletteActive = 0;
  var palettePrevFocus = null;

  function buildPaletteIndex() {
    paletteIndex = [];
    CELL.categories.forEach(function (cat) {
      cat.components.forEach(function (id) {
        var comp = CELL.components[id];
        if (!comp) return;
        paletteIndex.push({
          type: '组件', title: comp.cn + ' ' + comp.name, detail: comp.summary || '',
          page: comp.id, anchor: '',
          hay: (comp.cn + ' ' + comp.name + ' ' + (comp.summary || '') + ' ' + cat.name).toLowerCase(),
        });
        if (comp.article) return;
        (comp.demos || []).forEach(function (demo, i) {
          paletteIndex.push({
            type: '示例', title: comp.cn + ' · ' + demo.title, detail: demo.desc || '',
            page: comp.id, anchor: comp.id + '-demo-' + i,
            hay: (comp.cn + ' ' + comp.name + ' ' + demo.title + ' ' + (demo.desc || '')).toLowerCase(),
          });
        });
        var api = comp.api || {};
        (api.props || []).forEach(function (row) {
          paletteIndex.push({
            type: '属性', title: row[0] + ' · ' + comp.name, detail: comp.cn + ' — ' + (row[3] || ''),
            page: comp.id, anchor: 'api',
            hay: (row[0] + ' ' + comp.name + ' ' + comp.cn + ' ' + (row[3] || '')).toLowerCase(),
          });
        });
        (api.events || []).forEach(function (row) {
          paletteIndex.push({
            type: '事件', title: row[0] + ' · ' + comp.name, detail: comp.cn + ' — ' + (row[2] || ''),
            page: comp.id, anchor: 'api',
            hay: (row[0] + ' ' + comp.name + ' ' + comp.cn + ' ' + (row[2] || '')).toLowerCase(),
          });
        });
      });
    });
  }
  function scoreEntry(entry, query) {
    var words = query.toLowerCase().split(/\s+/).filter(Boolean);
    var score = 0;
    for (var i = 0; i < words.length; i++) {
      var idx = entry.hay.indexOf(words[i]);
      if (idx < 0) return -1;
      score += idx === 0 ? 8 : (idx < 12 ? 4 : 1);
      if (entry.title.toLowerCase().indexOf(words[i]) >= 0) score += 4;
    }
    return score - entry.title.length * 0.01;
  }
  function renderPalette() {
    var q = paletteInput.value.trim();
    if (!q) {
      paletteResults = paletteIndex.filter(function (en) { return en.type === '组件'; }).slice(0, 14);
    } else {
      paletteResults = paletteIndex.map(function (en) { return { en: en, s: scoreEntry(en, q) }; })
        .filter(function (x) { return x.s >= 0; })
        .sort(function (a, b) { return b.s - a.s; })
        .slice(0, 30)
        .map(function (x) { return x.en; });
    }
    paletteActive = 0;
    if (!paletteResults.length) {
      paletteList.innerHTML = H.menuEl({ items: [], emptyText: '没有匹配的组件、示例或属性', size: 'small' });
      return;
    }
    paletteList.innerHTML = H.menuEl({
      items: paletteResults.map(function (en, i) {
        return { label: en.title, desc: en.detail, tag: en.type, value: String(i) };
      }),
      value: '0',
      size: 'small',
      attrs: 'data-palette-menu',
    });
  }
  function setPaletteActive(index) {
    if (!paletteResults.length) return;
    paletteActive = (index + paletteResults.length) % paletteResults.length;
    paletteList.querySelectorAll('.cell-menu__item').forEach(function (el, i) {
      el.classList.toggle('is-active', i === paletteActive);
      if (i === paletteActive) { try { el.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
    });
  }
  function openPalette() {
    if (!palette) return;
    palettePrevFocus = document.activeElement;
    palette.hidden = false;
    document.body.classList.add('palette-open');
    if (!paletteIndex.length) buildPaletteIndex();
    paletteInput.value = '';
    renderPalette();
    setTimeout(function () { paletteInput.focus(); }, 20);
  }
  function closePalette() {
    if (!palette || palette.hidden) return;
    palette.hidden = true;
    document.body.classList.remove('palette-open');
    if (palettePrevFocus && palettePrevFocus.focus) { try { palettePrevFocus.focus(); } catch (e) {} }
  }
  function goToResult(entry) {
    closePalette();
    if (!entry) return;
    var same = location.hash === '#/c/' + entry.page;
    if (entry.anchor) pendingScroll = { comp: entry.page, anchor: entry.anchor };
    if (same) {
      var target = entry.anchor ? document.getElementById(entry.anchor) : null;
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      pendingScroll = null;
    } else {
      if (!entry.anchor) setTimeout(function () { window.scrollTo(0, 0); }, 0);
      location.hash = '#/c/' + entry.page;
    }
  }
  if (palette) {
    palette.addEventListener('click', function (e) {
      if (e.target.closest('[data-palette-close]')) { closePalette(); return; }
      var clearBtn = e.target.closest('.cell-search__clear');
      if (clearBtn) { paletteInput.value = ''; renderPalette(); paletteInput.focus(); return; }
      var item = e.target.closest('.cell-menu__item');
      if (item) goToResult(paletteResults[Number(item.dataset.value)]);
    });
    paletteList.addEventListener('pointermove', function (e) {
      var item = e.target.closest('.cell-menu__item');
      if (item) setPaletteActive(Number(item.dataset.value));
    });
    paletteInput.addEventListener('focus', function () {
      var box = paletteInput.closest('.cell-search');
      if (box) box.classList.add('is-focus');
    });
    paletteInput.addEventListener('blur', function () {
      var box = paletteInput.closest('.cell-search');
      if (box) box.classList.remove('is-focus');
    });
    paletteInput.addEventListener('input', renderPalette);
    paletteInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setPaletteActive(paletteActive + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setPaletteActive(paletteActive - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); goToResult(paletteResults[paletteActive]); }
      else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
    if (searchBtn) searchBtn.addEventListener('click', openPalette);
    window.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (palette.hidden) openPalette(); else closePalette();
      }
    });
    var kbd = searchBtn && searchBtn.querySelector('kbd');
    if (kbd) {
      var isMac = /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || '');
      kbd.textContent = isMac ? '⌘K' : 'Ctrl K';
    }
  }

  /* ---------------- 预览内交互增强：分段控件拖动 ---------------- */
  (function segmentedPreview() {
    var drag = null;
    function applyIndex(seg, index) {
      seg.querySelectorAll('.cell-segmented__item').forEach(function (it, i) {
        it.classList.toggle('is-active', i === index);
      });
      seg.dataset.active = String(index);
    }
    function setLens(seg, pos) {
      var count = Number(seg.dataset.count) || 1;
      var lens = seg.querySelector('.cell-segmented__lens');
      if (lens) lens.style.left = (pos * 100 / count).toFixed(4) + '%';
    }
    document.addEventListener('pointerdown', function (e) {
      var track = e.target.closest('.preview-frame .cell-segmented__track');
      if (!track) return;
      var seg = track.closest('.cell-segmented');
      if (!seg || seg.classList.contains('is-disabled')) return;
      var item = e.target.closest('.cell-segmented__item');
      var index = item ? Number(item.dataset.segIndex) : -1;
      drag = {
        seg: seg, track: track, pointerId: e.pointerId,
        startX: e.clientX, startIndex: index, activeIndex: Number(seg.dataset.active) || 0,
        active: false, moved: false, touched: index,
      };
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var dx = e.clientX - drag.startX;
      if (!drag.active) {
        if (Math.abs(dx) < 4) return;
        if (drag.touched !== drag.activeIndex) return; // 只有按住当前选中项才能拖
        drag.active = true;
        drag.track.classList.add('is-dragging');
      }
      drag.moved = true;
      var rect = drag.track.getBoundingClientRect();
      var count = Number(drag.seg.dataset.count) || 1;
      var itemWidth = rect.width / count;
      var raw = drag.startIndex + dx / itemWidth;
      var clamped = Math.max(0, Math.min(count - 1, raw));
      setLens(drag.seg, clamped);
      var next = Math.round(clamped);
      if (next !== drag.activeIndex) {
        var items = drag.seg.querySelectorAll('.cell-segmented__item');
        if (items[next] && !items[next].classList.contains('is-disabled')) {
          drag.activeIndex = next;
          applyIndex(drag.seg, next);
        }
      }
      e.preventDefault();
    });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.pointerId)) return;
      var d = drag;
      drag = null;
      if (d.active) {
        d.track.classList.remove('is-dragging');
        setLens(d.seg, d.activeIndex);
        return;
      }
      if (d.touched >= 0) {
        var items = d.seg.querySelectorAll('.cell-segmented__item');
        if (d.touched !== d.activeIndex && items[d.touched] && !items[d.touched].classList.contains('is-disabled')) {
          applyIndex(d.seg, d.touched);
          setLens(d.seg, d.touched);
        }
      }
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
  })();

  /* ---------------- 预览内交互增强：开关甩动 ---------------- */
  (function switchPreview() {
    var drag = null;
    document.addEventListener('pointerdown', function (e) {
      var el = e.target.closest('.preview-frame .cell-switch');
      if (!el || el.classList.contains('is-disabled')) return;
      var rect = el.getBoundingClientRect();
      var travel = Math.max(0, rect.width - rect.height);
      var on = el.classList.contains('is-on');
      drag = { el: el, pointerId: e.pointerId, startX: e.clientX, on: on, travel: travel, moved: false, raw: on ? travel : 0 };
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true;
      var knob = drag.el.querySelector('.cell-switch__knob');
      if (!knob) return;
      var base = drag.on ? drag.travel : 0;
      drag.raw = Math.max(-4, Math.min(drag.travel + 4, base + dx));
      drag.el.classList.add('is-dragging');
      knob.style.transform = 'translateX(' + drag.raw.toFixed(1) + 'px)';
    });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.pointerId)) return;
      var d = drag;
      drag = null;
      if (!d.moved) return;
      var knob = d.el.querySelector('.cell-switch__knob');
      d.el.classList.remove('is-dragging');
      if (knob) knob.style.transform = '';
      d.el.__suppressClick = true;
      setTimeout(function () { d.el.__suppressClick = false; }, 120);
      var next = d.raw > d.travel / 2;
      if (next !== d.on) {
        d.el.classList.toggle('is-on', next);
        d.el.setAttribute('aria-checked', next ? 'true' : 'false');
      }
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('click', function (e) {
      var el = e.target.closest('.cell-switch');
      if (el && el.__suppressClick) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  })();

  /* ---------------- 预览内交互增强：步进器按住连发 ---------------- */
  (function stepperPreview() {
    var hold = null;
    function clear() {
      if (!hold) return;
      clearTimeout(hold.timer);
      clearInterval(hold.interval);
      hold = null;
    }
    document.addEventListener('pointerdown', function (e) {
      var btn = e.target.closest('.preview-frame [data-stepper] [data-op]');
      if (!btn) return;
      var stepper = btn.closest('[data-stepper]');
      if (!stepper || stepper.classList.contains('is-disabled') || btn.classList.contains('is-disabled')) return;
      clear();
      hold = { btn: btn, fired: false, pointerId: e.pointerId, timer: 0, interval: 0 };
      hold.timer = setTimeout(function () {
        if (!hold) return;
        hold.fired = true;
        hold.interval = setInterval(function () {
          if (!hold) return;
          if (hold.btn.classList.contains('is-disabled')) { clear(); return; }
          hold.btn.click();
        }, 90);
      }, 420);
    });
    function end(e) {
      if (!hold || (e && e.pointerId !== hold.pointerId)) return;
      var fired = hold.fired;
      var btn = hold.btn;
      clear();
      if (fired) {
        btn.__suppressClick = true;
        setTimeout(function () { btn.__suppressClick = false; }, 120);
      }
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.preview-frame [data-stepper] [data-op]');
      if (btn && btn.__suppressClick) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  })();
})();
