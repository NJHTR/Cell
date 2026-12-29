/**
 * c-sheet · 列表卡片容器
 * 默认 flat：白底 + 1px 细线 + 28px 圆角，无阴影（v12 起的克制风格）
 * 可选 frost / liquid 玻璃材质
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 材质：flat（默认）| frost | liquid */
    variant: { type: String, value: 'flat' },
    /** 圆角（px）。0 = 使用预设 28px */
    radius: { type: Number, value: 0 },
    /** 降级为实心表面 */
    fallback: { type: Boolean, value: false },
  },
  data: {
    styleStr: '',
  },
  observers: {
    'radius': function (v) {
      this.setData({ styleStr: v > 0 ? 'border-radius:' + v + 'px' : '' });
    },
  },
});
