/**
 * c-menu · 垂直菜单 / 导航列表
 *
 * 支持分组标题（group: true）与菜单项：图标、主标题、说明（desc）、角标（badge）、
 * 右侧附加文本（extra）与类型标签（tag）；受控 value 高亮当前项。
 * 事件：change（{ value, index, item }）
 */
function normalizeItems(items) {
  const out = [];
  (items || []).forEach(function (raw, i) {
    const it = raw && typeof raw === 'object' ? raw : { label: String(raw) };
    const group = !!(it.group || it.type === 'group');
    const label = it.label === undefined || it.label === null ? '' : String(it.label);
    const value = it.value !== undefined && it.value !== null ? it.value : label;
    out.push({
      _key: 'm' + i,
      group: group,
      label: label,
      value: value,
      icon: it.icon || '',
      extra: it.extra === undefined || it.extra === null ? '' : String(it.extra),
      desc: it.desc || it.description || '',
      tag: it.tag || '',
      badge: it.badge === undefined ? '' : it.badge,
      disabled: !!it.disabled,
    });
  });
  return out;
}

Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 菜单项：字符串或 { label, value, icon, extra, desc, tag, badge, disabled }；{ group: true } 为分组标题 */
    items: { type: Array, value: [] },
    /** 当前选中项的值 */
    value: { type: null, value: '' },
    /** 尺寸：default | small */
    size: { type: String, value: 'default' },
    disabled: { type: Boolean, value: false },
    emptyText: { type: String, value: '暂无选项' },
  },
  data: {
    list: [],
    currentIndex: -1,
  },
  observers: {
    'items': function (items) {
      const list = normalizeItems(items);
      const cur = this.data.value;
      let idx = -1;
      for (let i = 0; i < list.length; i++) {
        if (!list[i].group && list[i].value === cur) {
          idx = i;
          break;
        }
      }
      this.setData({ list: list, currentIndex: idx });
    },
    'value': function (v) {
      const list = this.data.list || [];
      let idx = -1;
      for (let i = 0; i < list.length; i++) {
        if (!list[i].group && list[i].value === v) {
          idx = i;
          break;
        }
      }
      if (idx !== this.data.currentIndex) this.setData({ currentIndex: idx });
    },
  },
  methods: {
    onTap(e) {
      if (this.data.disabled) return;
      const index = Number(e.currentTarget.dataset.index);
      const list = this.data.list || [];
      const item = list[index];
      if (!item || item.group || item.disabled) return;
      this.triggerEvent('change', { value: item.value, index: index, item: item });
    },
  },
});
