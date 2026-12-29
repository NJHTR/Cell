/**
 * c-segmented · 分段控制
 * 选中项下方有滑动滑块，带弹性过渡
 * options: string[] | [{ label, value }]
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** ['本周','本月','本季','全部'] 或 [{ label, value }] */
    options: { type: Array, value: [] },
    /** 当前选中值（受控）；与 options 中的 value 对应 */
    value: { type: null, value: '' },
  },
  data: {
    list: [],
    current: 0,
    blobStyle: 'opacity:0',
  },
  observers: {
    'options': function () {
      this._normalize();
    },
    'value': function (v) {
      this._syncByValue(v);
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
      const raw = this.data.options || [];
      const list = raw.map((opt, i) => {
        if (opt && typeof opt === 'object') {
          return {
            label: opt.label !== undefined && opt.label !== null ? String(opt.label) : String(i + 1),
            value: opt.value !== undefined ? opt.value : i,
            _key: 'o' + i,
          };
        }
        return { label: String(opt), value: opt, _key: 'o' + i };
      });
      this.setData({ list }, () => this._syncByValue(this.data.value));
    },

    _syncByValue(v) {
      const list = this.data.list;
      if (!list.length) return;
      let idx = list.findIndex((it) => it.value === v);
      if (idx < 0) idx = 0;
      this.setData({ current: idx }, () => this._measure());
    },

    _measure() {
      const list = this.data.list;
      const idx = this.data.current;
      if (!list.length) return;
      this.createSelectorQuery()
        .select('.cell-seg')
        .boundingClientRect()
        .selectAll('.cell-seg__item')
        .boundingClientRect()
        .exec((res) => {
          const seg = res && res[0];
          const rects = (res && res[1]) || [];
          const rect = rects[idx];
          if (!seg || !rect || !rect.width) return;
          // 1px 边框 + 3px 内边距：滑块 left:3px 相对 padding box，所以减去 4
          const x = rect.left - seg.left - 4;
          this.setData({
            blobStyle:
              'width:' + rect.width.toFixed(2) + 'px;' +
              'transform:translateX(' + x.toFixed(2) + 'px);' +
              'opacity:1',
          });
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
