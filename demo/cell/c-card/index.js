/**
 * c-card · 卡片
 * 圆角 16px、白底、1px 细线；shadow: always | hover | never；
 * glass: none（默认扁平）| frost（磨砂）| liquid（液态玻璃 CSS 近似）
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
    /** 阴影：always（默认）| hover（悬浮时）| never */
    shadow: { type: String, value: 'always' },
    /** 是否显示边框（glass 材质下无效） */
    border: { type: Boolean, value: true },
    /** 圆角（px），0 使用预设 16px */
    radius: { type: Number, value: 0 },
    /** 内容区内边距，如 "16px" / "12px 16px"；不传使用预设 16px */
    padding: { type: String, value: '' },
    /** 材质：none（默认）| frost | liquid */
    glass: { type: String, value: 'none' },
  },
  data: {
    styleStr: '',
    bodyStyle: '',
  },
  observers: {
    'radius, padding': function () {
      const s = [];
      if (this.data.radius > 0) s.push('border-radius:' + this.data.radius + 'px');
      this.setData({
        styleStr: s.join(';'),
        bodyStyle: this.data.padding ? 'padding:' + this.data.padding : '',
      });
    },
  },
  methods: {
    onExtraTap() {
      this.triggerEvent('extraclick');
    },
  },
});
