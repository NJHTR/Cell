/**
 * c-switch · 开关
 * 受控：点击切换内部状态并抛出 change { value }，页面回写 checked 保持同步。
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 是否开启（受控） */
    checked: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    /** 尺寸：default | small */
    size: { type: String, value: 'default' },
    /** 开启态自定义底色（默认品牌色） */
    activeColor: { type: String, value: '' },
  },
  data: {
    inner: false,
  },
  observers: {
    checked(v) {
      if (!!v !== this.data.inner) this.setData({ inner: !!v });
    },
  },
  lifetimes: {
    attached() {
      this.setData({ inner: !!this.data.checked });
    },
  },
  methods: {
    onTap() {
      if (this.data.disabled) return;
      const value = !this.data.inner;
      this.setData({ inner: value });
      this.triggerEvent('change', { value: value });
    },
  },
});
