/* Cell UI 展示站 · 液态玻璃（WebGL）：LiquidGlass / 引擎指南 */
(function () {
  var H = window.H;
  var define = window.defineComponent;

  define({
    id: 'liquid-glass', name: 'LiquidGlass', cn: '液态玻璃容器', cat: 'glass', doc: 'docs/glass.md',
    summary: 'WebGL 液态玻璃面板：圆角矩形边缘真实折射与 RGB 色散、12 点背景模糊、淡染色与投影；「光是被弯折的，不是画上去的」——干净的玻璃体 + 游走发丝高光边 + 指针光池，可开启可拖动的液滴透镜（按压胀大、拖动拉伸成水滴拖尾，放大并折射下方内容）。',
    demos: [
      {
        title: '实时 WebGL 液态玻璃（可拖动透镜）',
        desc: '下方是运行在浏览器中的真实 SurfaceRenderer 引擎：按住玻璃面板内的凸透镜并拖动，可放大并弯曲下方的雪山、冷杉林与湖面波纹。真实小程序中把页面背景换成同样一张全屏 <image>，并给页面设置 "disableScroll": true。',
        frame: 'plain',
        render: function () {
          return '<div class="glass-live-slot" data-glass-stage="full"></div>';
        },
        wxml: function () {
          return '<!-- glass 页：全屏场景图（蓝调雪山湖泊）+ 组件 src 与背景图一致 -->\n<image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />\n\n<c-liquid-glass\n  src="/assets/bg-scene.jpg"\n  height="210px"\n  radius="{{26}}"\n  blur="{{5}}"\n  refraction="{{34}}"\n  tint-alpha="{{0.03}}"\n  lens="{{true}}"\n  lens-size="{{86}}"\n  lens-zoom="{{1.14}}"\n  bind:ready="onGlassReady"\n  bind:error="onGlassError"\n>\n  <view class="glass-card__inner">\n    <view class="glass-card__title">Liquid Glass</view>\n    <view class="glass-card__desc">玻璃面板真实折射背景；拖动凸透镜可放大并弯曲下方雪山、冷杉林与湖面波纹。</view>\n  </view>\n</c-liquid-glass>';
        },
        js: function () {
          return "Page({\n  onGlassReady() {\n    // WebGL 引擎就绪\n  },\n  onGlassError(e) {\n    // 初始化失败：组件已自动降级为 CSS 磨砂形态\n    console.warn(e.detail.message);\n  },\n});";
        },
        wxmlFile: 'pages/glass/index.wxml',
      },
      {
        title: 'CSS 降级形态',
        desc: '未传 src、WebGL 不可用或引擎初始化失败时，组件自动降级为 CSS 磨砂玻璃（backdrop-filter）。',
        controls: [
          { key: 'radius', label: '圆角', options: [['22', '22px'], ['26', '26px'], ['32', '32px']], default: '26' },
        ],
        render: function (s) {
          return '<div class="glass-fallback-wrap" style="width:100%;max-width:340px">' +
            H.liquidGlass({ radius: Number(s.radius), height: '190px', inner:
              '<div class="glass-card__title">Liquid Glass</div>' +
              '<div class="glass-card__desc">降级形态：backdrop-filter 模糊 + 半透明渐变 + 高光描边，无 WebGL 也能保持玻璃质感。</div>' }) +
            '</div>';
        },
        wxml: function (s) {
          return '<c-liquid-glass src="/assets/bg-scene.jpg" height="210px" radius="' + s.radius + '" blur="{{5}}" refraction="{{34}}" tint-alpha="{{0.03}}" lens="{{true}}" lens-size="{{86}}" lens-zoom="{{1.14}}">\n  <view class="glass-card__inner">…</view>\n</c-liquid-glass>\n<!-- WebGL 不可用时自动渲染为 CSS 磨砂降级形态 -->';
        },
      },
    ],
    api: {
      props: [
        ['src', 'string', '—', '背景图地址（必须，与页面全屏背景图一致）'],
        ['radius', 'number', '24', '玻璃圆角（px）'],
        ['blur', 'number', '4', '背景模糊采样半径（px）'],
        ['refraction', 'number', '24', '边缘折射强度（px），越大边缘弯折越明显'],
        ['tintAlpha', 'number', '0.05', '淡染色强度 0–1'],
        ['lens', 'boolean', 'false', '开启可拖动的液态玻璃透镜'],
        ['lensSize', 'number', '96', '透镜直径（px）'],
        ['lensZoom', 'number', '1.14', '透镜放大倍率'],
        ['height', 'string', '—', '容器高度，如 "220px"；不传则撑满父容器'],
      ],
      events: [
        ['ready', '—', 'WebGL 引擎就绪'],
        ['error', '{ message }', 'WebGL 初始化失败（已自动降级）'],
      ],
      slots: [['default', '玻璃面板上的内容']],
    },
  });

  var article = ''
    + '<div class="doc-article">'
    + '<div class="crumb"><a href="#/">首页</a><span class="sep">/</span><span>液态玻璃</span><span class="sep">/</span><span>引擎指南</span></div>'
    + '<h1>液态玻璃引擎指南</h1>'
    + '<p>Cell UI 的液态玻璃不是 CSS 近似，而是运行在 WebGL 里的真实着色器：采样页面背景图，做 <b>圆角 SDF、边缘折射、RGB 色散、12 点高斯模糊、淡染色、发丝高光边与投影</b>。三个引擎位于 <code>miniprogram_dist/glass/</code>，CommonJS 写法、零第三方依赖，组件内部会按需加载。</p>'
    + '<div class="glass-live-slot" data-glass-stage="full"></div>'
    + '<h2>三个引擎</h2>'
    + '<table><thead><tr><th>文件</th><th>导出</th><th>用于</th><th>能力</th></tr></thead><tbody>'
    + '<tr><td><code>glass/dock-engine.js</code></td><td><code>DockRenderer</code></td><td><code>c-tab-bar</code></td><td>干净玻璃底座（饱和提亮 + 游走发丝高光边）+ 选中胶囊 + 按下升起的液滴透镜（折射加深 1.35×、速度拉伸、径向光池与投影抬高）</td></tr>'
    + '<tr><td><code>glass/surface-engine.js</code></td><td><code>SurfaceRenderer</code></td><td><code>c-liquid-glass</code></td><td>任意圆角玻璃面板（边缘折射 / 色散 / 模糊 / 高光）+ 可拖动凸透镜</td></tr>'
    + '<tr><td><code>glass/slider-engine.js</code></td><td><code>SliderRenderer</code></td><td><code>c-slider</code></td><td>中性轨道 + 实心强调色填充 + 静止纯白圆钮，按住 / 拖动弹起为液滴透镜（按压折射加深、速度拉伸、发丝高光边与径向光池）</td></tr>'
    + '<tr><td><code>glass/core.js</code> / <code>glass/icons.js</code></td><td>工具函数 / 图标集</td><td>以上三者共用</td><td>着色器编译、纹理加载、弹簧物理、Canvas 2D 图标纹理</td></tr>'
    + '</tbody></table>'
    + '<h2>使用要求</h2>'
    + '<ol>'
    + '<li><b>全屏背景图</b>：页面放一张铺满全屏的背景图（<code>position: fixed; left: 0; top: 0; width: 100vw; height: 100vh</code>），使用 <code>mode="scaleToFill"</code>。</li>'
    + '<li><b>src 与背景图一致</b>：组件的 <code>src</code> 必须与背景图是同一张图。引擎按屏幕坐标把玻璃区域映射回背景纹理，才能得到与背景严丝合缝的折射。</li>'
    + '<li><b>禁止页面滚动</b>：在页面 JSON 中设置 <code>"disableScroll": true</code>，避免在 Dock / 滑块 / 透镜上拖动时页面跟着滚动。</li>'
    + '<li><b>自动降级</b>：未传 <code>src</code>、基础库不支持 WebGL 或引擎初始化失败时，组件会自动渲染 CSS 磨砂形态，并触发 <code>error</code> 事件；<code>ready</code> 表示 WebGL 已就绪。</li>'
    + '<li><b>尺寸用 px 或 rpx 皆可</b>：组件内部通过 SelectorQuery 读取真实布局尺寸并乘以像素比渲染，页面无需关心 DPR。</li>'
    + '</ol>'
    + '<h2>示例：液态玻璃展示页</h2>'
    + '<h3>pages/glass/index.json</h3>'
    + '<pre><code>{ "navigationStyle": "custom", "disableScroll": true }</code></pre>'
    + '<h3>pages/glass/index.wxml</h3>'
    + '<pre><code>&lt;view class="glass-page"&gt;\n  &lt;image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" /&gt;\n\n  &lt;c-liquid-glass src="/assets/bg-scene.jpg" height="210px" radius="{{26}}" blur="{{5}}" refraction="{{34}}" tint-alpha="{{0.03}}" lens="{{true}}" lens-size="{{86}}" lens-zoom="{{1.14}}"&gt;\n    &lt;view class="glass-card__inner"&gt;…&lt;/view&gt;\n  &lt;/c-liquid-glass&gt;\n\n  &lt;c-slider\n    src="/assets/bg-scene.jpg"\n    value="{{brightness}}"\n    min="0" max="100" step="5"\n    bind:input="onInput"\n    bind:change="onChange"\n  /&gt;\n\n  &lt;c-tab-bar\n    src="/assets/bg-scene.jpg"\n    items="{{items}}"\n    value="{{active}}"\n    bind:change="onTabChange"\n  /&gt;\n&lt;/view&gt;</code></pre>'
    + '<h3>pages/glass/index.wxss</h3>'
    + '<pre><code>.glass-bg {\n  position: fixed;\n  left: 0;\n  top: 0;\n  width: 100vw;\n  height: 100vh;\n  z-index: 0;\n}</code></pre>'
    + '<h2>性能与兼容</h2>'
    + '<ul>'
    + '<li>背景纹理在加载后生成 mipmap，模糊采样更平滑；建议背景图宽度 750–1125px、压缩到 150KB 左右。</li>'
    + '<li>Dock 以 1.5× 像素比渲染，其余引擎默认按系统像素比（上限 2×），在清晰度与性能间取平衡。</li>'
    + '<li>引擎在组件 <code>detached</code> 时自动销毁并释放 WebGL 上下文；页面隐藏时不额外占用 CPU。</li>'
    + '<li>DevTools 模拟器、iOS / Android 微信 WebView 均支持 WebGL 1.0；极老旧机型会自动走 CSS 降级。</li>'
    + '</ul>'
    + '<div class="note-box"><b>提示：</b>本页顶部的手机演示即为真实引擎在浏览器中实时渲染，可以直接拖动透镜、滑块与 Dock 体验。完整文档见 <a href="https://github.com/NJHTR/Cell/blob/dev/docs/glass.md" target="_blank" rel="noopener">docs/glass.md</a>。</div>'
    + '</div>';

  define({
    id: 'glass-guide', name: 'Glass Engine', cn: '引擎指南', cat: 'glass', article: article,
  });
})();
