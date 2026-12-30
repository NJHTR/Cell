/**
 * c-stepper · 步进器（数字加减）
 * 受控组件：点击 − / + 自动夹在 [min, max] 内；到达边界触发 overlimit。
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
      if (value === d.inner) return;
      this.setData({ inner: value });
      this.triggerEvent('input', { value: value });
      this.triggerEvent('change', { value: value });
    },
    onMinus() {
      const d = this.data;
      if (d.disabled) return;
      if (d.inner <= d.min) {
        this.triggerEvent('overlimit', { type: 'min' });
        return;
      }
      this._emit(Number((d.inner - d.step).toFixed(6)));
    },
    onPlus() {
      const d = this.data;
      if (d.disabled) return;
      if (d.inner >= d.max) {
        this.triggerEvent('overlimit', { type: 'max' });
        return;
      }
      this._emit(Number((d.inner + d.step).toFixed(6)));
    },
  },
});
