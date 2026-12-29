/**
 * c-cell · 单元格
 * 通用列表项：图标 / 状态三角 / 标题 / 描述 / 右侧文字 / 箭头 / 点击态。
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 主标题 */
    title: { type: String, value: '' },
    /** 描述文字 */
    label: { type: String, value: '' },
    /** 右侧文字 */
    value: { type: String, value: '' },
    /** 左侧内置图标名 */
    icon: { type: String, value: '' },
    /** 状态三角：none（默认）| default 蓝朝上 | down 灰朝下 | coral 珊瑚 | green 绿 */
    status: { type: String, value: 'none' },
    /** 右侧文字颜色：none | amber | blue | green | gray */
    tone: { type: String, value: 'none' },
    /** 显示右侧箭头 */
    arrow: { type: Boolean, value: false },
    /** 显示底部分隔线（列表最后一项请传 false） */
    border: { type: Boolean, value: true },
    /** 可点击：按压反馈 + 抛出 click 事件 */
    clickable: { type: Boolean, value: false },
    /** 禁用 */
    disabled: { type: Boolean, value: false },
    /** 垂直居中（false 时顶部对齐，适合多行描述） */
    center: { type: Boolean, value: true },
  },
  methods: {
    onTap() {
      if (!this.data.clickable || this.data.disabled) return;
      this.triggerEvent('click');
    },
  },
});
