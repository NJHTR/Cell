/**
 * c-slider · 滑块
 * 单值滑块：拖动 / 点击轨道更新数值，按 step 吸附。
 * 事件：input（拖动中）、change（松手）
 */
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
    /** 自定义激活色（填充条与滑块描边） */
    activeColor: { type: String, value: '' },
  },
  data: {
    inner: 0,
    percent: 0,
  },
  observers: {
    'value, min, max, step': function () {
      this._sync(this.data.value);
    },
  },
  lifetimes: {
    attached() {
      this._sync(this.data.value);
    },
    ready() {
      this._measure();
    },
  },
  methods: {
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
      if (r.value !== this.data.inner || r.percent !== this.data.percent) {
        this.setData({ inner: r.value, percent: r.percent });
      }
    },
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
      if (t.clientX !== undefined) return t.clientX;
      if (t.pageX !== undefined) return t.pageX;
      return null;
    },
    onTouchStart(e) {
      if (this.data.disabled) return;
      this._dragging = true;
      this._fromEvent(e);
    },
    onTouchMove(e) {
      if (this.data.disabled || !this._dragging) return;
      this._fromEvent(e);
    },
    onTouchEnd() {
      if (!this._dragging) return;
      this._dragging = false;
      this.triggerEvent('change', { value: this.data.inner });
    },
    _fromEvent(e) {
      const x = this._touchX(e);
      if (x === null) return;
      if (!this._rect) {
        this._measure(() => this._applyX(x));
        return;
      }
      this._applyX(x);
    },
    _applyX(x) {
      const r = this._rect;
      if (!r || !r.width) return;
      const ratio = Math.max(0, Math.min(1, (x - r.left) / r.width));
      const min = Number(this.data.min) || 0;
      const max = Number(this.data.max);
      const raw = min + ratio * ((isFinite(max) ? max : 100) - min);
      const next = this._normalize(raw);
      if (next.value !== this.data.inner) {
        this.setData({ inner: next.value, percent: next.percent });
        this.triggerEvent('input', { value: next.value });
      }
    },
  },
});
