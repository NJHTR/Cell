/**
 * c-drawer · 侧边抽屉
 * 从左侧或右侧滑出的玻璃面板；支持标题 / 关闭按钮 / 底部插槽。
 * 事件：close
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    show: { type: Boolean, value: false },
    /** 滑出方向：right | left */
    position: { type: String, value: 'right' },
    /** 面板宽度，如 '80%' / '320px' */
    width: { type: String, value: '80%' },
    title: { type: String, value: '' },
    closeable: { type: Boolean, value: true },
    maskClosable: { type: Boolean, value: true },
    zIndex: { type: Number, value: 940 },
  },
  methods: {
    noop() {},
    onMaskTap() {
      if (!this.data.maskClosable) return;
      this.triggerEvent('close');
    },
    onCloseTap() {
      this.triggerEvent('close');
    },
  },
});
