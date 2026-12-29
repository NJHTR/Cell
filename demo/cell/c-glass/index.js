/**
 * c-glass · 玻璃表面容器
 * variant: liquid（液态玻璃）| frost（磨砂玻璃）| flat（扁平卡片）
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 材质：liquid | frost | flat */
    variant: { type: String, value: 'liquid' },
    /** 圆角：如 "24px" / "999px"；不传则跟随外部样式（默认继承 border-radius: 0） */
    radius: { type: String, value: '' },
    /** 额外背景模糊（px）。-1 = 使用材质预设，0 及以上 = 覆盖液态模糊值 */
    blur: { type: Number, value: -1 },
    /** 降级为实心表面（低端机 / 减弱透明度） */
    fallback: { type: Boolean, value: false },
  },
  data: {
    styleStr: '',
  },
  observers: {
    'radius, blur': function () {
      this._syncStyle();
    },
  },
  lifetimes: {
    attached() {
      this._syncStyle();
    },
  },
  methods: {
    _syncStyle() {
      const { radius, blur } = this.data;
      const parts = [];
      if (radius) {
        const r = /^\d+(\.\d+)?$/.test(String(radius)) ? radius + 'px' : radius;
        parts.push('border-radius:' + r);
      }
      if (blur >= 0) parts.push('--cell-blur-liquid:' + blur + 'px');
      this.setData({ styleStr: parts.join(';') });
    },
  },
});
