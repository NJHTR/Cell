const { readTheme, syncSystemBar } = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    form: {
      name: '周建国',
      phone: '',
      email: '',
      pwd: '',
      hobbies: ['inspect'],
      level: 'mid',
      notify: true,
      radius: 40,
    },
    rules: {
      name: [
        { required: true, message: '请输入姓名' },
        { min: 2, max: 12, message: '姓名长度 2-12 个字符' },
      ],
      phone: [
        { required: true, message: '请输入手机号' },
        { pattern: '^1\\d{10}$', message: '手机号格式不正确' },
      ],
      email: [{ pattern: '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', message: '邮箱格式不正确' }],
      pwd: [
        { required: true, message: '请输入密码' },
        { min: 6, message: '密码至少 6 位' },
      ],
    },
    score: 6,
    volume: 35,
  },

  onShow() {
    const theme = readTheme();
    syncSystemBar(theme);
    if (theme !== this.data.theme) this.setData({ theme });
  },

  onFieldInput(e) {
    const field = e.currentTarget.dataset.field;
    const obj = {};
    obj['form.' + field] = e.detail.value;
    this.setData(obj);
  },

  onSubmit() {
    const form = this.selectComponent('#demoForm');
    const toast = this.selectComponent('#toast');
    form.validate(function (valid, errors) {
      if (valid) {
        toast.success('校验通过，已提交');
      } else {
        const keys = Object.keys(errors);
        toast.fail(errors[keys[0]] || '校验失败');
      }
    });
  },

  onClear() {
    const form = this.selectComponent('#demoForm');
    form.clearValidate();
    this.selectComponent('#toast').open('已清除校验提示');
  },

  onNotifyChange(e) {
    this.setData({ 'form.notify': e.detail.value });
  },

  onSliderChange(e) {
    this.setData({ 'form.radius': e.detail.value });
  },

  onScoreChange(e) {
    this.setData({ score: e.detail.value });
  },

  onVolumeChange(e) {
    this.setData({ volume: e.detail.value });
  },

  onHobbiesChange(e) {
    this.setData({ 'form.hobbies': e.detail.value });
  },

  onLevelChange(e) {
    this.setData({ 'form.level': e.detail.value });
  },
});
