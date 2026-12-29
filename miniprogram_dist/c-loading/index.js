/**
 * c-loading · 加载中
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 转圈尺寸（px） */
    size: { type: Number, value: 20 },
    /** 文字 */
    text: { type: String, value: '' },
    /** 纵向排列 */
    vertical: { type: Boolean, value: false },
    /** 自定义颜色（默认品牌色） */
    color: { type: String, value: '' },
  },
  data: {
    borderWidth: 2,
  },
  observers: {
    size(v) {
      this.setData({ borderWidth: Math.max(2, Math.round(Number(v) / 10)) });
    },
  },
});
