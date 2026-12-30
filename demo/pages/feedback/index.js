const { readTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    dialogBasic: false,
    dialogCustom: false,
    popupShow: false,
    popupPosition: 'bottom',
    drawerShow: false,
    drawerPos: 'right',
    drawerTypes: ['article', 'image'],
    alertShow: true,
    sheetShow: false,
    actions: [
      { name: '拍照', subname: '使用相机拍摄照片' },
      { name: '从相册选择' },
      { name: '删除记录', color: '#FF4D4F' },
      { name: '不可用选项', disabled: true },
    ],
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar(theme);
    if (theme !== this.data.theme) this.setData({ theme });
  },

  openDialogBasic() {
    this.setData({ dialogBasic: true });
  },
  onDialogConfirm() {
    this.setData({ dialogBasic: false });
    this.selectComponent('#toast').success('点击了确定');
  },
  onDialogCancel() {
    this.setData({ dialogBasic: false });
  },
  closeDialogBasic() {
    this.setData({ dialogBasic: false });
  },

  openDialogCustom() {
    this.setData({ dialogCustom: true });
  },
  closeDialogCustom() {
    this.setData({ dialogCustom: false });
  },
  onCustomConfirm() {
    this.setData({ dialogCustom: false });
    this.selectComponent('#toast').success('已确认发布');
  },

  openPopup(e) {
    this.setData({ popupPosition: e.currentTarget.dataset.pos, popupShow: true });
  },
  closePopup() {
    this.setData({ popupShow: false });
  },

  openDrawerRight() {
    this.setData({ drawerPos: 'right', drawerShow: true });
  },
  openDrawerLeft() {
    this.setData({ drawerPos: 'left', drawerShow: true });
  },
  closeDrawer() {
    this.setData({ drawerShow: false });
    this.selectComponent('#toast').success('已应用筛选');
  },
  resetDrawer() {
    this.setData({ drawerTypes: [] });
    this.selectComponent('#toast').open('已重置筛选');
  },
  onDrawerTypes(e) {
    this.setData({ drawerTypes: e.detail.value });
  },

  onAlertClose() {
    this.setData({ alertShow: false });
    this.selectComponent('#toast').open('已关闭提示条');
  },
  onAlertAction() {
    this.selectComponent('#toast').open('点击了提示条操作');
  },

  openSheet() {
    this.setData({ sheetShow: true });
  },
  closeSheet() {
    this.setData({ sheetShow: false });
  },
  onSheetSelect(e) {
    const action = e.detail.action;
    this.setData({ sheetShow: false });
    this.selectComponent('#toast').open('选择了：' + action.name);
  },

  onToastTap(e) {
    const type = e.currentTarget.dataset.type;
    const toast = this.selectComponent('#toast');
    if (type === 'text') {
      toast.open('这是一条普通提示');
    } else if (type === 'success') {
      toast.success('保存成功');
    } else if (type === 'fail') {
      toast.fail('提交失败，请重试');
    } else if (type === 'warning') {
      toast.warning('请先填写必填项');
    } else {
      const t = toast.loading('提交中…');
      setTimeout(function () {
        t.close();
      }, 1500);
    }
  },
});
