/**
 * c-radio-group · 单选框组
 * 受控：value 为当前选中值，change 事件返回新值。
 */
Component({
  externalClasses: ['custom-class'],
  relations: {
    '../c-radio/index': {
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
    /** 当前选中值（受控） */
    value: { type: null, value: '' },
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
      child.setChecked(child.data.value === this.data.value);
    },
    _syncAll() {
      const self = this;
      (this._children || []).forEach(function (c) {
        self._syncChild(c);
      });
    },
    _syncWith(val) {
      (this._children || []).forEach(function (c) {
        if (c && typeof c.setChecked === 'function') c.setChecked(c.data.value === val);
      });
    },
    selectChild(child) {
      if (this.data.disabled || !child) return;
      const val = child.data.value;
      this._syncWith(val);
      this.triggerEvent('change', { value: val });
    },
  },
});
