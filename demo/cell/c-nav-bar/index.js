/**
 * c-nav-bar · 顶部导航栏
 * 自动适配状态栏高度；left: back（默认自动返回）| menu | none
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 标题（也可用默认插槽自定义标题） */
    title: { type: String, value: '' },
    /** 左侧按钮：back（默认）| menu | none */
    left: { type: String, value: 'back' },
    /** 返回按钮不自动 navigateBack，仅抛出 lefttap 由页面处理 */
    customBack: { type: Boolean, value: false },
    /** 固定在顶部 */
    fixed: { type: Boolean, value: true },
    /** fixed 时生成等高的占位节点 */
    placeholder: { type: Boolean, value: true },
    /** 底部分隔线 */
    border: { type: Boolean, value: true },
    /** 自定义背景（如 transparent）；不传使用令牌 --cell-nav-bg */
    background: { type: String, value: '' },
    /** 手动指定状态栏高度（px）；不传自动获取 */
    statusBarHeight: { type: Number, value: -1 },
    zIndex: { type: Number, value: 100 },
  },
  data: {
    safeTop: 20,
    navHeight: 44,
    totalHeight: 64,
  },
  lifetimes: {
    attached() {
      let top = this.data.statusBarHeight;
      if (top < 0) {
        try {
          const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
          top = info.statusBarHeight || 20;
        } catch (e) {
          top = 20;
        }
      }
      this.setData({ safeTop: top, navHeight: 44, totalHeight: top + 44 });
    },
  },
  methods: {
    onLeftTap() {
      this.triggerEvent('lefttap');
      if (this.data.left !== 'back' || this.data.customBack) return;
      const pages = getCurrentPages();
      if (pages.length > 1) {
        wx.navigateBack();
      }
    },
  },
});
