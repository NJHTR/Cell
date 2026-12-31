/* Cell UI · 实验场 01
 * 1) CSS 3D 环形展台：自动旋转 + 拖动惯性 + 滚动联动 + 景深淡出
 * 2) 组件剖面：滚动视差 + 迷你按钮 / 开关 / 滑块
 * 3) 索引画廊：分类筛选 + 悬停微场景预览（纯 CSS）
 */
(function () {
  'use strict';

  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- 导航滚动状态 ---------------- */
  var nav = document.getElementById('ex-nav');

  /* ---------------- CSS 3D 环 ---------------- */
  var hero = document.getElementById('ring');
  var stage = document.getElementById('ring-stage');
  var ring = document.getElementById('ring');
  var items = ring ? Array.prototype.slice.call(ring.querySelectorAll('.ring__item')) : [];
  var baseAngle = -22.5;     // 让两枚前卡分列左右，把中心让给主视觉（c-button / c-switch）
  var velocity = 0;
  var autoSpeed = 7;         // deg / s
  var dragging = false;
  var hoverPause = false;
  var dragMoved = 0;
  var lastX = 0;
  var lastT = 0;
  var pointerId = null;
  var ringR = 430;
  var ringVisible = true;

  function layoutRing() {
    if (!ring || !items.length) return;
    var w = window.innerWidth;
    ringR = Math.min(452, Math.max(230, w * 0.315));
    // 移动端把卡片半径略收紧，避免前卡完全盖住中心主视觉
    if (w <= 760) ringR = Math.min(320, Math.max(200, w * 0.54));
  }

  function paintRing(angle) {
    var rad = Math.PI / 180;
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var a = angle + i * 45;
      var ar = a * rad;
      var front = (Math.cos(ar) + 1) / 2; // 1 正对镜头，0 在背面
      var op = 0.07 + 0.93 * Math.pow(front, 2.1);
      el.style.transform =
        'rotateY(' + a.toFixed(2) + 'deg) translateZ(' + ringR.toFixed(1) + 'px) rotateY(' + (-a).toFixed(2) + 'deg)';
      el.style.opacity = op.toFixed(3);
    }
  }

  if (stage && ring && items.length) {
    layoutRing();

    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      dragMoved = 0;
      lastX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      pointerId = e.pointerId;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var now = performance.now();
      var dx = e.clientX - lastX;
      var dt = Math.max(1, now - lastT) / 1000;
      dragMoved += Math.abs(dx);
      var delta = dx * 0.34;
      baseAngle += delta;
      velocity = reduced ? 0 : clamp((delta / dt), -420, 420);
      lastX = e.clientX;
      lastT = now;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      if (pointerId !== null) {
        try { stage.releasePointerCapture(pointerId); } catch (err) {}
      }
      pointerId = null;
      if (dragMoved < 3) velocity = 0;
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', function () { hoverPause = false; });
    stage.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') hoverPause = true;
    });
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        ringVisible = !!(entries[0] && entries[0].isIntersecting);
      }, { threshold: 0.02 }).observe(hero);
    }

    window.addEventListener('resize', layoutRing, { passive: true });
    // 键盘：左右方向键也可以旋转
    stage.setAttribute('tabindex', '0');
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { baseAngle -= 45; e.preventDefault(); }
      if (e.key === 'ArrowRight') { baseAngle += 45; e.preventDefault(); }
      if (e.key === 'Escape') { stage.blur(); }
    });
  }

  /* ---------------- 章节视差 ---------------- */
  var chapters = Array.prototype.slice.call(document.querySelectorAll('[data-chapter]'));

  function paintParallax(scrollY) {
    if (reduced) return;
    // 环面随滚动多转一点，像被页面带着向前
    if (hero && stage) {
      var hp = clamp(scrollY / Math.max(1, hero.offsetHeight), 0, 1.15);
      hero.style.setProperty('--type-y', (-hp * 64).toFixed(1) + 'px');
      var art = document.getElementById('hero-art');
      if (art) {
        art.style.setProperty('--art-y', (hp * 70).toFixed(1) + 'px');
        art.style.setProperty('--art-s', (1 - hp * 0.08).toFixed(3));
      }
      stage.style.setProperty('--ring-y', (hp * 60).toFixed(1) + 'px');
      stage.style.setProperty('--ring-s', (1 - hp * 0.07).toFixed(3));
    }
    for (var i = 0; i < chapters.length; i++) {
      var ch = chapters[i];
      var r = ch.getBoundingClientRect();
      if (r.bottom < -160 || r.top > window.innerHeight + 160) continue;
      var p = clamp((r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight, -1, 1);
      ch.style.setProperty('--num-y', (-p * 50).toFixed(1) + 'px');
      var card = ch.querySelector('.tilt-card');
      if (card) {
        card.style.setProperty('--ty', (-p * 24).toFixed(1) + 'px');
        card.style.setProperty('--tilt-add', (-p * 2.2).toFixed(2) + 'deg');
      }
    }
  }

  /* ---------------- 主循环 ---------------- */
  var raf = 0;
  var lastFrame = 0;
  function tick(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    var scrollY = window.scrollY || window.pageYOffset || 0;

    if (nav) {
      if (scrollY > 12) nav.setAttribute('data-scrolled', 'true');
      else nav.removeAttribute('data-scrolled');
    }

    if (ring && items.length) {
      if (!dragging) {
        if (!reduced) {
          baseAngle += velocity * dt;
          velocity *= Math.pow(0.06, dt); // 约 2.8 次/秒 衰减
          if (Math.abs(velocity) < 0.5) velocity = 0;
          if (!hoverPause && ringVisible && !document.hidden) baseAngle += autoSpeed * dt;
        }
      }
      var hp = hero ? clamp(scrollY / Math.max(1, hero.offsetHeight), 0, 1.15) : 0;
      paintRing(baseAngle + (reduced ? 0 : hp * 110));
    }
    paintParallax(scrollY);
    raf = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (raf) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopLoop(); else startLoop();
  });
  if (ring && items.length) {
    paintRing(baseAngle);
    startLoop();
  } else {
    // 没有环也给章节视差与导航状态
    startLoop();
  }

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
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- 剖面里的迷你控件 ---------------- */
  var miniBtn = document.getElementById('mini-btn');
  if (miniBtn) {
    miniBtn.addEventListener('click', function () {
      miniBtn.classList.add('is-pressed');
      window.setTimeout(function () { miniBtn.classList.remove('is-pressed'); }, 180);
    });
  }

  var miniSwitch = document.getElementById('mini-switch');
  if (miniSwitch) {
    miniSwitch.addEventListener('click', function () {
      var on = miniSwitch.classList.toggle('is-on');
      miniSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  var miniSlider = document.getElementById('mini-slider');
  if (miniSlider) {
    var valueEl = document.getElementById('mini-slider-value');
    var sliderDrag = false;
    function setSlider(v) {
      v = Math.round(clamp(v, 0, 100));
      miniSlider.style.setProperty('--v', v);
      miniSlider.setAttribute('aria-valuenow', String(v));
      if (valueEl) valueEl.textContent = String(v);
    }
    function fromEvent(e) {
      var r = miniSlider.getBoundingClientRect();
      return ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
    }
    miniSlider.addEventListener('pointerdown', function (e) {
      sliderDrag = true;
      miniSlider.classList.add('is-drag');
      try { miniSlider.setPointerCapture(e.pointerId); } catch (err) {}
      setSlider(fromEvent(e));
      e.preventDefault();
    });
    miniSlider.addEventListener('pointermove', function (e) {
      if (sliderDrag) setSlider(fromEvent(e));
    });
    function endSlider(e) {
      if (!sliderDrag) return;
      sliderDrag = false;
      miniSlider.classList.remove('is-drag');
      try { miniSlider.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    miniSlider.addEventListener('pointerup', endSlider);
    miniSlider.addEventListener('pointercancel', endSlider);
    miniSlider.addEventListener('keydown', function (e) {
      var cur = Number(miniSlider.getAttribute('aria-valuenow')) || 0;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setSlider(cur - 5); e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setSlider(cur + 5); e.preventDefault(); }
      else if (e.key === 'Home') { setSlider(0); e.preventDefault(); }
      else if (e.key === 'End') { setSlider(100); e.preventDefault(); }
    });
    setSlider(62);
  }

  /* ---------------- 索引筛选 ---------------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var posts = Array.prototype.slice.call(document.querySelectorAll('.post'));
  var countEl = document.getElementById('index-count');
  if (filterBtns.length && posts.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        var shown = 0;
        posts.forEach(function (post) {
          var match = f === 'all' || post.getAttribute('data-cat') === f;
          post.hidden = !match;
          if (match) {
            shown++;
            post.classList.add('is-in');
          }
        });
        if (countEl) countEl.textContent = String(shown);
      });
    });
  }
})();
