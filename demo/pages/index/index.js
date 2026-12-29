const app = getApp();
const { navigateByKey, themeOf, buildDockItems, applySystemTheme } = require('../../utils/dock');

const TASK_SEED = [
  { id: '1', status: 'coral', title: '3号楼 5层梁板砼浇筑旁站', meta: '今天 14:00 · 3号楼 5层', tone: 'amber', right: '25 分钟后' },
  { id: '2', status: 'default', title: '2号楼钢筋隐蔽验收申请', meta: '张工 · 2 小时前 · 3 张现场照片', tone: 'blue', right: '待验收' },
  { id: '3', status: 'down', title: '回复：监理通知单 007 号', meta: '建设单位 · 昨天 16:20', tone: 'gray', right: '待办' },
];

Page({
  data: {
    theme: 'light',
    statusBarHeight: 20,
    dockItems: [],
    tasks: [],
    pending: 3,
    heroSub: '下一项 14:00 开始',
    metrics: [],
  },

  onLoad() {
    this.setData({ statusBarHeight: app.globalData.statusBarHeight });
    const tasks = TASK_SEED.map((t) => Object.assign({}, t, { done: false }));
    this.setData({ tasks }, () => this._refresh());
  },

  onShow() {
    this.applyTheme(themeOf(app));
  },

  applyTheme(theme) {
    applySystemTheme(theme);
    this.setData({ theme, dockItems: buildDockItems(theme, { todo: this.data.pending }) });
  },

  _refresh() {
    const tasks = this.data.tasks;
    const pending = tasks.filter((t) => !t.done).length;
    const doneCount = 4 + tasks.length - pending;
    const heroSub = pending > 0 ? '下一项 14:00 开始' : '今天的待办都处理完了';
    this.setData({
      pending,
      heroSub,
      metrics: [
        { label: '待验收', value: 2, tone: 'blue' },
        { label: '待整改', value: 1, tone: 'amber' },
        { label: '已完成', value: doneCount, tone: 'green' },
      ],
      dockItems: buildDockItems(this.data.theme, { todo: pending }),
    });
  },

  onTaskTap(e) {
    const index = Number(e.currentTarget.dataset.index);
    const key = 'tasks[' + index + '].done';
    this.setData({ [key]: !this.data.tasks[index].done }, () => this._refresh());
  },

  onDockChange(e) {
    navigateByKey('todo', e.detail.key);
  },

  onToggleTheme() {
    app.toggleTheme(this);
  },

  onMenuTap() {
    wx.showToast({ title: '菜单（示例）', icon: 'none' });
  },

  onTitleTap() {
    wx.showToast({ title: '切换项目（示例）', icon: 'none' });
  },
});
