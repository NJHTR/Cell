/**
 * c-input · 输入框
 * 受控组件：监听 input 事件写回 value；支持密码 / 数字键盘、清空按钮、前后图标插槽。
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 输入内容（受控） */
    value: { type: String, value: '' },
    /** 输入类型：text | password | number | digit | idcard */
    type: { type: String, value: 'text' },
    placeholder: { type: String, value: '请输入' },
    disabled: { type: Boolean, value: false },
    readonly: { type: Boolean, value: false },
    /** 显示清空按钮 */
    clearable: { type: Boolean, value: false },
    /** 最大长度，-1 不限制 */
    maxlength: { type: Number, value: -1 },
    /** 左侧内置图标名 */
    prefixIcon: { type: String, value: '' },
    /** 右侧内置图标名 */
    suffixIcon: { type: String, value: '' },
    /** 对齐：left | center | right */
    align: { type: String, value: 'left' },
    /** 尺寸：default | large */
    size: { type: String, value: 'default' },
    /** 键盘确认键文案：done | send | search | next | go */
    confirmType: { type: String, value: 'done' },
  },
  data: {
    inner: '',
    nativeType: 'text',
    passwordMode: false,
    focused: false,
  },
  observers: {
    value(v) {
      if (v !== this.data.inner) this.setData({ inner: v });
    },
    type(t) {
      this.setData({
        passwordMode: t === 'password',
        nativeType: t === 'number' || t === 'digit' || t === 'idcard' ? t : 'text',
      });
    },
  },
  lifetimes: {
    attached() {
      const t = this.data.type;
      this.setData({
        inner: this.data.value,
        passwordMode: t === 'password',
        nativeType: t === 'number' || t === 'digit' || t === 'idcard' ? t : 'text',
      });
    },
  },
  methods: {
    onInput(e) {
      const value = e.detail.value;
      this.setData({ inner: value });
      this.triggerEvent('input', { value: value });
    },
    onFocus(e) {
      this.setData({ focused: true });
      this.triggerEvent('focus', e.detail);
    },
    onBlur(e) {
      this.setData({ focused: false });
      this.triggerEvent('blur', e.detail);
    },
    onConfirm(e) {
      this.triggerEvent('confirm', { value: e.detail.value });
    },
    onClear() {
      this.setData({ inner: '' });
      this.triggerEvent('input', { value: '' });
      this.triggerEvent('clear');
    },
  },
});
