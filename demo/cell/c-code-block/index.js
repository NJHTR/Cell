/**
 * c-code-block · 代码块
 *
 * 标题（文件名）+ 语言标签 + 复制按钮 + 可横向滚动的等宽代码区。
 * 点击复制写入剪贴板并触发 copy 事件（{ code }）；按钮短暂显示「已复制」。
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 代码文本（保留原始换行与缩进） */
    code: { type: String, value: '' },
    /** 标题（如文件名 index.wxml）；留空则不显示文件图标 */
    title: { type: String, value: '' },
    /** 语言标签（如 WXML / JavaScript / JSON） */
    lang: { type: String, value: '' },
    /** 是否显示复制按钮 */
    copyable: { type: Boolean, value: true },
    copyText: { type: String, value: '复制' },
    copiedText: { type: String, value: '已复制' },
  },
  data: {
    copied: false,
  },
  lifetimes: {
    detached() {
      if (this._timer) {
        clearTimeout(this._timer);
        this._timer = null;
      }
    },
  },
  methods: {
    onCopy() {
      if (!this.data.copyable) return;
      const code = this.data.code;
      this.triggerEvent('copy', { code: code });
      try {
        wx.setClipboardData({
          data: code,
          success: () => {
            this._markCopied();
          },
        });
      } catch (e) {
        this._markCopied();
      }
    },
    _markCopied() {
      if (this._timer) clearTimeout(this._timer);
      this.setData({ copied: true });
      this._timer = setTimeout(() => {
        this._timer = null;
        this.setData({ copied: false });
      }, 1400);
    },
  },
});
