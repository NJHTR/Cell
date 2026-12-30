/**
 * c-segmented · 分段控件（可拖动透镜）
 *
 * 2–5 个互斥选项的玻璃分段控件；吸收自 liquid-glass-react 的
 * GlassSegmentedControl：按住当前选中项可以左右拖着换（1:1 跟手、跨段即选中），
 * 松手后透镜以弹性曲线吸附到目标段；也可以直接点击任意分段。
 *
 * 事件：change { value, index }
 */
function normalize(items) {
  return (items || []).map(function (it, i) {
    if (it !== null && typeof it === 'object') {
      const label = it.label !== undefined ? String(it.label) : String(it.value);
      const value = it.value !== undefined ? it.value : label;
      return { _key: 's' + i, label: label, value: value, icon: it.icon || '', disabled: !!it.disabled };
    }
    return { _key: 's' + i, label: String(it), value: it, icon: '', disabled: false };
  });
}

Component({
  externalClasses: ['custom-class'],
  properties: {
    /** 选项：[{ label, value?, icon?, disabled? }] 或 string[] */
    items: { type: Array, value: [] },
    /** 当前选中值（受控，支持字符串 / 数字） */
    value: { type: null, value: '' },
    disabled: { type: Boolean, value: false },
    /** 尺寸：default | small */
    size: { type: String, value: 'default' },
  },
  data: {
    list: [],
    count: 1,
    currentIndex: 0,
    dragging: false,
    indicatorStyle: 'left:0%;width:100%;',
  },
  observers: {
    'items, value': function (items, value) {
      this._sync(items, value);
    },
  },
  lifetimes: {
    attached() {
      this._sync(this.data.items, this.data.value);
    },
    detached() {
      this._clearHold();
    },
  },
  methods: {
    _sync(items, value) {
      const list = normalize(items);
      const count = Math.max(1, list.length);
      let index = 0;
      for (let i = 0; i < list.length; i++) {
        if (!list[i].disabled) { index = i; break; }
      }
      for (let i = 0; i < list.length; i++) {
        const v = list[i].value;
        if (v === value || (value !== '' && value !== null && value !== undefined && String(v) === String(value))) {
          index = i;
          break;
        }
      }
      this.setData({
        list: list,
        count: count,
        currentIndex: index,
        indicatorStyle: this._style(index, count),
      });
    },
    _style(position, count) {
      const width = 100 / Math.max(1, count);
      return 'left:' + (position * width).toFixed(4) + '%;width:' + width.toFixed(4) + '%;';
    },
    _measure() {
      const self = this;
      const query = this.createSelectorQuery();
      query.select('.cell-segmented__track').boundingClientRect(function (rect) {
        if (rect) self._trackRect = rect;
      });
      query.exec();
    },
    _select(index, silent) {
      const list = this.data.list;
      if (index < 0 || index >= list.length || list[index].disabled) return false;
      if (index === this.data.currentIndex) return false;
      this.setData({
        currentIndex: index,
        indicatorStyle: this._style(index, this.data.count),
      });
      if (!silent) {
        this.triggerEvent('change', { value: list[index].value, index: index });
      }
      return true;
    },
    onTouchStart(e) {
      if (this.data.disabled) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const touched = e.target && e.target.dataset && e.target.dataset.index !== undefined
        ? Number(e.target.dataset.index)
        : -1;
      this._drag = {
        id: touch.identifier,
        startX: touch.clientX,
        touchedIndex: touched,
        startedOnCurrent: touched === this.data.currentIndex,
        active: false,
        moved: false,
      };
      this._trackRect = null;
      this._measure();
    },
    onTouchMove(e) {
      const drag = this._drag;
      if (!drag || this.data.disabled) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - drag.startX;
      if (!drag.active) {
        if (Math.abs(dx) < 4) return;
        // 只有按住「当前选中项」才能拖动；按未选中项是一次点击。
        if (!drag.startedOnCurrent) return;
        const current = this.data.list[this.data.currentIndex];
        if (!current || current.disabled) return;
        drag.active = true;
        this.setData({ dragging: true });
      }
      drag.moved = true;
      const rect = this._trackRect;
      if (!rect || !rect.width) return;
      const count = this.data.count;
      const itemWidth = rect.width / count;
      // 从按下位置（刚按下时的那一项）起算 1:1 跟手，越界时橡皮筋夹在两端。
      const base = drag.touchedIndex >= 0 ? drag.touchedIndex : this.data.currentIndex;
      const raw = base + dx / itemWidth;
      const clamped = Math.max(0, Math.min(count - 1, raw));
      this.setData({ indicatorStyle: this._style(clamped, count) });
      const next = Math.round(clamped);
      if (next !== this.data.currentIndex) {
        const list = this.data.list;
        if (list[next] && !list[next].disabled) {
          this.setData({ currentIndex: next });
          this.triggerEvent('change', { value: list[next].value, index: next });
        }
      }
    },
    onTouchEnd() {
      const drag = this._drag;
      this._drag = null;
      if (!drag || this.data.disabled) return;
      if (drag.active) {
        this.setData({
          dragging: false,
          indicatorStyle: this._style(this.data.currentIndex, this.data.count),
        });
        return;
      }
      // 没有拖动：按点击处理（点在哪个分段就选哪个）
      if (drag.touchedIndex >= 0) this._select(drag.touchedIndex);
    },
    onTouchCancel() {
      const drag = this._drag;
      this._drag = null;
      if (drag && drag.active) {
        this.setData({
          dragging: false,
          indicatorStyle: this._style(this.data.currentIndex, this.data.count),
        });
      }
    },
    _clearHold() {},
  },
});
