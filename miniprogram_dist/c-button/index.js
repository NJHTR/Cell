/**
 * c-button · 按钮
 * type: default | primary | ghost | danger
 * size: large | default | small
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 类型：default（次要）| primary（主要）| ghost（文字）| danger（危险） */
    type: { type: String, value: 'default' },
    /** 尺寸：large | default | small */
    size: { type: String, value: 'default' },
    /** 胶囊圆角 */
    round: { type: Boolean, value: false },
    /** 朴素按钮：透明底 + 1px 边框 */
    plain: { type: Boolean, value: false },
    /** 占满整行 */
    block: { type: Boolean, value: false },
    /** 禁用 */
    disabled: { type: Boolean, value: false },
    /** 加载中（显示转圈并阻止点击） */
    loading: { type: Boolean, value: false },
    /** 左侧内置图标名 */
    icon: { type: String, value: '' },
    /** 无障碍读屏文案 */
    ariaLabel: { type: String, value: '' },
  },
  methods: {
    onTap() {
      if (this.data.disabled || this.data.loading) return;
      this.triggerEvent('click');
    },
  },
});
