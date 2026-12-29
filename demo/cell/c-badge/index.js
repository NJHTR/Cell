/**
 * c-badge · 徽标
 * 包裹内容并在右上角显示数字 / 红点；超过 max 显示 "max+"。
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 显示值：数字或文字 */
    value: { type: null, value: '' },
    /** 最大值，超过显示 max+ */
    max: { type: Number, value: 99 },
    /** 小红点模式 */
    dot: { type: Boolean, value: false },
    /** value 为 0 时是否显示 */
    showZero: { type: Boolean, value: false },
    /** 自定义底色 */
    color: { type: String, value: '' },
  },
  data: {
    show: false,
    text: '',
  },
  observers: {
    'value, max, dot, showZero': function () {
      this._sync();
    },
  },
  lifetimes: {
    attached() {
      this._sync();
    },
  },
  methods: {
    _sync() {
      const value = this.data.value;
      const max = this.data.max;
      let show = false;
      let text = '';
      if (this.data.dot) {
        show = true;
      } else if (value !== '' && value !== null && value !== undefined) {
        const num = Number(value);
        if (isNaN(num)) {
          show = true;
          text = String(value);
        } else {
          show = num !== 0 || this.data.showZero;
          text = num > max ? max + '+' : String(value);
        }
      }
      this.setData({ show: show, text: text });
    },
  },
});
