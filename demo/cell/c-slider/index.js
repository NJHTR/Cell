/**
 * c-slider · 滑块（液态玻璃风格）
 *
 * 默认 CSS 滑块：6px 中性半透明轨道 + 实心强调色填充 + 26px 纯白圆钮（按住 / 拖动时弹起为 32px 透明玻璃透镜）。
 * 传入 src（与页面全屏背景图一致）时切换为 WebGL 液态玻璃滑块：
 *   轨道 / 填充实时采样背景 + 旋钮按住时弹起为透明玻璃凸透镜（放大 / 折射轨道与背景），松手落回纯白圆。
 * 事件：input（拖动中）、change（松手）
 */
const { SliderRenderer } = require('../glass/slider-engine');
const core = require('../glass/core');

Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 当前值（受控） */
    value: { type: Number, value: 0 },
    min: { type: Number, value: 0 },
    max: { type: Number, value: 100 },
    /** 步长（> 0） */
    step: { type: Number, value: 1 },
    disabled: { type: Boolean, value: false },
    /** 右侧显示当前数值 */
    showValue: { type: Boolean, value: false },
    /** 自定义强调色（填充；WebGL 模式填着色，默认 iOS 蓝 #007AFF / #0A84FF） */
    activeColor: { type: String, value: '' },
    /** 背景图地址：传入后启用 WebGL 液态玻璃滑块（与页面全屏背景图一致） */
    src: { type: String, value: '' },
    /** 强制使用 CSS 玻璃滑块 */
    fallback: { type: Boolean, value: false },
    /** WebGL 着色主题：light | dark */
    theme: { type: String, value: 'light' },
  },
  data: {
    inner: 0,
    percent: 0,
    dragging: false,
    stretch: 0,
    useGL: false,
    webglFailed: false,
  },
  observers: {
    'value, min, max, step': function () {
      this._sync(this.data.value);
      this._syncRendererRange();
    },
    'activeColor': function (c) {
      if (this.renderer) this.renderer.setAccent(c);
    },
    'theme': function (t) {
      if (this.renderer) this.renderer.setTheme(t);
    },
    'src, fallback': function () {
      if (!this._attached) return;
      const useGL = !!this.data.src && !this.data.fallback;
      if (useGL !== this.data.useGL) {
        this._setGL(useGL);
      } else if (this.renderer && this.data.src) {
        // 背景图变更：重建渲染器
        this._destroyRenderer();
        this._initRenderer();
      }
    },
  },
  lifetimes: {
    attached() {
      this._attached = true;
      this._win = core.getWindowInfo();
      this._sync(this.data.value);
      this.setData({ useGL: !!this.data.src && !this.data.fallback });
      this._stretch = 0;
      this._stretchTarget = 0;
      this._stretchTimer = null;
    },
    ready() {
      this._ready = true;
      if (this.data.useGL) {
        this._initRenderer();
      } else {
        this._measure();
      }
    },
    detached() {
      this._attached = false;
      if (this._stretchTimer) {
        clearTimeout(this._stretchTimer);
        this._stretchTimer = null;
      }
      this._destroyRenderer();
    },
  },
  methods: {
    _setGL(useGL) {
      this._destroyRenderer();
      this.setData({ useGL: useGL, webglFailed: false }, () => {
        if (useGL) {
          if (this._ready) this._initRenderer();
        } else {
          this._measure();
        }
      });
    },
    _destroyRenderer() {
      if (this.renderer) {
        this.renderer.destroy();
        this.renderer = null;
      }
    },
    _clamp(v) {
      const min = Number(this.data.min) || 0;
      const max = Number(this.data.max);
      return Math.max(min, Math.min(isFinite(max) ? max : 100, v));
    },
    _normalize(v) {
      const min = Number(this.data.min) || 0;
      const max = Number(this.data.max);
      const step = Number(this.data.step) > 0 ? Number(this.data.step) : 1;
      let val = Number(v);
      if (isNaN(val)) val = min;
      val = this._clamp(val);
      val = min + Math.round((val - min) / step) * step;
      val = this._clamp(parseFloat(val.toFixed(6)));
      const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      return { value: val, percent: Math.max(0, Math.min(100, pct)) };
    },
    _sync(v) {
      const r = this._normalize(v);
      if (r.value !== this.data.inner || Math.abs(r.percent - this.data.percent) > 0.001) {
        this.setData({ inner: r.value, percent: r.percent });
      }
    },
    _syncRendererRange() {
      if (!this.renderer) return;
      this.renderer.setRange(this.data.min, this.data.max, this.data.step, this.data.inner);
    },

    /* ================= CSS 玻璃滑块 ================= */
    _measure(cb) {
      const self = this;
      this.createSelectorQuery()
        .select('.cell-slider__wrap')
        .boundingClientRect(function (rect) {
          if (rect && rect.width > 0) {
            self._rect = rect;
            if (cb) cb();
          }
        })
        .exec();
    },
    _touchX(e) {
      const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      if (!t) return null;
      if (typeof t.clientX === 'number') return t.clientX;
      if (typeof t.pageX === 'number') return t.pageX;
      return null;
    },
    onTouchStart(e) {
      if (this.data.disabled) return;
      this._dragging = true;
      this.setData({ dragging: true });
      const x = this._touchX(e);
      if (x === null) return;
      if (!this._rect) {
        this._measure(() => this._cssStart(x));
        return;
      }
      this._cssStart(x);
    },
    _cssStart(x) {
      const r = this._rect;
      if (!r || !r.width) return;
      // 轨道左右各内缩 13px（旋钮半径）：圆心坐标 = 13 + (W - 26) * ratio
      const span = Math.max(1, r.width - 26);
      const thumbX = r.left + 13 + (this.data.percent / 100) * span;
      // 按在滑块附近 24px 内：抓起并相对拖动不跳变；点轨道其他位置：直接定位
      this._grab = Math.abs(x - thumbX) <= 24 ? thumbX - x : 0;
      this._vX = x;
      this._vT = Date.now();
      this._stretchTarget = 0;
      this._applyX(x + this._grab);
    },
    onTouchMove(e) {
      if (this.data.disabled || !this._dragging) return;
      const x = this._touchX(e);
      if (x === null) return;
      // 拖动速度 → 液滴沿水平方向拉伸（与 WebGL 模式一致）
      const now = Date.now();
      const dt = Math.max(8, now - (this._vT || now));
      const v = Math.abs(x - (this._vX || x)) / dt;
      this._vX = x;
      this._vT = now;
      this._pushStretch(Math.min(0.22, v * 0.22));
      if (!this._rect) {
        this._measure(() => this._applyX(x + (this._grab || 0)));
        return;
      }
      this._applyX(x + (this._grab || 0));
    },
    onTouchEnd() {
      if (!this._dragging) return;
      this._dragging = false;
      this._pushStretch(0);
      this.setData({ dragging: false });
      this.triggerEvent('change', { value: this.data.inner });
    },
    _pushStretch(target) {
      this._stretchTarget = target;
      if (this._stretchTimer) return;
      const self = this;
      const tick = () => {
        self._stretchTimer = null;
        // 手指停住时目标快速衰减到 0；松手后同样收回
        const tgt = self._dragging ? (self._stretchTarget || 0) : 0;
        self._stretchTarget = tgt * 0.55;
        const cur = self._stretch || 0;
        const next = cur + (tgt - cur) * 0.35;
        const idle = tgt < 0.003 && Math.abs(next) < 0.004;
        const val = idle ? 0 : next;
        if (idle || Math.abs(val - (self.data.stretch || 0)) > 0.004) {
          self._stretch = val;
          self.setData({ stretch: Math.round(val * 1000) / 1000 });
        }
        if (!idle) self._stretchTimer = setTimeout(tick, 16);
      };
      this._stretchTimer = setTimeout(tick, 16);
    },
    _applyX(x) {
      const r = this._rect;
      if (!r || !r.width) return;
      const span = Math.max(1, r.width - 26);
      const ratio = Math.max(0, Math.min(1, (x - r.left - 13) / span));
      const min = Number(this.data.min) || 0;
      const max = Number(this.data.max);
      const raw = min + ratio * ((isFinite(max) ? max : 100) - min);
      const next = this._normalize(raw);
      if (next.value !== this.data.inner) {
        this.setData({ inner: next.value, percent: next.percent });
        this.triggerEvent('input', { value: next.value });
      }
    },

    /* ================= WebGL 液态玻璃滑块 ================= */
    _initRenderer(retry) {
      const self = this;
      const attempt = retry || 0;
      this.createSelectorQuery()
        .select('#cellSliderCanvas')
        .fields({ node: true, size: true, rect: true })
        .exec((res) => {
          const info = res && res[0];
          if (!info || !info.node) {
            if (attempt < 3) {
              setTimeout(function () {
                self._initRenderer(attempt + 1);
              }, 120);
              return;
            }
            self._fail('canvas 节点不可用');
            return;
          }
          self._canvasRect = { left: info.left, top: info.top, width: info.width, height: info.height };
          const win = self._win || core.getWindowInfo();
          try {
            if (self.renderer) self.renderer.destroy();
            self.renderer = new SliderRenderer({
              canvas: info.node,
              rect: self._canvasRect,
              windowWidth: win.windowWidth,
              windowHeight: win.windowHeight,
              pixelRatio: win.pixelRatio,
              src: self.data.src,
              min: self.data.min,
              max: self.data.max,
              step: self.data.step,
              value: self.data.inner,
              accent: self.data.activeColor,
              theme: self.data.theme,
              onInput: (value) => {
                const r = self._normalize(value);
                self.setData({ inner: r.value, percent: r.percent });
                self.triggerEvent('input', { value: r.value });
              },
              onChange: (value) => {
                self.triggerEvent('change', { value: value });
              },
              onReady: () => {
                self.triggerEvent('ready');
              },
              onError: (msg) => self._fail(msg),
            });
          } catch (e) {
            self._fail(e && e.message ? e.message : String(e));
          }
        });
    },
    _fail(msg) {
      if (this.data.webglFailed) return;
      this.setData({ webglFailed: true }, () => this._measure());
      this.triggerEvent('error', { message: msg });
    },
    _glPoint(e) {
      const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      if (!t) return null;
      if (typeof t.x === 'number') return { x: t.x, y: t.y };
      const r = this._canvasRect || { left: 0, top: 0 };
      return { x: (t.clientX || 0) - r.left, y: (t.clientY || 0) - r.top };
    },
    onGLStart(e) {
      if (this.data.disabled || !this.renderer) return;
      const p = this._glPoint(e);
      if (!p) return;
      this.setData({ dragging: true });
      this.renderer.touchStart(p);
    },
    onGLMove(e) {
      if (this.data.disabled || !this.renderer) return;
      const p = this._glPoint(e);
      if (p) this.renderer.touchMove(p);
    },
    onGLEnd() {
      if (!this.renderer) return;
      this.setData({ dragging: false });
      this.renderer.touchEnd();
    },
  },
});
