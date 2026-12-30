/**
 * c-switch · 开关（可点击、可拖动甩动）
 * 受控：点击或拖动切换内部状态并抛出 change { value }，页面回写 checked 保持同步。
 * 吸收自 liquid-glass-react 的 GlassSwitch：按住滑块左右拖动 1:1 跟手并横向拉伸，
 * 松手按当前位置决定开 / 关，再弹性归位。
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
    dragging: false,
    knobStyle: '',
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
    _travel() {
      return this.data.size === 'small' ? 18 : 24;
    },
    onTouchStart(e) {
      if (this.data.disabled) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      this._drag = {
        startX: touch.clientX,
        base: this.data.inner ? this._travel() : 0,
        moved: false,
        raw: 0,
      };
    },
    onTouchMove(e) {
      const drag = this._drag;
      if (!drag || this.data.disabled) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true;
      const travel = this._travel();
      // 两端各留 4px 橡皮筋余量
      const raw = Math.max(-4, Math.min(travel + 4, drag.base + dx));
      drag.raw = raw;
      this.setData({
        dragging: true,
        knobStyle: 'transform:translateX(' + raw.toFixed(1) + 'px);',
      });
    },
    onTouchEnd() {
      const drag = this._drag;
      this._drag = null;
      if (!drag || this.data.disabled || !drag.moved) return;
      this._suppressTap = true;
      setTimeout(() => { this._suppressTap = false; }, 80);
      const next = drag.raw > this._travel() / 2;
      this.setData({ dragging: false, knobStyle: '' });
      if (next !== this.data.inner) {
        this.setData({ inner: next });
        this.triggerEvent('change', { value: next });
      }
    },
    onTouchCancel() {
      const drag = this._drag;
      this._drag = null;
      if (!drag || !drag.moved) return;
      this._suppressTap = true;
      setTimeout(() => { this._suppressTap = false; }, 80);
      this.setData({ dragging: false, knobStyle: '' });
    },
    onTap() {
      if (this._suppressTap) return;
      if (this.data.disabled) return;
      const value = !this.data.inner;
      this.setData({ inner: value });
      this.triggerEvent('change', { value: value });
    },
  },
});
