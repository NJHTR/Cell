/**
 * c-search-bar · 搜索栏
 * 玻璃胶囊搜索框 + 可选取消按钮。
 * 事件：input { value }、search { value }、clear、cancel、focus、blur
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    value: { type: String, value: '' },
    placeholder: { type: String, value: '搜索' },
    disabled: { type: Boolean, value: false },
    /** 只读：点击输入框不弹键盘，常用于跳转到独立搜索页 */
    readonly: { type: Boolean, value: false },
    clearable: { type: Boolean, value: false },
    /** 右侧显示取消按钮 */
    showCancel: { type: Boolean, value: false },
    cancelText: { type: String, value: '取消' },
  },
  data: {
    inner: '',
    focused: false,
  },
  observers: {
    value(v) {
      if (v !== this.data.inner) this.setData({ inner: v });
    },
  },
  lifetimes: {
    attached() {
      this.setData({ inner: this.data.value });
    },
  },
  methods: {
    onInput(e) {
      const value = e.detail.value;
      this.setData({ inner: value });
      this.triggerEvent('input', { value: value });
    },
    onConfirm(e) {
      this.triggerEvent('search', { value: e.detail.value });
    },
    onFocus(e) {
      this.setData({ focused: true });
      this.triggerEvent('focus', e.detail);
    },
    onBlur(e) {
      this.setData({ focused: false });
      this.triggerEvent('blur', { value: e.detail.value });
    },
    onClear() {
      this.setData({ inner: '' });
      this.triggerEvent('input', { value: '' });
      this.triggerEvent('clear');
    },
    onCancel() {
      this.triggerEvent('cancel');
    },
  },
});
