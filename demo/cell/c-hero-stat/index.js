/**
 * c-hero-stat · 首页大数字指标
 * 52px 大数字 + 圆形箭头 + 说明文字 + 底部一行三列小指标
 * metrics: [{ label, value, tone?: 'blue' | 'amber' | 'green', icon?: 图片地址 }]
 * tone 不传 icon 时自动匹配内置单线图标：blue→盾牌勾 / amber→警示三角 / green→圆圈勾
 */
const TONE_ICON = {
  blue: 'shield',
  amber: 'alert',
  green: 'check-circle',
};

Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 大数字 */
    value: { type: null, value: '' },
    /** 大数字右侧说明，如 "项待你处理" */
    label: { type: String, value: '' },
    /** 说明下方小字，如 "下一项 14:00 开始" */
    sub: { type: String, value: '' },
    /** 显示圆形箭头按钮 */
    showArrow: { type: Boolean, value: true },
    /** 底部小指标：[{ label, value, tone?, icon? }] */
    metrics: { type: Array, value: [] },
  },
  data: {
    list: [],
  },
  observers: {
    'metrics': function (metrics) {
      const list = (metrics || []).map((m, i) => {
        const item = m || {};
        const tone = item.tone || 'neutral';
        return {
          label: item.label === undefined || item.label === null ? '' : String(item.label),
          value: item.value === undefined || item.value === null ? '' : item.value,
          icon: item.icon || '',
          _key: 'm' + i,
          _tone: tone,
          _ic: TONE_ICON[tone] || '',
          _label: item.label === undefined || item.label === null ? '' : String(item.label),
          _value: item.value === undefined || item.value === null ? '' : item.value,
        };
      });
      this.setData({ list });
    },
  },
  methods: {
    onArrowTap() {
      this.triggerEvent('arrowtap');
    },
    onMetricTap(e) {
      const index = Number(e.currentTarget.dataset.index);
      this.triggerEvent('metrictap', { index, metric: this.data.list[index] });
    },
  },
});
