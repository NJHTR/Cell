/* Cell UI · 实验场 01 — Liquid glass, in hand.
 * 1) 顶部导航滚动状态 + 滚动揭示
 * 2) 设备滚动叙事：按可视中心切换手机三张渲染图与步骤文案
 * 3) 拆解：滚动逐帧爆炸图（旋转 / 平移 / 展开 / 镜头推拉）+ 点击图层看隔离特写
 * 4) Playground：真实可按 / 可拨 / 可拖的液态玻璃控件
 */
(function () {
  'use strict';

  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------------- 顶部导航 ---------------- */
  var hdr = document.getElementById('site-header');

  /* ---------------- 滚动揭示 ---------------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- 设备滚动叙事 ---------------- */
  var story = document.getElementById('story');
  var storyImgs = story ? Array.prototype.slice.call(story.querySelectorAll('.story__img')) : [];
  var storySteps = story ? Array.prototype.slice.call(story.querySelectorAll('.story__step')) : [];
  var activeStep = -1;

  function setStep(idx) {
    if (idx === activeStep) return;
    activeStep = idx;
    if (story) story.setAttribute('data-step', String(idx));
    storyImgs.forEach(function (img, i) { img.classList.toggle('is-active', i === idx); });
    storySteps.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
  }

  var scrollTicking = false;
  function onScrollFrame() {
    scrollTicking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (hdr) {
      if (y > 10) hdr.setAttribute('data-scrolled', 'true');
      else hdr.removeAttribute('data-scrolled');
    }
    if (story && storySteps.length) {
      var vh = window.innerHeight;
      var rect = story.getBoundingClientRect();
      // 当前步骤：中心离视口中心最近的 step
      var best = 0, bestD = Infinity;
      for (var i = 0; i < storySteps.length; i++) {
        var r = storySteps[i].getBoundingClientRect();
        var c = r.top + r.height * 0.5;
        var d = Math.abs(c - vh * 0.5);
        if (d < bestD) { bestD = d; best = i; }
      }
      // 桌面端：进入故事区前保持第 1 步；移动端按最近步骤展示
      if (rect.bottom < vh * 0.2) best = storySteps.length - 1;
      setStep(best);
    }
    updateExploded();
    updateJourney();
  }
  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScrollFrame();

  /* ---------------- 拆解：滚动爆炸图 + 图层聚焦 ---------------- */
  var exRoot = document.getElementById('exploded');
  var exCanvas = document.getElementById('ex-canvas');
  var exStage = document.getElementById('ex-stage');
  var exCard = document.getElementById('ex-card');
  var exCardTag = document.getElementById('ex-card-tag');
  var exTitle = document.getElementById('ex-title');
  var exDesc = document.getElementById('ex-desc');
  var exSpecs = document.getElementById('ex-specs');
  var exClose = document.getElementById('ex-close');
  var exLabelBtns = exRoot ? Array.prototype.slice.call(exRoot.querySelectorAll('.ex-label')) : [];
  var exLayerBtns = exRoot ? Array.prototype.slice.call(exRoot.querySelectorAll('.layer-btn')) : [];
  var EX_LAYERS = {
    screen: {
      tag: '01 / 04 · DISPLAY GLASS', title: '屏幕玻璃 · Display Glass',
      desc: '6.1″ 玻璃面板与灵动岛：锁屏时钟、磨砂小组件、音乐卡片和圆环电量都落在这一层之下，屏幕本身还带一层清漆反射。',
      specs: [['材质', 'Ion-exchange 玻璃'], ['尺寸', '6.1″ · R 0.30'], ['表面', '1.5px 发丝边 · Dynamic Island']]
    },
    frame: {
      tag: '02 / 04 · TITANIUM FRAME', title: '钛金属中框 · Titanium Frame',
      desc: '一体成型的钛金属边框，把耳机孔、扬声器、天线断点都收进圆角里；四枚实体按键在拆解时仍留在框中。',
      specs: [['材质', 'Grade 5 钛金属'], ['按键', '电源 · 音量 ×2 · 操作键'], ['工艺', '喷砂 + 高光倒角']]
    },
    back: {
      tag: '03 / 04 · BACK GLASS', title: '玻璃背板 · Back Glass',
      desc: '一整块深蓝玻璃背板，清漆层反射影棚的冷蓝与暖橙光；上面没有 logo，只留给光影。',
      specs: [['材质', '深蓝玻璃'], ['镀层', 'Coat 0.9'], ['厚度', '0.045']]
    },
    camera: {
      tag: '04 / 04 · CAMERA MODULE', title: '三摄模组 · Camera Module',
      desc: '拆解时三摄模组会翻转过来：玻璃岛、三枚金属镜环、镜片与闪光灯 / LiDAR 作为一组独立部件悬浮在右侧。',
      specs: [['镜片', '3 × 玻璃镜组'], ['镜环', '金属抛光'], ['附件', '闪光灯 + LiDAR']]
    }
  };
  var EX_FALLBACK = {
    screen: [[0.156, 0.607]], frame: [[0.480, 0.516]], back: [[0.741, 0.431]], camera: [[0.867, 0.417]]
  };
  var EX_LABEL_OFFSET = { screen: [26, -46], frame: [42, -56], back: [46, 58], camera: [30, -48] };
  var exCtx = exCanvas && exCanvas.getContext ? exCanvas.getContext('2d') : null;
  var exFrames = [];
  var exLayerImgs = {};
  var exMeta = null;
  var exProgress = 0;
  var exFocus = null;
  var exFocusAt = 0;
  var EX_N = 40;

  function exPad(n) { return n < 10 ? '0' + n : String(n); }
  if (exRoot && exCanvas && exCtx) {
    for (var fi = 1; fi <= EX_N; fi++) {
      var im = new Image();
      im.src = './assets/exploded/frame-' + exPad(fi) + '.webp';
      im.onload = function () { if (!exFocus) exDraw(); };
      exFrames.push(im);
    }
    Object.keys(EX_LAYERS).forEach(function (k) {
      var li = new Image();
      li.src = './assets/exploded/layers/' + k + '.webp';
      li.onload = function () { if (exFocus === k) exDraw(); };
      exLayerImgs[k] = li;
    });
    if (window.fetch) {
      window.fetch('./assets/exploded/meta.json').then(function (r) { return r.json(); }).then(function (m) {
        exMeta = m;
        updateExploded();
      }).catch(function () {});
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { exSize(); }).observe(exStage);
    }
    window.addEventListener('resize', exSize, { passive: true });
    exSize();
  }

  function exSize() {
    if (!exCanvas || !exStage) return;
    var r = exStage.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(r.width * dpr));
    var h = Math.max(1, Math.round(r.height * dpr));
    if (exCanvas.width !== w || exCanvas.height !== h) {
      exCanvas.width = w;
      exCanvas.height = h;
    }
    exDraw();
  }

  function exDraw() {
    if (!exCtx || !exCanvas) return;
    var w = exCanvas.width, h = exCanvas.height;
    exCtx.clearRect(0, 0, w, h);
    if (exFocus) {
      var li = exLayerImgs[exFocus];
      if (li && li.complete && li.naturalWidth) {
        var m = 0.035;
        var sc = Math.min((w * (1 - m * 2)) / li.naturalWidth, (h * (1 - m * 2)) / li.naturalHeight);
        var dw = li.naturalWidth * sc, dh = li.naturalHeight * sc;
        exCtx.drawImage(li, (w - dw) / 2, (h - dh) / 2, dw, dh);
      }
      return;
    }
    var n = exFrames.length - 1;
    if (n < 0) return;
    var idx = Math.round(clamp(exProgress, 0, 1) * n);
    var im = exFrames[idx];
    if (im && im.complete && im.naturalWidth) exCtx.drawImage(im, 0, 0, w, h);
  }

  function exSetSpecs(rows) {
    if (!exSpecs) return;
    exSpecs.innerHTML = '';
    rows.forEach(function (row) {
      var div = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = row[0];
      var dd = document.createElement('dd'); dd.textContent = row[1];
      div.appendChild(dt); div.appendChild(dd);
      exSpecs.appendChild(div);
    });
  }
  function exFocusLayer(key) {
    if (!exRoot || !EX_LAYERS[key] || !exCard) return;
    exFocus = key;
    exFocusAt = exProgress;
    exRoot.classList.add('is-focused');
    var info = EX_LAYERS[key];
    if (exCardTag) exCardTag.textContent = info.tag;
    if (exTitle) exTitle.textContent = info.title;
    if (exDesc) exDesc.textContent = info.desc;
    exSetSpecs(info.specs);
    exCard.hidden = false;
    // 重新触发入场动画
    exCard.style.animation = 'none';
    void exCard.offsetWidth;
    exCard.style.animation = '';
    exLayerBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-layer') === key); });
    exLabelBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-layer') === key);
      b.classList.remove('is-visible');
      b.style.opacity = '0';
    });
    exDraw();
  }
  function exCloseFocus() {
    if (!exRoot || !exFocus) return;
    exFocus = null;
    exRoot.classList.remove('is-focused');
    if (exCard) exCard.hidden = true;
    exLayerBtns.forEach(function (b) { b.classList.remove('is-active'); });
    exLabelBtns.forEach(function (b) { b.classList.remove('is-active'); });
    updateExploded();
  }
  function updateExploded() {
    if (!exRoot) return;
    var vh = window.innerHeight;
    var rect = exRoot.getBoundingClientRect();
    var total = Math.max(1, exRoot.offsetHeight - vh);
    var p = clamp(-rect.top / total, 0, 1);
    exProgress = p;
    if (exFocus && Math.abs(p - exFocusAt) > 0.03) exCloseFocus();
    if (!exFocus) {
      var maxIdx = EX_N - 1;
      var pos = p * maxIdx;
      var fi1 = Math.floor(pos);
      var ff = pos - fi1;
      var fi2 = Math.min(maxIdx, fi1 + 1);
      var on = p > 0.62 ? clamp((p - 0.62) / 0.16, 0, 1) : 0;
      exLabelBtns.forEach(function (btn) {
        var key = btn.getAttribute('data-layer');
        var p1, p2;
        if (exMeta && exMeta.anchors && exMeta.anchors[key]) {
          p1 = exMeta.anchors[key][fi1] || [0.5, 0.5];
          p2 = exMeta.anchors[key][fi2] || p1;
        } else {
          var end = (EX_FALLBACK[key] && EX_FALLBACK[key][0]) || [0.5, 0.5];
          p1 = [0.5 + (end[0] - 0.5) * (fi1 / maxIdx), 0.5 + (end[1] - 0.5) * (fi1 / maxIdx)];
          p2 = [0.5 + (end[0] - 0.5) * (fi2 / maxIdx), 0.5 + (end[1] - 0.5) * (fi2 / maxIdx)];
        }
        var u = p1[0] + (p2[0] - p1[0]) * ff;
        var v = p1[1] + (p2[1] - p1[1]) * ff;
        var off = EX_LABEL_OFFSET[key] || [0, 0];
        btn.style.left = (u * 100).toFixed(2) + '%';
        btn.style.top = ((1 - v) * 100).toFixed(2) + '%';
        btn.style.transform = 'translate(-50%, -50%) translate(' + off[0] + 'px, ' + off[1] + 'px)';
        btn.style.opacity = on.toFixed(3);
        btn.classList.toggle('is-visible', on > 0.5);
      });
    }
    exDraw();
  }
  exLabelBtns.forEach(function (btn) {
    btn.addEventListener('click', function () { exFocusLayer(btn.getAttribute('data-layer')); });
  });
  exLayerBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-layer');
      if (exFocus === key) exCloseFocus();
      else exFocusLayer(key);
    });
  });
  if (exClose) exClose.addEventListener('click', exCloseFocus);
  if (exCanvas) {
    exCanvas.addEventListener('click', function () { if (exFocus) exCloseFocus(); });
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && exFocus) exCloseFocus();
  });
  updateExploded();

  /* ---------------- 贯穿全页的手机：Hero → 概览停靠 → On Device → 拆解舞台 ---------------- */
  var jp = document.getElementById('jp');
  var jpCanvas = document.getElementById('jp-canvas');
  var jpCtx = jpCanvas && jpCanvas.getContext ? jpCanvas.getContext('2d') : null;
  var JOURNEY_ON = false;
  var jpM = null;
  var JP_N = 30;
  var jpHero = new Image(); jpHero.src = './assets/device/phone-hero.webp';
  var jpFrames = [];
  var jpExFirst = new Image(); jpExFirst.src = './assets/exploded/frame-01.webp';
  for (var jfi = 1; jfi <= JP_N; jfi++) {
    var jfiImg = new Image();
    jfiImg.src = './assets/journey/frame-' + exPad(jfi) + '.webp';
    jfiImg.onload = function () { if (JOURNEY_ON) updateJourney(); };
    jpFrames.push(jfiImg);
  }
  var jpMedia = window.matchMedia ? window.matchMedia('(min-width: 981px)') : null;

  function jpClamp(v) { return Math.max(0, Math.min(1, v)); }
  function jpSmooth(v) { v = jpClamp(v); return v * v * (3 - 2 * v); }
  function jpLerp(a, b, k) { return a + (b - a) * k; }
  function jpOffset(el) { var y = 0, e = el; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }
  function jpCenter(el) { return jpOffset(el) + el.offsetHeight * 0.5; }
  function jpRect(el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  function jpLerpRect(a, b, k) { return { x: jpLerp(a.x, b.x, k), y: jpLerp(a.y, b.y, k), w: jpLerp(a.w, b.w, k), h: jpLerp(a.h, b.h, k) }; }

  function jpMeasure() {
    var heroSlot = document.querySelector('.phone-frame');
    var parkSlot = document.getElementById('jp-park');
    var storySlot = document.querySelector('.story__stack');
    var exSection = document.getElementById('exploded');
    var exStageEl = document.getElementById('ex-stage');
    if (!heroSlot || !parkSlot || !storySlot || !exSection || !exStageEl || !storySteps.length) return null;
    var vh = window.innerHeight;
    var ycHero = jpCenter(heroSlot) - vh * 0.47;
    var ycPark = jpCenter(parkSlot) - vh * 0.47;
    var storyGrid = document.querySelector('.story__grid');
    var yDock = jpOffset(storyGrid || storySlot) - 94;
    var yc = storySteps.map(function (el) { return jpCenter(el) - vh * 0.5; });
    var yEx = jpOffset(exSection);
    var a0 = Math.max(0, ycHero);
    var a1 = Math.max(a0 + vh * 0.3, ycPark - vh * 0.22);
    if (a1 > ycPark - 20) a1 = Math.max(a0 + 60, ycPark - 20);
    var b0 = Math.max(a1 + 40, ycPark + vh * 0.08);
    var b1 = yDock;
    if (b0 > b1 - vh * 0.35) b0 = b1 - Math.max(vh * 0.5, 200);
    if (b0 <= a1 + 10) b0 = a1 + 10;
    if (b1 <= b0 + 10) b1 = b0 + 10;
    var c0 = Math.max(yc[0], b1 + 1);
    var c1 = Math.max(yc[1], c0 + 1);
    var c2 = Math.max(yc[2], c1 + 1);
    var d1 = yEx;
    var d0 = d1 - vh * 0.82;
    if (d0 < c2 + 40) d0 = Math.min(d1 - vh * 0.25, c2 + 40);
    if (d0 <= c2) d0 = Math.min(d1 - 1, c2 + 1);
    if (d0 >= d1) d0 = d1 - 1;
    return { vh: vh, heroSlot: heroSlot, parkSlot: parkSlot, storySlot: storySlot, exStage: exStageEl, a0: a0, a1: a1, b0: b0, b1: b1, c0: c0, c1: c1, c2: c2, d0: d0, d1: d1 };
  }

  function jpPlace(box, rot, opacity) {
    jpCanvas.style.width = box.w.toFixed(2) + 'px';
    jpCanvas.style.height = box.h.toFixed(2) + 'px';
    jpCanvas.style.transform = 'translate3d(' + box.x.toFixed(2) + 'px,' + box.y.toFixed(2) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
    jpCanvas.style.opacity = opacity.toFixed(3);
  }

  function jpDrawFrame(img, box, flip, maskK) {
    if (!jpCtx) return;
    var cw = jpCanvas.width, ch = jpCanvas.height;
    jpCtx.setTransform(1, 0, 0, 1, 0, 0);
    jpCtx.clearRect(0, 0, cw, ch);
    if (!img || !img.complete || !img.naturalWidth || !box.w || !box.h) return;
    jpCtx.setTransform(cw / box.w, 0, 0, ch / box.h, 0, 0);
    var bw = box.w, bh = box.h;
    var ia = img.naturalWidth / img.naturalHeight;
    var dw, dh;
    if (ia > bw / bh) { dw = bw; dh = bw / ia; } else { dh = bh; dw = bh * ia; }
    var k = Math.abs(Math.cos(flip || 0));
    if (k < 0.015) { jpCtx.setTransform(1, 0, 0, 1, 0, 0); return; }
    var fw = dw * k;
    jpCtx.drawImage(img, (bw - fw) / 2, (bh - dh) / 2, fw, dh);
    if (maskK && maskK > 0.01) {
      jpCtx.globalCompositeOperation = 'destination-out';
      var g = jpCtx.createLinearGradient(0, bh * 0.64, 0, bh);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,' + (0.98 * jpClamp(maskK)).toFixed(3) + ')');
      jpCtx.fillStyle = g;
      jpCtx.fillRect(0, bh * 0.64, bw, bh * 0.36);
      jpCtx.globalCompositeOperation = 'source-over';
    }
    jpCtx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function updateJourney() {
    if (!JOURNEY_ON || !jpM || !jp || !jpCanvas || !jpCtx) return;
    var y = window.scrollY || 0;
    var M = jpM;
    if (y >= M.d1) {
      jpCanvas.style.opacity = '0';
      jp.dataset.phase = 'off';
      if (exRoot) exRoot.classList.remove('is-awaiting');
      return;
    }
    if (exRoot) exRoot.classList.add('is-awaiting');
    var heroRect = jpRect(M.heroSlot), parkRect = jpRect(M.parkSlot), storyRect = jpRect(M.storySlot), exRect = jpRect(M.exStage);
    var box, rot = 0, img = null, flip = 0, tone = 'light', phase = 'hero', maskK = 0;
    if (y <= M.a1) {
      var sA = y <= M.a0 ? 0 : jpSmooth((y - M.a0) / (M.a1 - M.a0));
      box = jpLerpRect(heroRect, parkRect, sA);
      rot = jpLerp(2, -3, sA);
      img = jpHero;
      phase = sA <= 0 ? 'hero' : 'leave';
      jp.dataset.frame = 'hero';
    } else if (y <= M.b0) {
      box = parkRect; rot = -3; img = jpHero; phase = 'park';
      jp.dataset.frame = 'hero';
    } else if (y <= M.b1) {
      var sB = jpSmooth((y - M.b0) / (M.b1 - M.b0));
      box = jpLerpRect(parkRect, storyRect, sB);
      rot = jpLerp(-3, 0, sB);
      var fi = Math.round(jpClamp(sB / 3) * (JP_N - 1));
      img = jpFrames[fi];
      phase = 'dock'; tone = sB > 0.5 ? 'dark' : 'light';
      jp.dataset.frame = String(fi + 1);
    } else if (y <= M.d0) {
      box = storyRect; rot = 0;
      var tC;
      if (y <= M.c0) tC = 1 / 3;
      else if (y <= M.c1) tC = jpLerp(1 / 3, 2 / 3, jpSmooth((y - M.c0) / (M.c1 - M.c0)));
      else if (y <= M.c2) tC = jpLerp(2 / 3, 1, jpSmooth((y - M.c1) / (M.c2 - M.c1)));
      else tC = 1;
      var fiC = Math.round(tC * (JP_N - 1));
      img = jpFrames[fiC];
      phase = 'story'; tone = 'dark';
      maskK = Math.min(jpSmooth((tC - 0.40) / 0.12), 1 - jpSmooth((tC - 0.80) / 0.10));
      if (maskK < 0) maskK = 0;
      jp.dataset.frame = String(fiC + 1);
    } else {
      var sD = jpSmooth((y - M.d0) / (M.d1 - M.d0));
      box = jpLerpRect(storyRect, exRect, sD);
      flip = Math.PI * sD;
      img = sD < 0.5 ? jpFrames[JP_N - 1] : jpExFirst;
      phase = 'flight'; tone = sD < 0.55 ? 'dark' : 'light';
      jp.dataset.frame = sD < 0.5 ? String(JP_N) : 'ex1';
    }
    jp.dataset.phase = phase;
    jp.dataset.tone = tone;
    jpPlace(box, rot, 1);
    jpDrawFrame(img, box, flip, maskK);
  }

  function jpInit() {
    if (!jp || !jpCanvas || !jpCtx) return;
    var enable = !reduced && (!jpMedia || jpMedia.matches);
    if (enable) {
      JOURNEY_ON = true;
      document.body.classList.add('journey-on');
      jpM = jpMeasure();
      updateJourney();
    } else {
      JOURNEY_ON = false;
      document.body.classList.remove('journey-on');
      jpCanvas.style.opacity = '0';
      jp.dataset.phase = 'off';
      if (exRoot) exRoot.classList.remove('is-awaiting');
    }
  }
  function jpRemeasure() {
    if (!JOURNEY_ON) return;
    jpM = jpMeasure();
    updateJourney();
  }
  window.addEventListener('resize', jpRemeasure, { passive: true });
  window.addEventListener('load', jpRemeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(jpRemeasure);
  if (jpMedia && jpMedia.addEventListener) jpMedia.addEventListener('change', jpInit);
  jpInit();
  [150, 450, 900, 1500, 2400].forEach(function (ms) { window.setTimeout(jpRemeasure, ms); });

  /* ---------------- Playground 控件 ---------------- */
  var readBtn = document.getElementById('read-btn');
  var readSwitch = document.getElementById('read-switch');
  var readSlider = document.getElementById('read-slider');

  var bigBtn = document.getElementById('big-btn');
  if (bigBtn) {
    var btnTimer = 0;
    bigBtn.addEventListener('click', function () {
      bigBtn.classList.add('is-pressed');
      if (readBtn) readBtn.textContent = 'PRESSED';
      window.clearTimeout(btnTimer);
      btnTimer = window.setTimeout(function () {
        bigBtn.classList.remove('is-pressed');
        if (readBtn) readBtn.textContent = 'READY';
      }, 520);
    });
  }

  var bigSwitch = document.getElementById('big-switch');
  if (bigSwitch) {
    bigSwitch.addEventListener('click', function () {
      var on = bigSwitch.classList.toggle('is-on');
      bigSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
      if (readSwitch) readSwitch.textContent = on ? 'ON' : 'OFF';
    });
  }

  var bigSlider = document.getElementById('big-slider');
  if (bigSlider) {
    var sliderDrag = false;
    function setSlider(v) {
      v = Math.round(clamp(v, 0, 100));
      bigSlider.style.setProperty('--v', v);
      bigSlider.setAttribute('aria-valuenow', String(v));
      if (readSlider) readSlider.textContent = String(v);
    }
    function fromEvent(e) {
      var r = bigSlider.getBoundingClientRect();
      return ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
    }
    bigSlider.addEventListener('pointerdown', function (e) {
      sliderDrag = true;
      bigSlider.classList.add('is-drag');
      try { bigSlider.setPointerCapture(e.pointerId); } catch (err) {}
      setSlider(fromEvent(e));
      e.preventDefault();
    });
    bigSlider.addEventListener('pointermove', function (e) {
      if (sliderDrag) setSlider(fromEvent(e));
    });
    function endSlider(e) {
      if (!sliderDrag) return;
      sliderDrag = false;
      bigSlider.classList.remove('is-drag');
      try { bigSlider.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    bigSlider.addEventListener('pointerup', endSlider);
    bigSlider.addEventListener('pointercancel', endSlider);
    bigSlider.addEventListener('keydown', function (e) {
      var cur = Number(bigSlider.getAttribute('aria-valuenow')) || 0;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setSlider(cur - 5); e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setSlider(cur + 5); e.preventDefault(); }
      else if (e.key === 'Home') { setSlider(0); e.preventDefault(); }
      else if (e.key === 'End') { setSlider(100); e.preventDefault(); }
    });
    setSlider(62);
  }
})();
