/**
 * c-liquid-glass · WebGL 液态玻璃容器
 *
 * 真实 WebGL 玻璃：背景多点模糊 + 边缘折射（色散）+ 高光边 + 投影；
 * 开启 lens 后可在容器内拖动一枚玻璃凸透镜（放大 + 折射背景，弹簧跟随）。
 *
 * 用法前提：传入 src（与页面全屏背景图一致的图片地址，<image mode="scaleToFill"> 铺满屏幕），
 * 建议页面设置 disableScroll 且背景图 position: fixed。
 */
const { SurfaceRenderer } = require('../glass/surface-engine');
const core = require('../glass/core');

Component({
  options: {
    multipleSlots: true,
  },
  externalClasses: ['custom-class'],
  properties: {
    /** 背景图地址（必须，与页面全屏背景图一致） */
    src: { type: String, value: '' },
    /** 玻璃圆角（px） */
    radius: { type: Number, value: 24 },
    /** 背景模糊半径（px） */
    blur: { type: Number, value: 4 },
    /** 边缘折射强度（px），越大边缘弯折越明显 */
    refraction: { type: Number, value: 24 },
    /** 乳白染色强度 0-1 */
    tintAlpha: { type: Number, value: 0.04 },
    /** 开启可拖动的液态玻璃透镜 */
    lens: { type: Boolean, value: false },
    /** 透镜直径（px） */
    lensSize: { type: Number, value: 96 },
    /** 透镜放大倍率 */
    lensZoom: { type: Number, value: 1.16 },
    /** 容器高度，如 "220px"；不传则撑满父容器（父级需有明确高度） */
    height: { type: String, value: '' },
  },
  data: {
    useGL: false,
    webglFailed: false,
    rootStyle: '',
  },
  observers: {
    height(v) {
      this.setData({ rootStyle: v ? 'height:' + v : '' });
    },
  },
  lifetimes: {
    attached() {
      this._win = core.getWindowInfo();
      this.setData({
        rootStyle: this.data.height ? 'height:' + this.data.height : '',
        useGL: !!this.data.src,
      });
    },
    ready() {
      if (this.data.useGL) this._initRenderer();
    },
    detached() {
      if (this.renderer) {
        this.renderer.destroy();
        this.renderer = null;
      }
    },
  },
  methods: {
    _initRenderer(retry) {
      const self = this;
      const attempt = retry || 0;
      this.createSelectorQuery()
        .select('#cellLiquidCanvas')
        .fields({ node: true, size: true, rect: true })
        .exec((res) => {
          const info = res && res[0];
          if (!info || !info.node) {
            if (attempt < 3) {
              setTimeout(function () {
                self._initRenderer(attempt + 1);
              }, 120);
              return;
            }
            self._fail('canvas 节点不可用');
            return;
          }
          self._canvasRect = { left: info.left, top: info.top, width: info.width, height: info.height };
          const win = self._win || core.getWindowInfo();
          try {
            self.renderer = new SurfaceRenderer({
              canvas: info.node,
              rect: self._canvasRect,
              pad: 18,
              windowWidth: win.windowWidth,
              windowHeight: win.windowHeight,
              pixelRatio: win.pixelRatio,
              src: self.data.src,
              radius: self.data.radius,
              blur: self.data.blur,
              refraction: self.data.refraction,
              tintAlpha: self.data.tintAlpha,
              lens: self.data.lens,
              lensSize: self.data.lensSize,
              lensZoom: self.data.lensZoom,
              onReady: () => {
                self.triggerEvent('ready');
              },
              onError: (msg) => self._fail(msg),
            });
          } catch (e) {
            self._fail(e && e.message ? e.message : String(e));
          }
        });
    },
    _fail(msg) {
      if (this.data.webglFailed) return;
      this.setData({ webglFailed: true });
      this.triggerEvent('error', { message: msg });
    },
    _point(e) {
      const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      if (!t) return null;
      if (typeof t.clientX === 'number') return { x: t.clientX, y: t.clientY };
      const r = this._canvasRect || { left: 0, top: 0 };
      return { x: r.left + (t.x || 0), y: r.top + (t.y || 0) };
    },
    onTouchStart(e) {
      if (!this.renderer) return;
      const p = this._point(e);
      if (p) this.renderer.touchStart(p.x, p.y);
    },
    onTouchMove(e) {
      if (!this.renderer) return;
      const p = this._point(e);
      if (p) this.renderer.touchMove(p.x, p.y);
    },
    onTouchEnd() {
      if (this.renderer) this.renderer.touchEnd();
    },
  },
});
