/**
 * c-toast · 轻提示（函数式调用）
 * 页面放一个 <c-toast id="toast" />，然后：
 *   this.selectComponent('#toast').success('保存成功');
 *   this.selectComponent('#toast').open({ message: '已复制', type: 'text', duration: 2000 });
 *   const t = this.selectComponent('#toast').loading('提交中…'); t.close();
 */
const ICON_MAP = {
  success: 'check-circle',
  fail: 'close',
  error: 'close',
  warning: 'alert',
};

Component({
  externalClasses: ['custom-class'],
  properties: {
    zIndex: { type: Number, value: 2000 },
  },
  data: {
    visible: false,
    message: '',
    type: 'text',
    iconName: '',
    loading: false,
  },
  lifetimes: {
    detached() {
      this._clear();
    },
  },
  methods: {
    _clear() {
      if (this._timer) {
        clearTimeout(this._timer);
        this._timer = null;
      }
    },
    /** 打开：open('消息') 或 open({ message, type: 'text'|'success'|'fail'|'warning'|'loading', duration }) */
    open(options) {
      const o = typeof options === 'string' ? { message: options } : options || {};
      const type = o.type || 'text';
      this._clear();
      this.setData({
        visible: true,
        message: o.message || '',
        type: type,
        iconName: ICON_MAP[type] || '',
        loading: type === 'loading',
      });
      const duration = o.duration === undefined ? (type === 'loading' ? 0 : 2000) : o.duration;
      if (duration > 0) {
        this._timer = setTimeout(() => {
          this.close();
        }, duration);
      }
      return this;
    },
    success(message, opts) {
      return this.open(Object.assign({ message: message, type: 'success' }, opts || {}));
    },
    fail(message, opts) {
      return this.open(Object.assign({ message: message, type: 'fail' }, opts || {}));
    },
    warning(message, opts) {
      return this.open(Object.assign({ message: message, type: 'warning' }, opts || {}));
    },
    loading(message) {
      return this.open({ message: message, type: 'loading', duration: 0 });
    },
    close() {
      this._clear();
      if (this.data.visible) this.setData({ visible: false });
      this.triggerEvent('close');
    },
  },
});
