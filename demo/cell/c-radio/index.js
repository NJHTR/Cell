/**
 * c-radio · 单选框
 * 独立使用：checked 受控 + change { checked, value }
 * 放在 c-radio-group 内：由父组统一管理 value
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  relations: {
    '../c-radio-group/index': { type: 'parent' },
  },
  properties: {
    /** 选项值（分组内用于匹配） */
    value: { type: null, value: '' },
    /** 是否选中（独立使用时受控） */
    checked: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    /** 选项文字（也可用默认插槽） */
    label: { type: String, value: '' },
  },
  data: {
    inner: false,
  },
  observers: {
    checked(v) {
      const group = this._group();
      if (!group && !!v !== this.data.inner) this.setData({ inner: !!v });
    },
  },
  lifetimes: {
    attached() {
      this.setData({ inner: !!this.data.checked });
      const group = this._group();
      if (group && group._syncChild) group._syncChild(this);
    },
  },
  methods: {
    _group() {
      return this.getRelationNodes('../c-radio-group/index')[0] || null;
    },
    /** 供 c-radio-group 调用 */
    setChecked(flag) {
      if (!!flag !== this.data.inner) this.setData({ inner: !!flag });
    },
    onTap() {
      if (this.data.disabled) return;
      const group = this._group();
      if (group) {
        if (group.data.disabled) return;
        group.selectChild(this);
        return;
      }
      const checked = !this.data.inner;
      this.setData({ inner: checked });
      this.triggerEvent('change', { checked: checked, value: this.data.value });
    },
  },
});
