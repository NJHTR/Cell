/**
 * c-bubble · 消息气泡
 * role="user"：品牌蓝实心、右下小尖角；role="ai"：扁平卡片白底细线、左下小尖角
 */
Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 角色：user | ai */
    role: { type: String, value: 'ai' },
    /** 消息文本（也可用默认插槽自定义富内容，如卡片、按钮） */
    text: { type: String, value: '' },
  },
});
