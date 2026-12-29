/**
 * c-nav-bar · 页面导航行
 * 左侧圆形液态玻璃菜单按钮 + 居中标题（可带下拉箭头）+ 右侧插槽
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 标题文字（也可用默认插槽自定义标题内容） */
    title: { type: String, value: '' },
    /** 显示左侧液态玻璃菜单按钮 */
    showMenu: { type: Boolean, value: true },
    /** 标题右侧显示下拉箭头 */
    showCaret: { type: Boolean, value: true },
    /** 自定义菜单图标（图片路径 / data-uri）；不传则用内置单线汉堡图标 */
    menuIcon: { type: String, value: '' },
  },
  methods: {
    onMenuTap() {
      this.triggerEvent('menu');
    },
    onTitleTap() {
      this.triggerEvent('titleclick');
    },
  },
});
