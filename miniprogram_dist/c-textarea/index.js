/**
 * c-textarea · 多行文本域
 * 受控组件：监听 input 写回 value；支持字数统计、自动高度、禁用 / 只读。
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 文本内容（受控） */
    value: { type: String, value: '' },
    placeholder: { type: String, value: '请输入' },
    /** 最大长度，-1 不限制 */
    maxlength: { type: Number, value: 200 },
    /** 显示字数统计 */
    showCount: { type: Boolean, value: false },
    /** 高度随内容自动增长 */
    autoHeight: { type: Boolean, value: false },
    /** 固定高度（autoHeight=false 时生效） */
    height: { type: String, value: '96px' },
    disabled: { type: Boolean, value: false },
    readonly: { type: Boolean, value: false },
  },
  data: {
    inner: '',
    focused: false,
    countText: '0',
  },
  observers: {
    value(v) {
      if (v !== this.data.inner) {
        this.setData({ inner: v, countText: this._count(v) });
      }
    },
    maxlength() {
      this.setData({ countText: this._count(this.data.inner) });
    },
  },
  lifetimes: {
    attached() {
      this.setData({ inner: this.data.value, countText: this._count(this.data.value) });
    },
  },
  methods: {
    _count(v) {
      const text = v || '';
      const max = this.data.maxlength;
      return max > 0 ? text.length + '/' + max : String(text.length);
    },
    onInput(e) {
      const value = e.detail.value;
      this.setData({ inner: value, countText: this._count(value) });
      this.triggerEvent('input', { value: value });
    },
    onFocus(e) {
      this.setData({ focused: true });
      this.triggerEvent('focus', e.detail);
    },
    onBlur(e) {
      this.setData({ focused: false });
      this.triggerEvent('blur', { value: e.detail.value });
    },
  },
});
