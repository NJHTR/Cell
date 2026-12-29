/**
 * c-action-sheet · 动作面板
 * actions: [{ name, subname?, color?, disabled? }]
 * 事件：select { action, index }、cancel、close（点遮罩）
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 是否显示 */
    show: { type: Boolean, value: false },
    /** 操作项：[{ name, subname?, color?, disabled? }] */
    actions: { type: Array, value: [] },
    /** 取消按钮文案 */
    cancelText: { type: String, value: '取消' },
    /** 顶部描述 */
    description: { type: String, value: '' },
    /** 点击遮罩触发 close */
    maskClosable: { type: Boolean, value: true },
    zIndex: { type: Number, value: 950 },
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
    onSelect(e) {
      const index = Number(e.currentTarget.dataset.index);
      const action = this.data.actions[index];
      if (!action || action.disabled) return;
      this.triggerEvent('select', { action: action, index: index });
    },
  },
});
