const { readTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    tags: [
      { id: 't1', type: 'primary', text: '待验收' },
      { id: 't2', type: 'success', text: '已归档' },
      { id: 't3', type: 'warning', text: '整改中' },
    ],
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar(theme);
    if (theme !== this.data.theme) this.setData({ theme });
  },

  onExtraTap() {
    this.selectComponent('#toast').open('点击了卡片右上角 extra');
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

  onAvatarTap() {
    this.selectComponent('#toast').open('点击了头像');
  },
});
