/**
 * c-avatar · 头像
 * 图片 > 图标 > 文字 的优先级；圆形 / 圆角方形。
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 图片地址 */
    src: { type: String, value: '' },
    /** 尺寸（px） */
    size: { type: Number, value: 40 },
    /** 形状：circle | square */
    shape: { type: String, value: 'circle' },
    /** 文字头像（1-2 个字） */
    text: { type: String, value: '' },
    /** 内置图标名 */
    icon: { type: String, value: '' },
    /** 自定义背景色 */
    bg: { type: String, value: '' },
    /** 自定义前景色 */
    color: { type: String, value: '' },
  },
  data: {
    sizePx: '40px',
    iconSize: 20,
    fontSize: 17,
    shapeStyle: '50%',
  },
  observers: {
    'size, shape': function () {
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
      const size = Number(this.data.size) > 0 ? Number(this.data.size) : 40;
      this.setData({
        sizePx: size + 'px',
        iconSize: Math.round(size * 0.5),
        fontSize: Math.round(size * 0.42),
        shapeStyle: this.data.shape === 'square' ? '10px' : '50%',
      });
    },
    onTap() {
      this.triggerEvent('click');
    },
  },
});
