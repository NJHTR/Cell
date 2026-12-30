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
  function applyDemoSettings() {
    var scheme = settings.scheme || siteTheme();
    document.querySelectorAll('.preview-frame').forEach(function (frame) {
      frame.classList.toggle('cell-theme-dark', scheme === 'dark');
      frame.classList.toggle('cell-theme-light', scheme === 'light');
      frame.dataset.surface = frame.classList.contains('is-plain') ? 'plain' : settings.surface;
    });
    document.querySelectorAll('[data-demo-scheme] button').forEach(function (b) {
      b.classList.toggle('is-on', (b.dataset.value || 'auto') === (settings.scheme || 'auto'));
    });
    document.querySelectorAll('[data-demo-surface] button').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.value === settings.surface);
    });
  }
  function insertDemoSettings(wrap) {
    if (!wrap || wrap.querySelector('.demo-settings')) return;
    var demos = wrap.querySelector('.demos');
    if (!demos) return;
    var bar = document.createElement('div');
    bar.className = 'demo-settings demo-box';
    bar.innerHTML =
      '<div class="demo-controls">' +
      '<div class="ctrl-group"><span class="ctrl-label">演示外观</span><span class="seg" data-demo-scheme>' +
      '<button type="button" data-value="auto">跟随站点</button><button type="button" data-value="light">浅色</button><button type="button" data-value="dark">深色</button></span></div>' +
      '<div class="ctrl-group"><span class="ctrl-label">演示背景</span><span class="seg" data-demo-surface>' +
      '<button type="button" data-value="plain">纯色</button><button type="button" data-value="media">图片</button></span></div>' +
      '</div>' +
      '<div class="demo-settings__hint">切换外观与背景，检验玻璃在深浅主题与图片上的表现</div>';
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-value]');
      if (!btn) return;
      if (btn.closest('[data-demo-scheme]')) settings.scheme = btn.dataset.value === 'auto' ? null : btn.dataset.value;
      else if (btn.closest('[data-demo-surface]')) settings.surface = btn.dataset.value;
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
    var links = Array.prototype.slice.call(outline.querySelectorAll('.outline-link'));
    outline.addEventListener('click', function (e) {
      var btn = e.target.closest('.outline-link[data-target]');
      if (!btn) return;
      var target = document.getElementById(btn.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    function setActive(id) {
      links.forEach(function (l) { l.classList.toggle('is-active', l.dataset.target === id); });
    }
    var targets = Array.prototype.slice.call(wrap.querySelectorAll('[data-spy]'));
    if (!targets.length || !('IntersectionObserver' in window)) return;
    setActive(targets[0].id);
    spyObserver = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (en) { return en.isIntersecting; })
        .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; })[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: '-96px 0px -62% 0px', threshold: 0 });
    targets.forEach(function (t) { if (t.id) spyObserver.observe(t); });
  }

  document.addEventListener('cell:page', function (e) {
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
  });

  /* ---------------- 代码块「复制」 ---------------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var block = btn.closest('.code-block');
    var codeEl = block && block.querySelector('pre code');
    if (!codeEl) return;
    var text = codeEl.textContent;
    function done(ok) {
      btn.textContent = ok ? '已复制' : '复制失败';
      btn.classList.toggle('is-done', ok);
      clearTimeout(btn.__copyTimer);
      btn.__copyTimer = setTimeout(function () { btn.textContent = '复制'; btn.classList.remove('is-done'); }, 1400);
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
  var paletteInput = document.getElementById('paletteInput');
  var paletteList = document.getElementById('paletteList');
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
      paletteList.innerHTML = '<div class="palette__empty">没有匹配的组件、示例或属性</div>';
      return;
    }
    paletteList.innerHTML = paletteResults.map(function (en, i) {
      return '<button type="button" class="palette__item' + (i === 0 ? ' is-active' : '') + '" data-index="' + i + '">' +
        '<span class="palette__type">' + H.esc(en.type) + '</span>' +
        '<span class="palette__text"><span class="palette__title">' + H.esc(en.title) + '</span><span class="palette__detail">' + H.esc(en.detail) + '</span></span>' +
        '</button>';
    }).join('');
  }
  function setPaletteActive(index) {
    if (!paletteResults.length) return;
    paletteActive = (index + paletteResults.length) % paletteResults.length;
    paletteList.querySelectorAll('.palette__item').forEach(function (el, i) {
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
      var item = e.target.closest('.palette__item');
      if (item) goToResult(paletteResults[Number(item.dataset.index)]);
    });
    paletteList.addEventListener('pointermove', function (e) {
      var item = e.target.closest('.palette__item');
      if (item) setPaletteActive(Number(item.dataset.index));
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
