/**
 * c-composer · AI 输入条
 * 左侧相机图标 + 中间输入框 + 右侧圆形品牌色发送按钮
 * 扁平卡片胶囊（54px / 圆角 27px），与 Dock 保持 100px 间距悬浮在页面底部
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 输入内容（受控） */
    value: { type: String, value: '' },
    /** 占位文案 */
    placeholder: { type: String, value: '说点什么，或拍张照' },
    /** 显示左侧相机按钮 */
    showCamera: { type: Boolean, value: true },
    /** 禁用 */
    disabled: { type: Boolean, value: false },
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
      this._emitSend(e.detail.value);
    },
    onSend() {
      this._emitSend(this.data.inner);
    },
    _emitSend(raw) {
      if (this.data.disabled) return;
      const value = String(raw === undefined || raw === null ? '' : raw).trim();
      if (!value) return;
      this.triggerEvent('send', { value });
    },
    onCamera() {
      if (this.data.disabled) return;
      this.triggerEvent('camera');
    },
    onFocus(e) {
      this.triggerEvent('focus', e.detail);
    },
    onBlur(e) {
      this.triggerEvent('blur', e.detail);
    },
  },
});
