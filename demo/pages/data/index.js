const { readTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    tags: [
      { id: 't1', type: 'primary', text: '进行中' },
      { id: 't2', type: 'success', text: '已完成' },
      { id: 't3', type: 'warning', text: '待处理' },
    ],
    basicColumns: [
      { key: 'name', title: '名称', flex: 2, ellipsis: true },
      { key: 'status', title: '状态', flex: 1, align: 'center' },
      { key: 'updated', title: '更新时间', flex: 1.2, align: 'right' },
    ],
    basicData: [
      { id: 1, name: '设计规范 v2.1', status: '已发布', updated: '12-28' },
      { id: 2, name: '组件文档', status: '审核中', updated: '12-29' },
      { id: 3, name: '图标库更新', status: '草稿', updated: '12-30' },
      { id: 4, name: '深色主题适配', status: '已发布', updated: '12-30' },
    ],
    smallColumns: [
      { key: 'order', title: '订单号', flex: 1.4 },
      { key: 'amount', title: '金额', flex: 1, align: 'right' },
      { key: 'state', title: '状态', flex: 1, align: 'center' },
    ],
    smallData: [
      { id: 1, order: '#1024', amount: '¥ 128.00', state: '已完成' },
      { id: 2, order: '#1025', amount: '¥ 56.00', state: '处理中' },
      { id: 3, order: '#1026', amount: '¥ 392.00', state: '已完成' },
    ],
    emptyData: [],
    codeWxml: '<c-slider value="{{value}}" min="0" max="100" bind:change="onChange" />',
    codeJs: "Page({\n  data: { value: 40 },\n  onChange(e) {\n    this.setData({ value: e.detail.value });\n  },\n});",
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar(theme);
    if (theme !== this.data.theme) this.setData({ theme });
  },

  onExtraTap() {
    this.selectComponent('#toast').open('点击了卡片右上角 extra');
  },

  onRowTap(e) {
    const row = e.detail.row || {};
    this.selectComponent('#toast').open('点击了第 ' + (e.detail.index + 1) + ' 行：' + (row.name || ''));
  },

  onTagClose(e) {
    const index = Number(e.currentTarget.dataset.index);
    const tags = this.data.tags.slice();
    const removed = tags.splice(index, 1)[0];
    this.setData({ tags: tags });
    this.selectComponent('#toast').open('关闭了标签：' + (removed ? removed.text : ''));
  },

  onTagTap() {
    this.selectComponent('#toast').open('点击了标签');
  },

  onCodeCopy() {
    this.selectComponent('#toast').open('代码已复制到剪贴板');
  },

  onAvatarTap() {
    this.selectComponent('#toast').open('点击了头像');
  },
});
