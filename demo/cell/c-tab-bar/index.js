/**
 * c-tab-bar · 底部标签栏（WebGL 液态玻璃 Dock）
 *
 * 传入 src（与页面全屏背景图一致的图片地址）时，使用 WebGL 真实渲染：
 *   磨砂玻璃底座 + 选中项液态玻璃透镜（按下升起 / 拖动跟手 / 松手回弹）+ 图标文字被透镜折射放大。
 * 没有 src、传入 fallback、或 WebGL 不可用时，自动降级为 CSS 磨砂 Dock（c-tab-bar__css）。
 */
const { DockRenderer } = require('../glass/dock-engine');
const core = require('../glass/core');

Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** [{ key, label, icon?, iconImage?, iconImageActive?, badge? }] */
    items: { type: Array, value: [] },
    /** 当前选中项 key（受控） */
    value: { type: String, value: '' },
    /** 固定在页面底部 */
    fixed: { type: Boolean, value: true },
    /** 背景图地址（WebGL 折射采样用，应与页面全屏背景图一致）；不传则使用 CSS 降级版 */
    src: { type: String, value: '' },
    /** 强制使用 CSS 降级版 */
    fallback: { type: Boolean, value: false },
    /** 主题：light | dark（仅影响 WebGL 玻璃着色） */
    theme: { type: String, value: 'light' },
    zIndex: { type: Number, value: 100 },
  },
  data: {
    list: [],
    badgeList: [],
    current: '',
    useGL: false,
    webglFailed: false,
    ready: false,
  },
  observers: {
    'items': function () {
      if (!this._attached) return;
      this._syncList();
    },
    'value': function (v) {
      this._syncValue(v);
    },
    'theme': function (t) {
      if (this.renderer) this.renderer.setTheme(t);
    },
    'src': function (src) {
      if (!this._attached) return;
      const useGL = !!src && !this.data.fallback;
      if (useGL !== this.data.useGL) {
        this.setData({ useGL: useGL, webglFailed: false }, () => {
          if (useGL && this._ready) this._initRenderer();
        });
      } else if (this.renderer && src) {
        this.renderer.setSource(src);
      }
    },
    'fallback': function (v) {
      if (v) this.setData({ useGL: false });
    },
  },
  lifetimes: {
    attached() {
      this._attached = true;
      this._win = core.getWindowInfo();
      const list = this._normalize(this.data.items);
      let current = this.data.value;
      if (!list.some((it) => it.key === current)) current = list.length ? list[0].key : '';
      this.setData({
        list: list,
        badgeList: this._buildBadges(list),
        current: current,
        useGL: !!this.data.src && !this.data.fallback,
      });
    },
    ready() {
      this._ready = true;
      if (this.data.useGL) this._initRenderer();
    },
    detached() {
      this._attached = false;
      if (this.renderer) {
        this.renderer.destroy();
        this.renderer = null;
      }
    },
  },
  methods: {
    _normalize(items) {
      return (items || []).map((it, i) => {
        const o = it || {};
        const key = o.key !== undefined && o.key !== null ? String(o.key) : String(i);
        const badge = o.badge;
        const num = Number(badge);
        const showBadge = badge !== undefined && badge !== null && badge !== '' && num > 0;
        return {
          key: key,
          label: o.label === undefined || o.label === null ? '' : String(o.label),
          icon: o.icon || '',
          iconImage: o.iconImage || '',
          iconImageActive: o.iconImageActive || '',
          _showBadge: showBadge,
          _badge: showBadge ? (num > 99 ? '99+' : String(badge)) : '',
        };
      });
    },
    /** 角标在 WebGL 画布（726rpx × 196rpx）上的百分比位置 */
    _buildBadges(list) {
      const n = Math.max(1, list.length);
      const total = 726;
      const slotW = (total - 40 - 12) / n;
      return list.map(function (it, i) {
        const center = 26 + slotW * (i + 0.5);
        return { key: it.key, show: it._showBadge, text: it._badge, left: ((center / total) * 100).toFixed(2) };
      });
    },
    _syncList() {
      const list = this._normalize(this.data.items);
      let current = this.data.current || this.data.value;
      if (!list.some((it) => it.key === current)) current = list.length ? list[0].key : '';
      this.setData({ list: list, badgeList: this._buildBadges(list), current: current });
      if (this.renderer) this.renderer.setItems(list);
    },
    _syncValue(v) {
      const list = this.data.list || [];
      if (!list.length) return;
      let idx = list.findIndex((it) => it.key === v);
      if (idx < 0) idx = 0;
      if (list[idx].key !== this.data.current) this.setData({ current: list[idx].key });
      if (this.renderer) this.renderer.setActive(idx);
    },
    _initRenderer(retry) {
      const self = this;
      const attempt = retry || 0;
      this.createSelectorQuery()
        .select('#cellTabbarCanvas')
        .fields({ node: true, size: true, rect: true })
        .exec((res) => {
          const info = res && res[0];
          if (!info || !info.node) {
            if (attempt < 3) {
              setTimeout(function () {
                self._initRenderer(attempt + 1);
              }, 120);
              return;
            }
            self._fail('canvas 节点不可用');
            return;
          }
          self._canvasRect = { left: info.left, top: info.top, width: info.width, height: info.height };
          const win = self._win || core.getWindowInfo();
          const list = self.data.list;
          let activeIdx = list.findIndex((it) => it.key === self.data.current);
          if (activeIdx < 0) activeIdx = 0;
          try {
            if (self.renderer) self.renderer.destroy();
            self.renderer = new DockRenderer({
              canvas: info.node,
              rect: self._canvasRect,
              windowWidth: win.windowWidth,
              windowHeight: win.windowHeight,
              pixelRatio: win.pixelRatio,
              items: list,
              active: activeIdx,
              src: self.data.src,
              theme: self.data.theme,
              onChange: (index, item) => {
                const key = item ? item.key : '';
                if (key && key !== self.data.current) self.setData({ current: key });
                self.triggerEvent('change', { key: key, index: index, item: item });
              },
              onReady: () => {
                self.setData({ ready: true });
                self.triggerEvent('ready');
              },
              onError: (msg) => self._fail(msg),
            });
          } catch (e) {
            self._fail(e && e.message ? e.message : String(e));
          }
        });
    },
    _fail(msg) {
      if (this.data.webglFailed) return;
      this.setData({ webglFailed: true });
      this.triggerEvent('error', { message: msg });
    },
    _touchPoint(e) {
      const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      if (!t) return null;
      if (typeof t.x === 'number') return { x: t.x, y: t.y };
      const r = this._canvasRect || { left: 0, top: 0 };
      return { x: (t.clientX || 0) - r.left, y: (t.clientY || 0) - r.top };
    },
    onTouchStart(e) {
      if (!this.renderer) return;
      const p = this._touchPoint(e);
      if (p) this.renderer.touchStart(p);
    },
    onTouchMove(e) {
      if (!this.renderer) return;
      const p = this._touchPoint(e);
      if (p) this.renderer.touchMove(p);
    },
    onTouchEnd() {
      if (this.renderer) this.renderer.touchEnd();
    },
    onCssTap(e) {
      const key = e.currentTarget.dataset.key;
      const list = this.data.list;
      const idx = list.findIndex((it) => it.key === key);
      if (idx < 0 || key === this.data.current) return;
      this.setData({ current: key });
      this.triggerEvent('change', { key: key, index: idx, item: list[idx] });
    },
  },
});
