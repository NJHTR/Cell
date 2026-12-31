/* Cell UI · 实验场 01 — Liquid glass, in hand.
 * 1) 顶部导航滚动状态 + 滚动揭示
 * 2) 设备滚动叙事：按可视中心切换手机三张渲染图与步骤文案
 * 3) Playground：真实可按 / 可拨 / 可拖的液态玻璃控件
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
  var storyDots = story ? Array.prototype.slice.call(story.querySelectorAll('.story__dots span')) : [];
  var storyBar = document.getElementById('story-bar');
  var storyLabel = document.getElementById('story-label');
  var storyFraction = document.getElementById('story-fraction');
  var LABELS = ['01 / 03 — FRONT', '02 / 03 — SCREEN DETAIL', '03 / 03 — BACK'];
  var FRACTIONS = ['01 / 03', '02 / 03', '03 / 03'];
  var activeStep = -1;

  function setStep(idx) {
    if (idx === activeStep) return;
    activeStep = idx;
    if (story) story.setAttribute('data-step', String(idx));
    storyImgs.forEach(function (img, i) { img.classList.toggle('is-active', i === idx); });
    storySteps.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
    storyDots.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
    if (storyLabel) storyLabel.textContent = LABELS[idx];
    if (storyFraction) storyFraction.textContent = FRACTIONS[idx];
  }

  var scrollTicking = false;
  function onScrollFrame() {
    scrollTicking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (hdr) {
      if (y > 10) hdr.setAttribute('data-scrolled', 'true');
      else hdr.removeAttribute('data-scrolled');
    }
    if (!story || !storySteps.length) return;
    var vh = window.innerHeight;
    var rect = story.getBoundingClientRect();
    // 进度条：故事区从顶部进入粘性位置到结束
    var total = Math.max(1, rect.height - vh);
    var p = clamp(-rect.top / total, 0, 1);
    if (storyBar) storyBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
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
  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScrollFrame();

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
