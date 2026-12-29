/**
 * c-cell · 列表项
 * 状态三角标（朝上=推进中 / 朝下=等待 / 珊瑚=紧急 / 绿=完成）
 * + 标题 / 说明 / 右侧状态文字 / 箭头 / 完成划线态
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 主标题 */
    title: { type: String, value: '' },
    /** 副说明 */
    meta: { type: String, value: '' },
    /** 右侧文字，如 "待验收" / "25 分钟后" / "已归档" */
    right: { type: String, value: '' },
    /** 状态三角：default（蓝·朝上）| down（灰·朝下）| coral（珊瑚·朝上）| green（绿·朝上）| none（不显示） */
    status: { type: String, value: 'default' },
    /** 右侧文字颜色：none（继承主文字）| amber | blue | green | gray */
    tone: { type: String, value: 'none' },
    /** 显示右侧箭头 */
    chevron: { type: Boolean, value: false },
    /** 显示顶部细分隔线（列表第一项请传 false） */
    divider: { type: Boolean, value: true },
    /** 完成态：标题划线变淡 */
    done: { type: Boolean, value: false },
    /** 可点击：按压缩放反馈并抛出 click 事件 */
    clickable: { type: Boolean, value: false },
  },
  methods: {
    onTap() {
      if (!this.data.clickable) return;
      this.triggerEvent('click');
    },
  },
});
