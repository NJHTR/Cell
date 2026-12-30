/**
 * c-select · 选择器（玻璃底部弹层）
 * options: string[] 或 [{ label, value, disabled? }]
 * 点击触发器打开底部选项面板，选中后自动收起。
 * 事件：change { value, index, option }、open、close
 */
function normalize(options) {
  return (options || []).map(function (item, i) {
    if (item !== null && typeof item === 'object') {
      const label = item.label !== undefined ? String(item.label) : String(item.value);
      const value = item.value !== undefined ? item.value : label;
      return { _key: 'o' + i, label: label, value: value, disabled: !!item.disabled };
    }
    return { _key: 'o' + i, label: String(item), value: item, disabled: false };
  });
}

Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 选项：string[] | [{ label, value, disabled? }] */
    options: { type: Array, value: [] },
    /** 当前值（受控，支持字符串 / 数字） */
    value: { type: null, value: '' },
    placeholder: { type: String, value: '请选择' },
    /** 弹层标题 */
    title: { type: String, value: '' },
    disabled: { type: Boolean, value: false },
    zIndex: { type: Number, value: 940 },
  },
  data: {
    open: false,
    list: [],
    hasValue: false,
    currentValue: '',
    currentLabel: '',
  },
  observers: {
    'options, value'(options, value) {
      this._sync(options, value);
    },
  },
  lifetimes: {
    attached() {
      this._sync(this.data.options, this.data.value);
    },
  },
  methods: {
    _sync(options, value) {
      const list = normalize(options);
      let matched = null;
      let hasValue = false;
      for (let i = 0; i < list.length; i++) {
        if (list[i].value === value || (value !== '' && value !== null && value !== undefined && String(list[i].value) === String(value))) {
          matched = list[i];
          hasValue = true;
          break;
        }
      }
      this.setData({
        list: list,
        hasValue: hasValue,
        currentValue: matched ? matched.value : value,
        currentLabel: matched ? matched.label : '',
      });
    },
    noop() {},
    onTriggerTap() {
      if (this.data.disabled) return;
      this.setData({ open: true });
      this.triggerEvent('open');
    },
    onClose() {
      if (!this.data.open) return;
      this.setData({ open: false });
      this.triggerEvent('close');
    },
    onSelect(e) {
      const index = Number(e.currentTarget.dataset.index);
      const item = this.data.list[index];
      if (!item || item.disabled) return;
      this.setData({
        open: false,
        hasValue: true,
        currentValue: item.value,
        currentLabel: item.label,
      });
      this.triggerEvent('change', { value: item.value, index: index, option: item });
      this.triggerEvent('close');
    },
  },
});
