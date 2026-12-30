/**
 * c-card · 卡片（Apple Liquid Glass 风格）
 *
 * glass 材质：
 *  - regular（默认）：磨砂玻璃卡片——文字在任何背景上都可读
 *  - clear：近乎透明，适合压在图片上（白色文字）
 *  - control：与按钮 / 导航栏同款的较厚玻璃，适合小面板 / 工具条
 *  - none：扁平卡片（白底 + 1px 细线）
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 标题 */
    title: { type: String, value: '' },
    /** 右上角文字（可点击，触发 extraclick） */
    extra: { type: String, value: '' },
    /** 材质：regular（默认）| clear | control | none */
    glass: { type: String, value: 'regular' },
    /** 仅 glass="none" 生效：阴影 always | hover | never */
    shadow: { type: String, value: 'always' },
    /** 仅 glass="none" 生效：是否显示边框 */
    border: { type: Boolean, value: true },
    /** 圆角（px），0 使用预设 24px */
    radius: { type: Number, value: 0 },
    /** 内容区内边距，如 "16px" / "12px 16px"；不传使用预设 */
    padding: { type: String, value: '' },
  },
  data: {
    styleStr: '',
    bodyStyle: '',
    cardClass: 'cell-card cell-card--regular',
  },
  observers: {
    'glass, shadow, border': function () {
      this._syncClass();
    },
    'radius, padding': function () {
      this._syncStyle();
    },
  },
  lifetimes: {
    attached() {
      this._syncClass();
      this._syncStyle();
    },
  },
  methods: {
    _syncClass() {
      const glass = this.data.glass || 'regular';
      const shadow = this.data.shadow;
      let cls = 'cell-card cell-card--' + glass;
      if (glass === 'none') {
        if (shadow) cls += ' cell-card--' + shadow;
        if (this.data.border) cls += ' has-border';
      }
      if (cls !== this.data.cardClass) this.setData({ cardClass: cls });
    },
    _syncStyle() {
      const s = [];
      if (this.data.radius > 0) s.push('border-radius:' + this.data.radius + 'px');
      this.setData({
        styleStr: s.join(';'),
        bodyStyle: this.data.padding ? 'padding:' + this.data.padding : '',
      });
    },
    onExtraTap() {
      this.triggerEvent('extraclick');
    },
  },
});
