/**
 * c-dock · 悬浮玻璃 Dock
 * 磨砂玻璃底座 + 跟随选中项的液态玻璃滑块（连续曲率圆角 / squircle）
 * items: [{ key, label, icon?, iconActive?, badge? }]
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** [{ key, label, icon?, iconActive?, badge? }] */
    items: { type: Array, value: [] },
    /** 当前选中项的 key（受控） */
    value: { type: String, value: '' },
    /** 固定在屏幕底部（left/right 16px，bottom 22px + 安全区） */
    fixed: { type: Boolean, value: false },
  },
  data: {
    list: [],
    current: '',
    blobStyle: 'opacity:0',
  },
  observers: {
    'items': function (items) {
      this._normalize(items);
    },
    'value': function (v) {
      if (v === this.data.current) return;
      this.setData({ current: v }, () => this._measure());
    },
  },
  lifetimes: {
    attached() {
      this._normalize(this.data.items);
    },
    ready() {
      this._measure();
    },
  },
  methods: {
    _normalize(items) {
      const src = items || [];
      const list = src.map((item, i) => {
        const it = item || {};
        const key = it.key !== undefined && it.key !== null ? String(it.key) : String(i);
        const badge = it.badge;
        const num = Number(badge);
        const showBadge = badge !== undefined && badge !== null && badge !== '' && num > 0;
        return {
          key,
          label: it.label === undefined || it.label === null ? '' : String(it.label),
          icon: it.icon || '',
          iconActive: it.iconActive || '',
          _showBadge: showBadge,
          _badge: showBadge ? (num > 99 ? '99+' : String(badge)) : '',
        };
      });
      let current = this.data.value;
      if (!list.some((it) => it.key === current)) {
        current = list.length ? list[0].key : '';
      }
      this.setData({ list, current }, () => this._measure());
    },

    _measure() {
      const { list, current } = this.data;
      if (!list.length) return;
      const index = Math.max(0, list.findIndex((it) => it.key === current));
      this.createSelectorQuery()
        .select('.cell-dock')
        .boundingClientRect()
        .selectAll('.cell-dock__item')
        .boundingClientRect()
        .exec((res) => {
          const dock = res && res[0];
          const rects = (res && res[1]) || [];
          const rect = rects[index];
          if (!dock || !rect || !rect.width) return;
          // 1px 边框：滑块绝对定位相对 padding box，需减去边框宽度才能与选项左缘对齐
          const x = rect.left - dock.left - 1;
          this.setData({
            blobStyle:
              'width:' + rect.width.toFixed(2) + 'px;' +
              'transform:translateX(' + x.toFixed(2) + 'px);' +
              'opacity:1',
          });
        });
    },

    onTap(e) {
      const key = e.currentTarget.dataset.key;
      if (key === this.data.current) return;
      const item = this.data.list.find((it) => it.key === key);
      this.setData({ current: key }, () => this._measure());
      this.triggerEvent('change', { key, item });
    },
  },
});
