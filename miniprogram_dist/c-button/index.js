/**
 * c-button · 按钮（Apple Liquid Glass 风格）
 * type: default（玻璃）| primary（实心蓝）| ghost（着色玻璃）| danger（实心红）
 * size: large(52) | default(44) | small(36)
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 类型：default（玻璃按钮）| primary（实心蓝）| ghost（着色玻璃）| danger（实心红） */
    type: { type: String, value: 'default' },
    /** 尺寸：large（52）| default（44）| small（36） */
    size: { type: String, value: 'default' },
    /** 胶囊圆角（按钮默认即胶囊，保留该属性兼容） */
    round: { type: Boolean, value: false },
    /** 朴素按钮：透明底 + 1px 边框 */
    plain: { type: Boolean, value: false },
    /** 占满整行 */
    block: { type: Boolean, value: false },
    /** 圆形图标按钮（不显示文字，仅图标 / loading） */
    circle: { type: Boolean, value: false },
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
