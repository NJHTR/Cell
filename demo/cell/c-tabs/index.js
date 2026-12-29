/**
 * c-tabs · 标签页
 * tabs: string[] | [{ label, value, badge? }]
 * type: line（下划线，默认）| pill（胶囊滑块）
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 标签：['全部','待办'] 或 [{ label, value, badge }] */
    tabs: { type: Array, value: [] },
    /** 当前选中值（受控）；与 tab 的 value 严格相等匹配，否则取下标对应 */
    value: { type: null, value: '' },
    /** 样式：line | pill */
    type: { type: String, value: 'line' },
    /** 横向滚动（标签较多时） */
    scrollable: { type: Boolean, value: false },
  },
  data: {
    list: [],
    current: 0,
    indicatorStyle: 'opacity:0',
  },
  observers: {
    tabs() {
      this._normalize();
    },
    value() {
      this._syncByValue();
    },
  },
  lifetimes: {
    attached() {
      this._normalize();
    },
    ready() {
      this._measure();
    },
  },
  methods: {
    _normalize() {
      const raw = this.data.tabs || [];
      const list = raw.map(function (t, i) {
        if (t && typeof t === 'object') {
          const badge = t.badge;
          return {
            label: t.label !== undefined && t.label !== null ? String(t.label) : String(i + 1),
            value: t.value !== undefined ? t.value : i,
            _badge: badge !== undefined && badge !== null && Number(badge) > 0 ? (Number(badge) > 99 ? '99+' : String(badge)) : '',
            _key: 't' + i,
          };
        }
        return { label: String(t), value: t, _badge: '', _key: 't' + i };
      });
      this.setData({ list: list }, () => this._syncByValue());
    },
    _syncByValue() {
      const list = this.data.list;
      if (!list.length) return;
      let idx = list.findIndex((it) => it.value === this.data.value);
      if (idx < 0) idx = 0;
      this.setData({ current: idx }, () => this._measure());
    },
    _measure() {
      const list = this.data.list;
      const idx = this.data.current;
      if (!list.length) return;
      this.createSelectorQuery()
        .select('.cell-tabs__inner')
        .boundingClientRect()
        .selectAll('.cell-tabs__item')
        .boundingClientRect()
        .exec((res) => {
          const inner = res && res[0];
          const rects = (res && res[1]) || [];
          const rect = rects[idx];
          if (!inner || !rect) return;
          const x = rect.left - inner.left;
          if (this.data.type === 'pill') {
            this.setData({
              indicatorStyle: 'width:' + rect.width.toFixed(2) + 'px;transform:translateX(' + x.toFixed(2) + 'px);opacity:1',
            });
          } else {
            const w = Math.max(16, Math.min(28, rect.width * 0.42));
            this.setData({
              indicatorStyle:
                'width:' + w.toFixed(2) + 'px;transform:translateX(' + (x + (rect.width - w) / 2).toFixed(2) + 'px);opacity:1',
            });
          }
        });
    },
    onTap(e) {
      const idx = Number(e.currentTarget.dataset.index);
      if (idx === this.data.current) return;
      const item = this.data.list[idx];
      if (!item) return;
      this.setData({ current: idx }, () => this._measure());
      this.triggerEvent('change', { value: item.value, index: idx, label: item.label });
    },
  },
});
