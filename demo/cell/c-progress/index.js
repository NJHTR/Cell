/**
 * c-progress · 进度条
 * status 覆盖颜色：normal（品牌色）| success（绿）| warning（琥珀）| exception（红）
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 百分比 0-100 */
    percentage: { type: Number, value: 0 },
    /** 线宽（px） */
    strokeWidth: { type: Number, value: 8 },
    /** 自定义颜色（覆盖 status 颜色） */
    color: { type: String, value: '' },
    /** 右侧显示百分比文字 */
    showText: { type: Boolean, value: true },
    /** 状态：normal | success | warning | exception */
    status: { type: String, value: 'normal' },
  },
  data: {
    percent: 0,
  },
  observers: {
    percentage(v) {
      const n = Number(v);
      this.setData({ percent: Math.max(0, Math.min(100, isNaN(n) ? 0 : Math.round(n))) });
    },
  },
  lifetimes: {
    attached() {
      const n = Number(this.data.percentage);
      this.setData({ percent: Math.max(0, Math.min(100, isNaN(n) ? 0 : Math.round(n))) });
    },
  },
});
