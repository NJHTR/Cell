/**
 * c-form · 表单容器
 * 管理 c-form-item 的标签布局与统一校验（rules 基于 model）。
 * 用法：
 *   const form = this.selectComponent('#form');
 *   form.validate((valid, errors) => { ... });  // 或 await form.validate()
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  relations: {
    '../c-form-item/index': {
      type: 'child',
      linked(target) {
        this._addItem(target);
      },
      unlinked(target) {
        this._removeItem(target);
      },
    },
  },
  properties: {
    /** 表单数据对象，如 { name: '', phone: '' } */
    model: { type: Object, value: {} },
    /** 校验规则：{ 字段: [{ required, message, pattern, min, max, len }] } */
    rules: { type: Object, value: {} },
    /** 标签宽度（labelPosition 为 top 时无效） */
    labelWidth: { type: String, value: '84px' },
    /** 标签位置：left | right | top */
    labelPosition: { type: String, value: 'left' },
    /** 是否显示校验错误文字 */
    showMessage: { type: Boolean, value: true },
  },
  lifetimes: {
    created() {
      this._items = [];
    },
  },
  observers: {
    'labelWidth, labelPosition, showMessage': function () {
      this._syncItems();
    },
  },
  methods: {
    _addItem(item) {
      if (!this._items) this._items = [];
      if (this._items.indexOf(item) < 0) this._items.push(item);
      if (item && typeof item.syncConfig === 'function') item.syncConfig(this.data);
    },
    _removeItem(item) {
      if (!this._items) return;
      const i = this._items.indexOf(item);
      if (i >= 0) this._items.splice(i, 1);
    },
    _syncItems() {
      const cfg = this.data;
      (this._items || []).forEach(function (item) {
        if (item && typeof item.syncConfig === 'function') item.syncConfig(cfg);
      });
    },
    _collect() {
      let valid = true;
      const errors = {};
      const results = [];
      (this._items || []).forEach(function (item) {
        const r = item && typeof item.validate === 'function' ? item.validate() : { valid: true, message: '' };
        results.push({ prop: item.data.prop, valid: r.valid, message: r.message || '' });
        if (!r.valid) {
          valid = false;
          if (item.data.prop) errors[item.data.prop] = r.message || '校验失败';
        }
      });
      return { valid: valid, errors: errors, results: results };
    },
    /** 校验全部字段；支持回调与 Promise */
    validate(callback) {
      const res = this._collect();
      if (typeof callback === 'function') callback(res.valid, res.errors, res.results);
      return Promise.resolve(res.valid);
    },
    /** 校验单个字段 */
    validateField(prop, callback) {
      const item = (this._items || []).find(function (it) {
        return it.data.prop === prop;
      });
      const r = item && typeof item.validate === 'function' ? item.validate() : { valid: true, message: '' };
      if (typeof callback === 'function') callback(r.valid, r.message);
      return Promise.resolve(r.valid);
    },
    /** 清除全部校验提示 */
    clearValidate() {
      (this._items || []).forEach(function (item) {
        if (item && typeof item.clearValidate === 'function') item.clearValidate();
      });
    },
    /** 重置表单校验状态（model 数据请由页面重置） */
    resetFields() {
      this.clearValidate();
    },
  },
});
