/**
 * c-stepper · 步进器（数字加减）
 * 受控组件：点击 − / + 自动夹在 [min, max] 内；到达边界触发 overlimit。
 * 吸收自 liquid-glass-react 的 GlassStepper：按住不放会连续加减（420ms 后每 90ms 一步），
 * 到边界或松手即停。
 * 事件：change { value }、input { value }、overlimit { type: 'min' | 'max' }
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    value: { type: Number, value: 0 },
    min: { type: Number, value: 0 },
    max: { type: Number, value: 99 },
    step: { type: Number, value: 1 },
    disabled: { type: Boolean, value: false },
  },
  data: {
    inner: 0,
  },
  observers: {
    'value, min, max'(value, min, max) {
      const next = this._clamp(value, min, max);
      if (next !== this.data.inner) this.setData({ inner: next });
    },
  },
  lifetimes: {
    attached() {
      this.setData({ inner: this._clamp(this.data.value, this.data.min, this.data.max) });
    },
    detached() {
      this._clearHold();
    },
  },
  methods: {
    _clamp(v, min, max) {
      let n = Number(v);
      if (isNaN(n)) n = min;
      if (n < min) n = min;
      if (n > max) n = max;
      return n;
    },
    _emit(next) {
      const d = this.data;
      const value = this._clamp(next, d.min, d.max);
      if (value === d.inner) return false;
      this.setData({ inner: value });
      this.triggerEvent('input', { value: value });
      this.triggerEvent('change', { value: value });
      return true;
    },
    _step(direction) {
      const d = this.data;
      if (d.disabled) return false;
      if (direction < 0) {
        if (d.inner <= d.min) {
          this.triggerEvent('overlimit', { type: 'min' });
          return false;
        }
        return this._emit(Number((d.inner - d.step).toFixed(6)));
      }
      if (d.inner >= d.max) {
        this.triggerEvent('overlimit', { type: 'max' });
        return false;
      }
      return this._emit(Number((d.inner + d.step).toFixed(6)));
    },
    onMinus() {
      if (this._suppressTap) return;
      this._step(-1);
    },
    onPlus() {
      if (this._suppressTap) return;
      this._step(1);
    },
    _clearHold() {
      if (this._holdTimer) {
        clearTimeout(this._holdTimer);
        this._holdTimer = null;
      }
      if (this._repeatTimer) {
        clearInterval(this._repeatTimer);
        this._repeatTimer = null;
      }
    },
    onHoldStart(e) {
      if (this.data.disabled) return;
      const direction = e.currentTarget.dataset.dir === 'plus' ? 1 : -1;
      this._repeatFired = false;
      this._clearHold();
      this._holdTimer = setTimeout(() => {
        this._repeatFired = true;
        this._repeatTimer = setInterval(() => {
          if (!this._step(direction)) this._clearHold();
        }, 90);
      }, 420);
    },
    onHoldEnd() {
      this._clearHold();
      if (this._repeatFired) {
        this._repeatFired = false;
        this._suppressTap = true;
        setTimeout(() => { this._suppressTap = false; }, 80);
      }
    },
  },
});
