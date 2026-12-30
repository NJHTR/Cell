/**
 * c-breadcrumb · 面包屑导航
 *
 * 受控 items（字符串或 { label, value, icon, disabled }），最后一项为当前页不可点击；
 * 点击前面项触发 select 事件（{ value, index, item }）。
 */
function normalizeItems(items) {
  return (items || []).map(function (raw, i) {
    const it = raw && typeof raw === 'object' ? raw : { label: String(raw) };
    const label = it.label === undefined || it.label === null ? '' : String(it.label);
    return {
      _key: 'b' + i,
      label: label,
      value: it.value !== undefined && it.value !== null ? it.value : label,
      icon: it.icon || '',
      disabled: !!it.disabled,
    };
  });
}

Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 面包屑项：字符串或 { label, value, icon, disabled } */
    items: { type: Array, value: [] },
    /** 分隔符 */
    separator: { type: String, value: '/' },
    /** 尺寸：default | small */
    size: { type: String, value: 'default' },
  },
  data: {
    list: [],
  },
  observers: {
    'items': function (items) {
      this.setData({ list: normalizeItems(items) });
    },
  },
  methods: {
    onTap(e) {
      const index = Number(e.currentTarget.dataset.index);
      const list = this.data.list || [];
      const item = list[index];
      if (!item || item.disabled) return;
      if (index >= list.length - 1) return;
      this.triggerEvent('select', { value: item.value, index: index, item: item });
    },
  },
});
