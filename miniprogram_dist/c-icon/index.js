/**
 * c-icon · 图标
 * 内置 48 个单线图标（base.wxss 的 mask 图标），颜色跟随 color / 继承文字颜色。
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 内置图标名，如 home / search / settings / bell …（完整列表见文档） */
    name: { type: String, value: '' },
    /** 图片图标地址；传入后优先于 name */
    src: { type: String, value: '' },
    /** 尺寸：数字（px）或带单位字符串，如 20 / '24px' / '32rpx' */
    size: { type: null, value: 20 },
    /** 颜色；不传继承父级文字颜色 */
    color: { type: String, value: '' },
    /** 旋转（加载中） */
    spin: { type: Boolean, value: false },
  },
  data: {
    styleStr: '',
    imgStyle: '',
  },
  observers: {
    'size, color': function () {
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
      const raw = this.data.size;
      const s = typeof raw === 'number' ? raw + 'px' : /^\d+(\.\d+)?$/.test(String(raw)) ? raw + 'px' : String(raw || 20) + (/px|rpx|vw|vh|%/.test(String(raw)) ? '' : 'px');
      const color = this.data.color;
      this.setData({
        styleStr: 'width:' + s + ';height:' + s + ';' + (color ? 'color:' + color + ';' : ''),
        imgStyle: 'width:' + s + ';height:' + s + ';',
      });
    },
  },
});
