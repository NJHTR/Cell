/**
 * c-popup · 弹出层
 * position: center | bottom | top | left | right
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 是否显示 */
    show: { type: Boolean, value: false },
    /** 弹出位置：center | bottom | top | left | right */
    position: { type: String, value: 'bottom' },
    /** 圆角 */
    round: { type: Boolean, value: true },
    /** 显示右上角关闭按钮 */
    closeable: { type: Boolean, value: false },
    /** 点击遮罩关闭（触发 close 事件） */
    maskClosable: { type: Boolean, value: true },
    /** bottom 弹出时底部适配安全区 */
    safeArea: { type: Boolean, value: true },
    zIndex: { type: Number, value: 900 },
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
