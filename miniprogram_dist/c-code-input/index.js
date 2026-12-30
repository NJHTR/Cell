/**
 * c-code-input · 验证码输入框（分格）
 * 一个透明原生 input 覆盖在分格外观之上；输入满 length 位触发 complete。
 * 事件：input { value }、complete { value }、focus、blur { value }
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 当前验证码（受控） */
    value: { type: String, value: '' },
    /** 位数 */
    length: { type: Number, value: 6 },
    /** 输入类型：number 仅数字 | text 任意字符 */
    type: { type: String, value: 'number' },
    /** 掩码显示（圆点） */
    mask: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    /** 挂载后自动聚焦 */
    autoFocus: { type: Boolean, value: false },
  },
  data: {
    inner: '',
    cells: [],
    focused: false,
  },
  observers: {
    'value, length, mask, disabled'(value, length, mask, disabled) {
      const v = (value || '').slice(0, length);
      this.setData({
        inner: v,
        cells: this._cells(v, length, mask, disabled),
      });
    },
  },
  lifetimes: {
    attached() {
      const d = this.data;
      this.setData({
        inner: (d.value || '').slice(0, d.length),
        cells: this._cells(d.value || '', d.length, d.mask, d.disabled),
        focused: d.autoFocus && !d.disabled,
      });
    },
  },
  methods: {
    _cells(value, length, mask, disabled) {
      const v = (value || '').slice(0, length);
      const activeIndex = !disabled && v.length < length ? v.length : -1;
      const list = [];
      for (let i = 0; i < length; i++) {
        const ch = v[i] || '';
        list.push({
          filled: !!ch,
          masked: mask ? '•' : ch,
          active: i === activeIndex,
        });
      }
      return list;
    },
    onInput(e) {
      const d = this.data;
      let value = e.detail.value || '';
      if (d.type === 'number') value = value.replace(/[^\d]/g, '');
      value = value.slice(0, d.length);
      this.setData({
        inner: value,
        cells: this._cells(value, d.length, d.mask, d.disabled),
        focused: true,
      });
      this.triggerEvent('input', { value: value });
      if (value.length === d.length) {
        this.triggerEvent('complete', { value: value });
      }
    },
    onFocus() {
      if (this.data.disabled) return;
      this.setData({ focused: true });
      this.triggerEvent('focus');
    },
    onBlur() {
      this.setData({ focused: false });
      this.triggerEvent('blur', { value: this.data.inner });
    },
  },
});
