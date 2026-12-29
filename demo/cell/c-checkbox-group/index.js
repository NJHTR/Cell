/**
 * c-checkbox-group · 复选框组
 * 受控：value 为选中值数组，change 事件返回新数组。
 */
Component({
  externalClasses: ['custom-class'],
  relations: {
    '../c-checkbox/index': {
      type: 'child',
      linked(target) {
        this._add(target);
      },
      unlinked(target) {
        this._remove(target);
      },
    },
  },
  properties: {
    /** 选中值数组（受控） */
    value: { type: Array, value: [] },
    disabled: { type: Boolean, value: false },
  },
  observers: {
    value() {
      this._syncAll();
    },
  },
  lifetimes: {
    created() {
      this._children = [];
    },
    attached() {
      this._syncAll();
    },
  },
  methods: {
    _add(child) {
      if (!this._children) this._children = [];
      if (this._children.indexOf(child) < 0) this._children.push(child);
      this._syncChild(child);
    },
    _remove(child) {
      const i = (this._children || []).indexOf(child);
      if (i >= 0) this._children.splice(i, 1);
    },
    _syncChild(child) {
      if (!child || typeof child.setChecked !== 'function') return;
      const list = this.data.value || [];
      child.setChecked(list.indexOf(child.data.value) >= 0);
    },
    _syncAll() {
      const self = this;
      (this._children || []).forEach(function (c) {
        self._syncChild(c);
      });
    },
    _syncWith(list) {
      (this._children || []).forEach(function (c) {
        if (c && typeof c.setChecked === 'function') c.setChecked(list.indexOf(c.data.value) >= 0);
      });
    },
    toggleChild(child) {
      if (this.data.disabled || !child) return;
      const val = child.data.value;
      const list = (this.data.value || []).slice();
      const idx = list.indexOf(val);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(val);
      this._syncWith(list);
      this.triggerEvent('change', { value: list });
    },
  },
});
