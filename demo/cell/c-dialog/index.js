/**
 * c-dialog · 弹窗
 * 受控：show 控制显隐；confirm / cancel / close（点遮罩）事件由页面处理后关闭。
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 是否显示 */
    show: { type: Boolean, value: false },
    /** 标题 */
    title: { type: String, value: '' },
    /** 内容文字（也可用默认插槽放富内容） */
    content: { type: String, value: '' },
    /** 显示取消按钮 */
    showCancel: { type: Boolean, value: true },
    cancelText: { type: String, value: '取消' },
    confirmText: { type: String, value: '确定' },
    /** 点击遮罩触发 close */
    maskClosable: { type: Boolean, value: true },
    /** 禁用确认按钮 */
    confirmDisabled: { type: Boolean, value: false },
    zIndex: { type: Number, value: 1000 },
  },
  methods: {
    noop() {},
    onMaskTap() {
      if (!this.data.maskClosable) return;
      this.triggerEvent('close');
    },
    onCancel() {
      this.triggerEvent('cancel');
    },
    onConfirm() {
      if (this.data.confirmDisabled) return;
      this.triggerEvent('confirm');
    },
  },
});
