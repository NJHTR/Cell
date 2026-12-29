/**
 * c-divider · 分割线
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 中间文字 */
    text: { type: String, value: '' },
    /** 虚线 */
    dashed: { type: Boolean, value: false },
    /** 左右内缩（px） */
    inset: { type: Number, value: 0 },
    /** 文字位置：left | center | right */
    contentPosition: { type: String, value: 'center' },
  },
});
