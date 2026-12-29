/**
 * c-cell-group · 单元格组
 * 圆角卡片容器 + 可选分组标题；内部放 c-cell。
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 分组标题 */
    title: { type: String, value: '' },
    /** 圆角（px），0 使用预设 20px */
    radius: { type: Number, value: 0 },
  },
  data: {
    styleStr: '',
  },
  observers: {
    radius(v) {
      this.setData({ styleStr: v > 0 ? 'border-radius:' + v + 'px' : '' });
    },
  },
});
