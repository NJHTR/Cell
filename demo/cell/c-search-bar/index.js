/**
 * c-search-bar · 搜索框
 * 扁平卡片胶囊（44px / 圆角 16px）+ 放大镜图标 + 输入框 + 可选清空按钮
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 搜索词（受控） */
    value: { type: String, value: '' },
    /** 占位文案 */
    placeholder: { type: String, value: '搜索' },
    /** 只读：作为「点击进入搜索页」的入口（绑原生 bindtap 即可） */
    readonly: { type: Boolean, value: false },
    /** 显示清空按钮 */
    clearable: { type: Boolean, value: false },
  },
  data: {
    inner: '',
  },
  observers: {
    'value': function (v) {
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
      this.triggerEvent('input', { value });
    },
    onConfirm(e) {
      this.triggerEvent('search', { value: e.detail.value });
    },
    onFocus(e) {
      this.triggerEvent('focus', e.detail);
    },
    onBlur(e) {
      this.triggerEvent('blur', e.detail);
    },
    onClear() {
      this.setData({ inner: '' });
      this.triggerEvent('input', { value: '' });
      this.triggerEvent('clear');
    },
  },
});
