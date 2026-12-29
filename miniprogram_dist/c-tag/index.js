/**
 * c-tag · 标签
 * type: primary | success | warning | danger | info
 * effect: light（浅底彩字，默认）| dark（实心彩底白字）| plain（描边彩字）
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 语义类型：primary | success | warning | danger | info */
    type: { type: String, value: 'primary' },
    /** 主题：light | dark | plain */
    effect: { type: String, value: 'light' },
    /** 尺寸：default | small */
    size: { type: String, value: 'default' },
    /** 胶囊圆角 */
    round: { type: Boolean, value: false },
    /** 显示关闭按钮 */
    closable: { type: Boolean, value: false },
    /** 文字（也可用默认插槽） */
    text: { type: String, value: '' },
  },
  methods: {
    onTap() {
      this.triggerEvent('click');
    },
    onClose() {
      this.triggerEvent('close');
    },
  },
});
