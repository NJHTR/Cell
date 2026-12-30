/* Cell UI 展示站 · 基础组件：Icon / Button / Divider / Cell */
(function () {
  var H = window.H;
  var define = window.defineComponent;
  var ICONS = ['home', 'chat', 'doc', 'book', 'user', 'bell', 'star', 'heart', 'grid', 'search',
    'settings', 'check', 'plus', 'minus', 'mail', 'cal', 'clock', 'shield', 'alert', 'cam',
    'location', 'phone', 'image', 'download', 'upload', 'share', 'edit', 'trash', 'lock', 'more',
    'filter', 'refresh', 'eye', 'eye-off', 'info', 'check-circle', 'close', 'menu', 'back', 'chev',
    'caret', 'arrow-right', 'arrow-up', 'arrow-down', 'sparkle'];

  define({
    id: 'icon', name: 'Icon', cn: '图标', cat: 'basic', doc: 'docs/components/basic.md',
    summary: '45 个内置单线图标，以 CSS mask 渲染（自动跟随 currentColor），也支持传入图片地址。',
    demos: [
      {
        title: '图标属性',
        desc: '通过 name 选择内置图标，size 支持数字或带单位字符串，color 覆盖颜色，spin 旋转。',
        center: true,
        controls: [
          { key: 'name', label: '图标', options: [['home', 'home'], ['search', 'search'], ['bell', 'bell'], ['star', 'star'], ['heart', 'heart'], ['settings', 'settings'], ['shield', 'shield'], ['sparkle', 'sparkle']], default: 'sparkle' },
          { key: 'size', label: '尺寸', options: [['16', '16'], ['20', '20'], ['28', '28'], ['36', '36']], default: '28' },
          { key: 'color', label: '颜色', options: [['', '继承'], ['#1F7AEC', '品牌蓝'], ['#34C759', '绿'], ['#FF9F0A', '橙'], ['#FF4D4F', '红']], default: '#1F7AEC' },
          { key: 'spin', label: '旋转', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return H.iconEl({ name: s.name, size: Number(s.size), color: s.color, spin: s.spin === '1' });
        },
        wxml: function (s) {
          return '<c-icon name="' + s.name + '" size="' + s.size + '"' + (s.color ? ' color="' + s.color + '"' : '') + (s.spin === '1' ? ' spin' : '') + ' />';
        },
      },
      {
        title: '全部内置图标',
        desc: '45 个单线图标，覆盖常见业务场景；也可以传 src 使用图片图标。',
        render: function () {
          return '<div class="demo-box" style="width:100%">' +
            '<div class="icon-grid">' + ICONS.map(function (n) {
              return '<div class="icon-cell">' + H.iconEl({ name: n, size: 22 }) + '</div>';
            }).join('') + '</div>' +
            '<div class="demo-row demo-mt-12">' +
            H.iconEl({ name: 'heart', size: 20, color: '#FF6B5E' }) +
            H.iconEl({ name: 'star', size: 26, color: '#D98600' }) +
            H.iconEl({ name: 'sparkle', size: 30, color: '#1F7AEC' }) +
            H.iconEl({ name: 'search', size: 22, color: '#1E9E72' }) +
            H.iconEl({ name: 'refresh', size: 24, spin: true }) +
            '</div></div>';
        },
        wxml: function () {
          return '<c-icon name="home" />\n<c-icon name="star" size="26" color="#D98600" />\n<c-icon name="refresh" size="24" spin />';
        },
      },
    ],
    api: {
      props: [
        ['name', 'string', '—', '内置图标名，完整列表见首页图标一览'],
        ['src', 'string', '—', '图片图标地址；传入后优先于 name'],
        ['size', 'number | string', '20', '尺寸（px），也可传 "24px" / "32rpx"'],
        ['color', 'string', '—', '颜色；不传继承父级文字颜色'],
        ['spin', 'boolean', 'false', '旋转动画（加载中）'],
      ],
      events: [],
      slots: [],
    },
  });

  define({
    id: 'button', name: 'Button', cn: '按钮', cat: 'basic', doc: 'docs/components/basic.md',
    summary: '四种类型（玻璃次要 / 品牌实心 / 着色玻璃 / 危险实心）、三种尺寸，支持朴素、圆形图标、加载、禁用与占满整行。',
    demos: [
      {
        title: '类型 · 尺寸 · 形态',
        desc: '组合下方选项，预览与源码会同步更新。',
        center: true,
        controls: [
          { key: 'type', label: '类型', options: [['primary', '主要'], ['default', '次要'], ['ghost', '文字'], ['danger', '危险']], default: 'primary' },
          { key: 'size', label: '尺寸', options: [['large', '大'], ['default', '默认'], ['small', '小']], default: 'default' },
          { key: 'plain', label: '朴素', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'loading', label: '状态', options: [['', '默认'], ['loading', '加载中'], ['disabled', '禁用']], default: '' },
          { key: 'block', label: '占满', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return H.btn(s.loading === 'loading' ? '提交中…' : '按钮', {
            type: s.type, size: s.size, plain: s.plain === '1',
            loading: s.loading === 'loading', disabled: s.loading === 'disabled', block: s.block === '1',
            attrs: 'style="' + (s.block === '1' ? 'width:100%' : 'min-width:118px;') + '"',
          });
        },
        wxml: function (s) {
          var a = ['type="' + s.type + '"', 'size="' + s.size + '"'];
          if (s.plain === '1') a.push('plain');
          if (s.loading === 'loading') a.push('loading');
          if (s.loading === 'disabled') a.push('disabled');
          if (s.block === '1') a.push('block');
          return '<c-button ' + a.join(' ') + ' bind:click="onTap">' + (s.loading === 'loading' ? '提交中…' : '按钮') + '</c-button>';
        },
        js: function () {
          return 'Page({\n  onTap() {\n    wx.showToast({ title: \'点击了按钮\', icon: \'none\' });\n  },\n});';
        },
      },
      {
        title: '全部基础形态',
        desc: '四种类型、三种尺寸、带图标、圆形图标按钮、朴素、禁用、加载与占满整行。',
        render: function () {
          return '<div class="demo-box demo-col" style="width:100%">' +
            '<div class="demo-row">' + H.btn('主要按钮', { type: 'primary' }) + H.btn('次要按钮') + H.btn('文字按钮', { type: 'ghost' }) + H.btn('危险按钮', { type: 'danger' }) + '</div>' +
            '<div class="demo-row">' + H.btn('大按钮', { type: 'primary', size: 'large' }) + H.btn('默认', { type: 'primary' }) + H.btn('小按钮', { type: 'primary', size: 'small' }) + '</div>' +
            '<div class="demo-row">' + H.btn('带图标', { type: 'primary', icon: 'check' }) + H.btn('朴素主要', { type: 'primary', plain: true }) + H.btn('朴素次要', { plain: true }) + H.btn('朴素危险', { type: 'danger', plain: true }) + '</div>' +
            '<div class="demo-row">' +
            H.btn('', { type: 'primary', circle: true, icon: 'plus', attrs: 'aria-label="新增"' }) +
            H.btn('', { circle: true, icon: 'search', attrs: 'aria-label="搜索"' }) +
            H.btn('', { circle: true, icon: 'bell', attrs: 'aria-label="通知"' }) +
            H.btn('', { type: 'danger', circle: true, icon: 'trash', attrs: 'aria-label="删除"' }) +
            H.btn('', { type: 'ghost', circle: true, icon: 'share', attrs: 'aria-label="分享"' }) +
            '</div>' +
            '<div class="demo-row">' + H.btn('禁用', { disabled: true }) + H.btn('加载中', { type: 'primary', loading: true }) + H.btn('小号圆形', { type: 'ghost', size: 'small', circle: true, icon: 'star' }) + '</div>' +
            H.btn('占满整行', { type: 'primary', block: true, icon: 'plus' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-button type="primary">主要按钮</c-button>\n' +
            '<c-button>次要按钮</c-button>\n' +
            '<c-button type="ghost">文字按钮</c-button>\n' +
            '<c-button type="danger">危险按钮</c-button>\n' +
            '<c-button type="primary" size="large">大按钮</c-button>\n' +
            '<c-button type="primary" size="small">小按钮</c-button>\n' +
            '<c-button type="primary" icon="check">带图标</c-button>\n' +
            '<c-button type="primary" plain>朴素主要</c-button>\n' +
            '<c-button type="primary" circle icon="plus" aria-label="新增" />\n' +
            '<c-button type="primary" loading>加载中</c-button>\n' +
            '<c-button type="primary" block icon="plus">占满整行</c-button>';
        },
      },
    ],
    api: {
      props: [
        ['type', "'default' | 'primary' | 'ghost' | 'danger'", 'default', '玻璃次要 / 品牌实心 / 着色玻璃 / 危险实心'],
        ['size', "'large' | 'default' | 'small'", 'default', '高度 52 / 44 / 36px'],
        ['plain', 'boolean', 'false', '朴素按钮：透明底 + 1px 边框'],
        ['block', 'boolean', 'false', '占满整行'],
        ['circle', 'boolean', 'false', '圆形图标按钮（不显示文字）'],
        ['icon', 'string', '—', '左侧内置图标名'],
        ['loading', 'boolean', 'false', '加载中（显示转圈并阻止点击）'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['round', 'boolean', 'false', '胶囊圆角（默认已是胶囊，保留兼容）'],
        ['ariaLabel', 'string', '—', '无障碍读屏文案'],
      ],
      events: [['click', '—', '点击按钮（禁用 / 加载中不触发）']],
      slots: [['default', '按钮文字']],
    },
  });

  define({
    id: 'divider', name: 'Divider', cn: '分割线', cat: 'basic', doc: 'docs/components/basic.md',
    summary: '内容分割线，支持中间文字、文字位置、虚线与左右内缩。',
    demos: [
      {
        title: '分割线形态',
        controls: [
          { key: 'text', label: '文字', options: [['文字分割线', '有文字'], ['', '无文字']], default: '文字分割线' },
          { key: 'position', label: '位置', options: [['left', '左'], ['center', '中'], ['right', '右']], default: 'center' },
          { key: 'dashed', label: '虚线', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'inset', label: '内缩', options: [['0', '0'], ['16', '16'], ['24', '24']], default: '0' },
        ],
        render: function (s) {
          return '<div class="demo-box" style="width:100%">' + H.divider({ text: s.text, position: s.position, dashed: s.dashed === '1', inset: Number(s.inset) }) + '</div>';
        },
        wxml: function (s) {
          var a = [];
          if (s.text) a.push('text="' + s.text + '"');
          if (s.position !== 'center') a.push('content-position="' + s.position + '"');
          if (s.dashed === '1') a.push('dashed');
          if (s.inset !== '0') a.push('inset="' + s.inset + '"');
          return '<c-divider ' + a.join(' ') + ' />';
        },
      },
    ],
    api: {
      props: [
        ['text', 'string', '—', '中间文字'],
        ['contentPosition', "'left' | 'center' | 'right'", 'center', '文字位置'],
        ['dashed', 'boolean', 'false', '虚线'],
        ['inset', 'number', '0', '左右内缩（px）'],
      ],
      events: [],
      slots: [],
    },
  });

  define({
    id: 'cell', name: 'Cell', cn: '单元格', cat: 'basic', doc: 'docs/components/basic.md',
    summary: '列表单元格与分组容器（c-cell / c-cell-group）：图标、描述、右侧值、状态三角、箭头与插槽。',
    demos: [
      {
        title: '单元格形态',
        desc: '覆盖图标、描述、右侧值、状态三角、语义色、可点击、禁用与多行顶部对齐。',
        controls: [
          { key: 'status', label: '状态三角', options: [['none', '无'], ['default', 'default 蓝'], ['down', 'down 灰'], ['coral', 'coral 珊瑚'], ['green', 'green 绿']], default: 'none' },
          { key: 'tone', label: '右值语义', options: [['none', '默认'], ['blue', '蓝'], ['amber', '琥珀'], ['green', '绿'], ['gray', '灰']], default: 'none' },
        ],
        render: function (s) {
          return '<div style="width:100%">' + H.cellGroup('基础单元格',
            H.cell({ title: '带图标 · 可点击', icon: 'settings', arrow: true, clickable: true }) +
            H.cell({ title: '标题与描述', label: '支持两行文字与右侧值', value: '详情', arrow: true }) +
            H.cell({ title: '状态与语义色', label: 'status=' + s.status + ' / tone=' + s.tone, status: s.status, value: '示例值', tone: s.tone }) +
            H.cell({ title: '禁用', label: 'disabled', icon: 'lock', disabled: true, arrow: true }) +
            H.cell({ title: '多行描述顶部对齐', label: 'center=false 时图标与标题顶部对齐，适合较长描述文字换行展示。', center: false, value: '说明', border: false })
          ) + '</div>';
        },
        wxml: function (s) {
          return '<c-cell-group title="基础单元格">\n' +
            '  <c-cell title="带图标 · 可点击" icon="settings" arrow clickable bind:click="onTap" />\n' +
            '  <c-cell title="标题与描述" label="支持两行文字与右侧值" value="详情" arrow />\n' +
            '  <c-cell title="状态与语义色" status="' + s.status + '" tone="' + s.tone + '" value="示例值" />\n' +
            '  <c-cell title="禁用" label="disabled" icon="lock" disabled arrow />\n' +
            '  <c-cell title="多行描述顶部对齐" label="center=false 时图标与标题顶部对齐。" center="{{false}}" value="说明" border="{{false}}" />\n' +
            '</c-cell-group>';
        },
      },
      {
        title: '状态三角与语义色一览',
        desc: 'c-cell 内置 4 种状态三角与 5 种右值语义色。',
        render: function () {
          return '<div style="width:100%">' + H.cellGroup('状态三角',
            H.cell({ title: '紧急 · 珊瑚三角', label: 'status="coral" tone="amber"', status: 'coral', value: '25 分钟后', tone: 'amber' }) +
            H.cell({ title: '完成 · 绿色三角', label: 'status="green" tone="green"', status: 'green', value: '已完成', tone: 'green' }) +
            H.cell({ title: '等待 · 朝下灰三角', label: 'status="down" tone="gray"', status: 'down', value: '待处理', tone: 'gray' }) +
            H.cell({ title: '默认 · 蓝色三角', label: 'status="default" tone="blue"', status: 'default', value: '进行中', tone: 'blue' }) +
            H.cell({ title: '带图标与值', icon: 'bell', value: '3 条新消息', tone: 'blue', arrow: true, border: false })
          ) + '</div>';
        },
        wxml: function () {
          return '<c-cell title="紧急 · 珊瑚三角" status="coral" tone="amber" value="25 分钟后" />\n' +
            '<c-cell title="完成 · 绿色三角" status="green" tone="green" value="已完成" />\n' +
            '<c-cell title="等待 · 朝下灰三角" status="down" tone="gray" value="待处理" />\n' +
            '<c-cell title="默认 · 蓝色三角" status="default" tone="blue" value="进行中" />';
        },
      },
    ],
    api: {
      props: [
        ['title', 'string', '—', '主标题'],
        ['label', 'string', '—', '描述文字'],
        ['value', 'string', '—', '右侧文字'],
        ['icon', 'string', '—', '左侧内置图标名'],
        ['status', "'none' | 'default' | 'down' | 'coral' | 'green'", 'none', '左侧状态三角'],
        ['tone', "'none' | 'amber' | 'blue' | 'green' | 'gray'", 'none', '右侧文字语义色'],
        ['arrow', 'boolean', 'false', '显示右侧箭头'],
        ['border', 'boolean', 'true', '底部分隔线（最后一项传 false）'],
        ['clickable', 'boolean', 'false', '可点击：按压反馈 + 抛出 click'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['center', 'boolean', 'true', '垂直居中；false 为顶部对齐（多行描述）'],
      ],
      events: [['click', '—', '点击可点击单元格']],
      slots: [
        ['icon', '自定义左侧图标'],
        ['title', '自定义标题'],
        ['right', '自定义右侧内容'],
      ],
      extra: [
        {
          title: 'c-cell-group 单元格组',
          columns: ['属性', '类型', '默认值', '说明'],
          rows: [
            ['title', 'string', '—', '分组标题'],
            ['radius', 'number', '0', '圆角（px），0 使用预设 20px'],
            ['default 插槽', '—', '—', '放置 c-cell 列表'],
            ['title 插槽', '—', '—', '自定义分组标题'],
          ],
        },
      ],
    },
  });
})();
