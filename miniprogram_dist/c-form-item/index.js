/**
 * c-form-item · 表单项
 * 放在 c-form 内使用：读取父表单的 model / rules / label 配置，负责单个字段的标签与校验提示。
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  relations: {
    '../c-form/index': { type: 'parent' },
  },
  properties: {
    /** 字段名（支持 a.b 路径） */
    prop: { type: String, value: '' },
    /** 标签文字 */
    label: { type: String, value: '' },
    /** 本字段专属的校验规则（会与父表单 rules[prop] 合并） */
    rules: { type: Array, value: [] },
    /** 必填星号（rules 里含 required 时自动显示） */
    required: { type: Boolean, value: false },
    /** 覆盖父表单的 labelWidth */
    labelWidth: { type: String, value: '' },
    /** 覆盖父表单的 labelPosition */
    labelPosition: { type: String, value: '' },
  },
  data: {
    error: '',
    pos: 'left',
    width: '84px',
    showMsg: true,
    isRequired: false,
  },
  observers: {
    'rules, required, prop': function () {
      this._syncRequired();
    },
  },
  lifetimes: {
    attached() {
      this._syncConfig();
      this._syncRequired();
    },
  },
  methods: {
    _getParent() {
      if (!this._parent) {
        try {
          this._parent = this.getRelationNodes('../c-form/index')[0] || null;
        } catch (e) {
          this._parent = null;
        }
      }
      return this._parent;
    },
    _syncConfig(cfg) {
      const p = this._getParent();
      const c = cfg || (p && p.data) || {};
      const pos = this.data.labelPosition || c.labelPosition || 'left';
      const width = this.data.labelWidth || c.labelWidth || '84px';
      this.setData({
        pos: pos,
        width: width,
        showMsg: c.showMessage === false ? false : true,
      });
    },
    /** 父表单配置变化时由父级调用 */
    syncConfig(cfg) {
      this._syncConfig(cfg);
      this._syncRequired();
    },
    _syncRequired() {
      const rules = this._rules();
      const isRequired = !!this.data.required || rules.some(function (r) {
        return r && r.required;
      });
      if (isRequired !== this.data.isRequired) this.setData({ isRequired: isRequired });
    },
    _getByPath(obj, path) {
      if (!path) return undefined;
      return String(path)
        .split('.')
        .reduce(function (o, k) {
          return o === null || o === undefined ? undefined : o[k];
        }, obj);
    },
    _value() {
      const p = this._getParent();
      const model = (p && p.data && p.data.model) || {};
      return this._getByPath(model, this.data.prop);
    },
    _rules() {
      const own = this.data.rules || [];
      const p = this._getParent();
      const parentRules = (p && p.data && p.data.rules) || {};
      const base = this.data.prop && parentRules[this.data.prop] ? parentRules[this.data.prop] : [];
      return (base || []).concat(own);
    },
    _isEmpty(v) {
      if (v === undefined || v === null) return true;
      if (typeof v === 'string') return v.trim() === '';
      if (Array.isArray(v)) return v.length === 0;
      return false;
    },
    _check(rule, value) {
      const label = this.data.label || this.data.prop || '该项';
      if (rule.required && this._isEmpty(value)) return rule.message || '请输入' + label;
      if (this._isEmpty(value)) return '';
      const str = String(value);
      if (rule.pattern) {
        let re = null;
        try {
          re = rule.pattern instanceof RegExp ? rule.pattern : new RegExp(rule.pattern);
        } catch (e) {
          re = null;
        }
        if (re && !re.test(str)) return rule.message || label + '格式不正确';
      }
      if (rule.min !== undefined) {
        const tooShort = Array.isArray(value) ? value.length < rule.min : str.length < rule.min;
        if (tooShort) return rule.message || label + '至少 ' + rule.min + ' 个字符';
      }
      if (rule.max !== undefined) {
        const tooLong = Array.isArray(value) ? value.length > rule.max : str.length > rule.max;
        if (tooLong) return rule.message || label + '最多 ' + rule.max + ' 个字符';
      }
      if (rule.len !== undefined && str.length !== rule.len) {
        return rule.message || label + '长度为 ' + rule.len + ' 个字符';
      }
      return '';
    },
    /** 校验本字段（由 c-form 调用，也可单独调用） */
    validate() {
      const value = this._value();
      const rules = this._rules();
      let message = '';
      for (let i = 0; i < rules.length; i++) {
        const msg = this._check(rules[i] || {}, value);
        if (msg) {
          message = msg;
          break;
        }
      }
      this.setData({ error: message });
      return { valid: !message, message: message };
    },
    clearValidate() {
      if (this.data.error) this.setData({ error: '' });
    },
  },
});
