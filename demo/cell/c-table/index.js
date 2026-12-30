/**
 * c-table · 表格
 * columns: [{ key, title, flex?, width?, align?: left|center|right, ellipsis? }]
 * data: 行对象数组；事件：rowclick { row, index }
 */
Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 列定义：[{ key, title, flex?, width?, align?, ellipsis? }] */
    columns: { type: Array, value: [] },
    /** 行数据对象数组 */
    data: { type: Array, value: [] },
    /** 斑马纹 */
    striped: { type: Boolean, value: false },
    /** 外边框 */
    border: { type: Boolean, value: true },
    /** 行可点击（显示 hover 反馈并触发 rowclick） */
    clickable: { type: Boolean, value: false },
    emptyText: { type: String, value: '暂无数据' },
    /** 尺寸：default | small */
    size: { type: String, value: 'default' },
  },
  data: {
    cols: [],
    rows: [],
  },
  observers: {
    'columns, data'(columns, data) {
      this._sync(columns, data);
    },
  },
  lifetimes: {
    attached() {
      this._sync(this.data.columns, this.data.data);
    },
  },
  methods: {
    _align(a) {
      return a === 'center' || a === 'right' ? a : 'left';
    },
    _sync(columns, data) {
      const source = columns || [];
      const cols = source.map(function (c, i) {
        const align = c.align === 'center' || c.align === 'right' ? c.align : 'left';
        return {
          key: c.key || 'c' + i,
          title: c.title || '',
          align: align,
          ellipsis: !!c.ellipsis,
          style: c.width ? 'width:' + c.width + ';flex:none;' : 'flex:' + (c.flex || 1) + ';min-width:0;',
        };
      });
      const rows = (data || []).map(function (row, ri) {
        return {
          _key: 'r' + ri,
          cells: source.map(function (c, ci) {
            const col = cols[ci];
            const raw = c.key ? row[c.key] : '';
            return {
              key: col.key + '_' + ci,
              text: raw === null || raw === undefined ? '' : String(raw),
              align: col.align,
              ellipsis: col.ellipsis,
              style: col.style,
            };
          }),
        };
      });
      this.setData({ cols: cols, rows: rows });
    },
    onRowTap(e) {
      if (!this.data.clickable) return;
      const index = Number(e.currentTarget.dataset.index);
      this.triggerEvent('rowclick', { row: this.data.data[index], index: index });
    },
  },
});
