/**
 * c-alert · 提示条（行内消息）
 * type: primary | success | warning | danger
 * 事件：close；默认插槽可放操作按钮。
 */
const ICONS = {
  primary: 'info',
  success: 'check-circle',
  warning: 'alert',
  danger: 'alert',
};

Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 类型：primary | success | warning | danger */
    type: { type: String, value: 'primary' },
    title: { type: String, value: '' },
    description: { type: String, value: '' },
    closable: { type: Boolean, value: false },
    showIcon: { type: Boolean, value: true },
    /** 自定义图标名（覆盖 type 默认图标） */
    icon: { type: String, value: '' },
  },
  data: {
    iconName: 'info',
  },
  observers: {
    'type, icon'(type, icon) {
      this.setData({ iconName: icon || ICONS[type] || 'info' });
    },
  },
  lifetimes: {
    attached() {
      const d = this.data;
      this.setData({ iconName: d.icon || ICONS[d.type] || 'info' });
    },
  },
  methods: {
    onClose() {
      this.triggerEvent('close');
    },
  },
});
