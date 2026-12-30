/* Cell UI 展示站 · 数据展示：Card / Table / Tag / Badge / Avatar / Progress */
(function () {
  var H = window.H;
  var define = window.defineComponent;

  function statInner() {
    return '<div class="stat-row">' +
      '<div class="stat-icon">' + H.ic('doc') + '</div>' +
      '<div class="stat-main"><div class="stat-name">云存储空间</div><div class="stat-sub">已用 78.4 GB · 共 100 GB</div></div>' +
      '<div class="stat-val">78<span class="stat-unit">%</span></div>' +
      '</div>' +
      '<div class="demo-mt-12">' + H.progress({ percentage: 78, showText: false }) + '</div>' +
      '<div class="stat-metrics">' +
      '<div class="stat-metric"><span class="stat-metric__num">2,340</span><span class="stat-metric__label">图片</span></div>' +
      '<div class="stat-metric"><span class="stat-metric__num stat-metric__num--amber">86</span><span class="stat-metric__label">视频</span></div>' +
      '<div class="stat-metric"><span class="stat-metric__num stat-metric__num--green">512</span><span class="stat-metric__label">文档</span></div>' +
      '</div>';
  }
  function toolbarInner() {
    return '<div class="toolbar">' + ['search', 'bell', 'share', 'star', 'more'].map(function (n) {
      return '<div class="tool-btn">' + H.ic(n) + '</div>';
    }).join('') + '</div>';
  }
  function photoInner() {
    return '<div class="photo-desc">清透玻璃（clear）几乎不改动背景画面，适合压在照片上的少量白色文字。</div>' +
      '<div class="photo-tags">' + H.tag('WebGL 真折射', { type: 'primary', effect: 'dark', size: 'small' }) + H.tag('iOS 26 风格', { type: 'info', effect: 'dark', size: 'small' }) + '</div>';
  }
  function cardByGlass(glass, title, extra) {
    var inner, card;
    if (glass === 'clear') {
      card = H.cardEl({ glass: 'clear', radius: 24, title: 'Liquid Glass', extra: '现在播放' }, photoInner());
      return '<div class="photo-wrap">' + card + '</div>';
    }
    if (glass === 'control') inner = toolbarInner();
    else if (glass === 'none') inner = '<div class="card-text">白底 + 1px 细线，无模糊无投影，适合信息密度高的列表场景。</div>';
    else inner = statInner();
    return H.cardEl({ glass: glass, title: title, extra: extra, shadow: glass === 'none' ? 'never' : undefined }, inner);
  }

  define({
    id: 'card', name: 'Card', cn: '卡片', cat: 'data', doc: 'docs/components/data.md',
    summary: '四种材质卡片：regular 磨砂玻璃、clear 清透玻璃（压在图片上）、control 较厚玻璃（小面板 / 工具条）、none 扁平卡片。',
    demos: [
      {
        title: '材质与标题',
        desc: '切换 glass 查看四种玻璃材质；标题与右上角附加文字可单独开关。',
        controls: [
          { key: 'glass', label: '材质', options: [['regular', 'regular'], ['clear', 'clear'], ['control', 'control'], ['none', 'none']], default: 'regular' },
          { key: 'title', label: '标题', options: [['1', '有'], ['', '无']], default: '1' },
          { key: 'extra', label: '附加文字', options: [['1', '有'], ['', '无']], default: '1' },
        ],
        render: function (s) {
          var titles = { regular: '存储概览', control: '工具条', none: '扁平卡片', clear: 'Liquid Glass' };
          var extras = { regular: '管理', control: 'control', none: 'glass=none', clear: '现在播放' };
          return '<div style="width:100%;max-width:330px">' +
            cardByGlass(s.glass, s.title === '1' ? titles[s.glass] : '', s.extra === '1' ? extras[s.glass] : '') + '</div>';
        },
        wxml: function (s) {
          var titles = { regular: '存储概览', control: '工具条', none: '扁平卡片', clear: 'Liquid Glass' };
          var extras = { regular: '管理', control: 'control', none: 'glass=none', clear: '现在播放' };
          var a = [];
          if (s.glass !== 'regular') a.push('glass="' + s.glass + '"');
          if (s.title === '1') a.push('title="' + titles[s.glass] + '"');
          if (s.extra === '1') a.push('extra="' + extras[s.glass] + '"');
          if (s.glass === 'none') a.push('shadow="never"');
          return '<c-card ' + a.join(' ') + ' bind:extraclick="onExtra">\n  <!-- 默认插槽：任意内容 -->\n  <view>卡片内容</view>\n</c-card>';
        },
        js: function () {
          return "Page({\n  onExtra() {\n    wx.showToast({ title: '点击了右上角 extra', icon: 'none' });\n  },\n});";
        },
      },
      {
        title: '四种材质一览',
        render: function () {
          return '<div class="demo-col" style="width:100%;max-width:330px">' +
            cardByGlass('regular', '存储概览', '管理') +
            cardByGlass('clear', 'Liquid Glass', '现在播放') +
            cardByGlass('control', '工具条', 'control') +
            cardByGlass('none', '扁平卡片', 'glass=none') +
            '</div>';
        },
        wxml: function () {
          return '<c-card title="存储概览" extra="管理"><!-- 内容 --></c-card>\n' +
            '<c-card glass="clear" radius="{{24}}" title="Liquid Glass" extra="现在播放"><!-- 压在图片上 --></c-card>\n' +
            '<c-card glass="control" title="工具条" extra="control"><!-- 小面板 / 工具条 --></c-card>\n' +
            '<c-card glass="none" title="扁平卡片" shadow="never"><!-- 白底信息卡片 --></c-card>';
        },
      },
    ],
    api: {
      props: [
        ['title', 'string', '—', '标题'],
        ['extra', 'string', '—', '右上角文字（可点击，触发 extraclick）'],
        ['glass', "'regular' | 'clear' | 'control' | 'none'", 'regular', '材质'],
        ['shadow', "'always' | 'hover' | 'never'", 'always', '仅 glass="none" 生效：阴影'],
        ['border', 'boolean', 'true', '仅 glass="none" 生效：边框'],
        ['radius', 'number', '0', '圆角（px），0 使用预设 24px'],
        ['padding', 'string', '—', '内容区内边距，如 "16px" / "12px 16px"'],
      ],
      events: [['extraclick', '—', '点击右上角附加文字']],
      slots: [
        ['default', '卡片内容'],
        ['header', '自定义标题栏内容'],
        ['extra', '自定义右上角内容'],
      ],
    },
  });

  var BASIC_COLS = [
    { key: 'name', title: '名称', flex: 2, ellipsis: true },
    { key: 'status', title: '状态', flex: 1, align: 'center' },
    { key: 'updated', title: '更新时间', flex: 1.2, align: 'right' },
  ];
  var BASIC_DATA = [
    { id: 1, name: '设计规范 v2.1', status: '已发布', updated: '12-28' },
    { id: 2, name: '组件文档', status: '审核中', updated: '12-29' },
    { id: 3, name: '图标库更新', status: '草稿', updated: '12-30' },
    { id: 4, name: '深色主题适配', status: '已发布', updated: '12-30' },
  ];

  define({
    id: 'table', name: 'Table', cn: '表格', cat: 'data', doc: 'docs/components/data.md',
    summary: '数据驱动表格：columns（flex 权重 / 对齐 / 省略）+ data 行对象数组，玻璃卡片容器，支持斑马纹、小尺寸、可点击行与空状态。',
    demos: [
      {
        title: '表格',
        desc: '切换选项查看斑马纹、尺寸、外边框、可点击行与空状态。',
        controls: [
          { key: 'striped', label: '斑马纹', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'size', label: '尺寸', options: [['default', '默认'], ['small', '小']], default: 'default' },
          { key: 'border', label: '外边框', options: [['1', '有'], ['', '无']], default: '1' },
          { key: 'clickable', label: '可点击行', options: [['', '否'], ['1', '是']], default: '1' },
          { key: 'empty', label: '空状态', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return '<div style="width:100%;max-width:360px">' + H.tableEl({
            columns: BASIC_COLS, data: s.empty === '1' ? [] : BASIC_DATA,
            striped: s.striped === '1', size: s.size, border: s.border === '1',
            emptyText: '暂无记录',
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['columns="{{columns}}"', 'data="{{list}}"'];
          if (s.striped === '1') a.push('striped');
          if (s.size === 'small') a.push('size="small"');
          if (s.border !== '1') a.push('border="{{false}}"');
          if (s.clickable === '1') a.push('clickable', 'bind:rowclick="onRowClick"');
          if (s.empty === '1') a.push('empty-text="暂无记录"');
          return '<c-table ' + a.join(' ') + ' />';
        },
        js: function () {
          return "Page({\n  data: {\n    columns: [\n      { key: 'name', title: '名称', flex: 2, ellipsis: true },\n      { key: 'status', title: '状态', flex: 1, align: 'center' },\n      { key: 'updated', title: '更新时间', flex: 1.2, align: 'right' },\n    ],\n    list: [\n      { id: 1, name: '设计规范 v2.1', status: '已发布', updated: '12-28' },\n      { id: 2, name: '组件文档', status: '审核中', updated: '12-29' },\n      { id: 3, name: '图标库更新', status: '草稿', updated: '12-30' },\n    ],\n  },\n  onRowClick(e) {\n    // e.detail = { row, index }\n    wx.showToast({ title: '第 ' + (e.detail.index + 1) + ' 行', icon: 'none' });\n  },\n});";
        },
      },
      {
        title: '对齐与省略',
        desc: '列支持 align（left / center / right）、flex 权重、width 固定宽度与 ellipsis 单行省略。',
        render: function () {
          return '<div style="width:100%;max-width:360px">' + H.tableEl({
            columns: [
              { key: 'order', title: '订单号', flex: 1.4 },
              { key: 'amount', title: '金额', flex: 1, align: 'right' },
              { key: 'state', title: '状态', flex: 1, align: 'center' },
            ],
            data: [
              { id: 1, order: '#1024', amount: '¥ 128.00', state: '已完成' },
              { id: 2, order: '#1025', amount: '¥ 56.00', state: '处理中' },
              { id: 3, order: '#1026', amount: '¥ 392.00', state: '已完成' },
            ],
            striped: true, size: 'small',
          }) + '</div>';
        },
        wxml: function () {
          return '<c-table striped size="small" columns="{{columns}}" data="{{list}}" />';
        },
      },
    ],
    api: {
      props: [
        ['columns', 'array', '[]', '列定义：[{ key, title, flex?, width?, align?: left|center|right, ellipsis? }]'],
        ['data', 'array', '[]', '行数据对象数组'],
        ['striped', 'boolean', 'false', '斑马纹'],
        ['border', 'boolean', 'true', '外边框'],
        ['clickable', 'boolean', 'false', '行可点击（hover 反馈 + rowclick）'],
        ['emptyText', 'string', '暂无数据', '空状态文字'],
        ['size', "'default' | 'small'", 'default', '尺寸'],
      ],
      events: [['rowclick', '{ row, index }', '点击行（需 clickable）']],
      slots: [],
    },
  });

  define({
    id: 'tag', name: 'Tag', cn: '标签', cat: 'data', doc: 'docs/components/data.md',
    summary: '标签：5 种语义（primary / success / warning / danger / info）× 3 种效果（light / dark / plain），支持小尺寸、胶囊圆角与可关闭。',
    demos: [
      {
        title: '标签形态',
        center: true,
        controls: [
          { key: 'type', label: '类型', options: [['primary', '主要'], ['success', '成功'], ['warning', '警告'], ['danger', '危险'], ['info', '信息']], default: 'primary' },
          { key: 'effect', label: '效果', options: [['light', 'light'], ['dark', 'dark'], ['plain', 'plain']], default: 'light' },
          { key: 'size', label: '尺寸', options: [['default', '默认'], ['small', '小']], default: 'default' },
          { key: 'round', label: '胶囊', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'closable', label: '可关闭', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          var names = { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' };
          return H.tag(names[s.type], { type: s.type, effect: s.effect, size: s.size, round: s.round === '1', closable: s.closable === '1' });
        },
        wxml: function (s) {
          var names = { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' };
          var a = [];
          if (s.type !== 'primary') a.push('type="' + s.type + '"');
          if (s.effect !== 'light') a.push('effect="' + s.effect + '"');
          if (s.size === 'small') a.push('size="small"');
          if (s.round === '1') a.push('round');
          if (s.closable === '1') a.push('closable', 'bind:close="onClose"');
          return '<c-tag ' + a.join(' ') + ' text="' + names[s.type] + '" />';
        },
      },
      {
        title: '全部形态',
        render: function () {
          var types = ['primary', 'success', 'warning', 'danger', 'info'];
          var names = { primary: '主要', success: '成功', warning: '警告', danger: '危险', info: '信息' };
          var row = function (effect) {
            return '<div class="demo-row">' + types.map(function (t) { return H.tag(names[t], { type: t, effect: effect }); }).join('') + '</div>';
          };
          return '<div class="demo-box demo-col" style="width:100%">' + row('light') + row('dark') + row('plain') +
            '<div class="demo-row">' + H.tag('小尺寸', { type: 'success', size: 'small' }) + H.tag('胶囊', { type: 'primary', round: true }) + H.tag('可关闭', { type: 'warning', closable: true }) + H.tag('可关闭', { type: 'danger', effect: 'dark', closable: true }) + '</div>' +
            '</div>';
        },
        wxml: function () {
          return '<c-tag type="primary" text="主要" />\n<c-tag type="success" effect="dark" text="成功" />\n<c-tag type="warning" effect="plain" text="警告" />\n<c-tag type="danger" size="small" text="小尺寸" />\n<c-tag type="primary" round text="胶囊" />\n<c-tag type="primary" closable text="可关闭" bind:close="onClose" />';
        },
      },
    ],
    api: {
      props: [
        ['type', "'primary' | 'success' | 'warning' | 'danger' | 'info'", 'primary', '语义类型'],
        ['effect', "'light' | 'dark' | 'plain'", 'light', '浅底彩字 / 实心彩底 / 描边彩字'],
        ['size', "'default' | 'small'", 'default', '尺寸'],
        ['round', 'boolean', 'false', '胶囊圆角'],
        ['closable', 'boolean', 'false', '显示关闭按钮'],
        ['text', 'string', '—', '文字（也可用默认插槽）'],
      ],
      events: [
        ['click', '—', '点击标签'],
        ['close', '—', '点击关闭按钮'],
      ],
      slots: [['default', '自定义标签内容']],
    },
  });

  define({
    id: 'badge', name: 'Badge', cn: '徽标', cat: 'data', doc: 'docs/components/data.md',
    summary: '徽标数：红点、数字（超过 max 显示 99+）、文字徽标，包裹在任意内容右上角，支持自定义底色与 showZero。',
    demos: [
      {
        title: '徽标形态',
        center: true,
        controls: [
          { key: 'mode', label: '模式', options: [['num', '数字'], ['text', '文字'], ['dot', '红点']], default: 'num' },
          { key: 'value', label: '数值', options: [['3', '3'], ['8', '8'], ['120', '120'], ['0', '0']], default: '3' },
          { key: 'max', label: '最大值', options: [['99', '99'], ['9', '9']], default: '99' },
          { key: 'color', label: '底色', options: [['', '默认红'], ['#34C759', '绿'], ['#1F7AEC', '蓝']], default: '' },
        ],
        render: function (s) {
          var o = { max: Number(s.max), color: s.color || undefined };
          if (s.mode === 'dot') o.dot = true;
          else if (s.mode === 'text') o.value = 'NEW';
          else o.value = Number(s.value);
          return H.badge(o, '<div class="badge-box">' + H.ic('bell') + '</div>');
        },
        wxml: function (s) {
          var a = [];
          if (s.mode === 'dot') a.push('dot');
          else if (s.mode === 'text') a.push('value="NEW"');
          else a.push('value="' + s.value + '"', 'max="' + s.max + '"');
          if (s.color) a.push('color="' + s.color + '"');
          return '<c-badge ' + a.join(' ') + '>\n  <view class="icon-wrap"><c-icon name="bell" size="24" /></view>\n</c-badge>';
        },
      },
      {
        title: '全部形态',
        render: function () {
          var box = function (n) { return '<div class="badge-box">' + H.ic(n) + '</div>'; };
          return '<div class="demo-box demo-row badge-row" style="width:100%">' +
            H.badge({ value: 3 }, box('bell')) +
            H.badge({ value: 120 }, box('chat')) +
            H.badge({ value: 8, max: 99 }, box('mail')) +
            H.badge({ dot: true }, box('star')) +
            H.badge({ value: 0 }, box('heart')) +
            H.badge({ value: 'VIP', color: '#34C759' }, box('shield')) +
            '</div>';
        },
        wxml: function () {
          return '<c-badge value="3"><c-icon name="bell" size="24" /></c-badge>\n' +
            '<c-badge value="120"><c-icon name="chat" size="24" /></c-badge>\n' +
            '<c-badge value="8" max="99"><c-icon name="mail" size="24" /></c-badge>\n' +
            '<c-badge dot><c-icon name="star" size="24" /></c-badge>\n' +
            '<c-badge value="0"><c-icon name="heart" size="24" /></c-badge>\n' +
            '<c-badge value="VIP" color="#34C759"><c-icon name="shield" size="24" /></c-badge>';
        },
      },
    ],
    api: {
      props: [
        ['value', 'number | string', "''", '显示值：数字或文字'],
        ['max', 'number', '99', '最大值，超过显示 max+'],
        ['dot', 'boolean', 'false', '小红点模式'],
        ['showZero', 'boolean', 'false', 'value 为 0 时是否显示'],
        ['color', 'string', '—', '自定义底色'],
      ],
      events: [],
      slots: [['default', '被包裹的内容']],
    },
  });

  define({
    id: 'avatar', name: 'Avatar', cn: '头像', cat: 'data', doc: 'docs/components/data.md',
    summary: '头像：图片 > 图标 > 文字 的优先级，圆形或圆角方形，可定制尺寸、背景与前景色。',
    demos: [
      {
        title: '头像形态',
        center: true,
        controls: [
          { key: 'kind', label: '内容', options: [['text', '文字'], ['icon', '图标']], default: 'text' },
          { key: 'size', label: '尺寸', options: [['36', '36'], ['44', '44'], ['56', '56']], default: '44' },
          { key: 'shape', label: '形状', options: [['circle', '圆形'], ['square', '方形']], default: 'circle' },
          { key: 'bg', label: '背景', options: [['', '渐变'], ['#FF9F0A', '橙'], ['#7C5CFF', '紫']], default: '' },
        ],
        render: function (s) {
          return H.avatar({
            text: s.kind === 'text' ? '林' : '', icon: s.kind === 'icon' ? 'user' : '',
            size: Number(s.size), shape: s.shape, bg: s.bg || undefined,
          });
        },
        wxml: function (s) {
          var a = [];
          if (s.kind === 'text') a.push('text="林"');
          else a.push('icon="user"');
          a.push('size="{{' + s.size + '}}"');
          if (s.shape === 'square') a.push('shape="square"');
          if (s.bg) a.push('bg="' + s.bg + '"');
          return '<c-avatar ' + a.join(' ') + ' />';
        },
      },
      {
        title: '全部形态',
        render: function () {
          return '<div class="demo-box demo-row" style="width:100%">' +
            H.avatar({ text: '林', size: 36 }) +
            H.avatar({ text: '林', size: 48 }) +
            H.avatar({ icon: 'user', size: 44 }) +
            H.avatar({ text: 'A', size: 40, shape: 'square' }) +
            H.avatar({ icon: 'star', size: 40, bg: '#FF9F0A' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-avatar text="林" size="{{36}}" />\n<c-avatar text="林" size="{{48}}" />\n<c-avatar icon="user" size="{{44}}" />\n<c-avatar text="A" size="{{40}}" shape="square" />\n<c-avatar icon="star" size="{{40}}" bg="#FF9F0A" />';
        },
      },
    ],
    api: {
      props: [
        ['src', 'string', '—', '图片地址（优先级最高）'],
        ['size', 'number', '40', '尺寸（px）'],
        ['shape', "'circle' | 'square'", 'circle', '形状'],
        ['text', 'string', '—', '文字头像（1-2 个字）'],
        ['icon', 'string', '—', '内置图标名'],
        ['bg', 'string', '—', '自定义背景色'],
        ['color', 'string', '—', '自定义前景色'],
      ],
      events: [['click', '—', '点击头像']],
      slots: [['default', '自定义头像内容']],
    },
  });

  define({
    id: 'progress', name: 'Progress', cn: '进度条', cat: 'data', doc: 'docs/components/data.md',
    summary: '半透明轨道进度条：支持百分比、线宽、四种状态（normal / success / warning / exception）、自定义颜色与隐藏文字。',
    demos: [
      {
        title: '进度条',
        controls: [
          { key: 'percentage', label: '百分比', options: [['36', '36'], ['64', '64'], ['82', '82'], ['100', '100']], default: '64' },
          { key: 'status', label: '状态', options: [['normal', 'normal'], ['success', 'success'], ['warning', 'warning'], ['exception', 'exception']], default: 'normal' },
          { key: 'stroke', label: '线宽', options: [['8', '8'], ['12', '12'], ['16', '16']], default: '8' },
          { key: 'showText', label: '文字', options: [['1', '显示'], ['', '隐藏']], default: '1' },
          { key: 'color', label: '自定义色', options: [['', '无'], ['#7C5CFF', '紫']], default: '' },
        ],
        render: function (s) {
          return '<div style="width:100%;max-width:330px">' + H.progress({
            percentage: Number(s.percentage), status: s.status, strokeWidth: Number(s.stroke),
            showText: s.showText === '1', color: s.color || undefined,
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['percentage="{{' + s.percentage + '}}"'];
          if (s.status !== 'normal') a.push('status="' + s.status + '"');
          if (s.stroke !== '8') a.push('stroke-width="{{' + s.stroke + '}}"');
          if (s.showText !== '1') a.push('show-text="{{false}}"');
          if (s.color) a.push('color="' + s.color + '"');
          return '<c-progress ' + a.join(' ') + ' />';
        },
      },
      {
        title: '状态一览',
        render: function () {
          return '<div class="demo-box demo-col" style="width:100%;max-width:330px">' +
            H.progress({ percentage: 36 }) +
            H.progress({ percentage: 64, status: 'success' }) +
            H.progress({ percentage: 82, status: 'warning' }) +
            H.progress({ percentage: 100, status: 'exception' }) +
            H.progress({ percentage: 45, color: '#7C5CFF', strokeWidth: 12 }) +
            H.progress({ percentage: 70, showText: false, status: 'success' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-progress percentage="{{36}}" />\n<c-progress percentage="{{64}}" status="success" />\n<c-progress percentage="{{82}}" status="warning" />\n<c-progress percentage="{{100}}" status="exception" />\n<c-progress percentage="{{45}}" color="#7C5CFF" stroke-width="{{12}}" />\n<c-progress percentage="{{70}}" show-text="{{false}}" status="success" />';
        },
      },
    ],
    api: {
      props: [
        ['percentage', 'number', '0', '百分比 0-100'],
        ['strokeWidth', 'number', '8', '线宽（px）'],
        ['status', "'normal' | 'success' | 'warning' | 'exception'", 'normal', '状态（颜色）'],
        ['color', 'string', '—', '自定义颜色（覆盖 status 颜色）'],
        ['showText', 'boolean', 'true', '右侧显示百分比文字'],
      ],
      events: [],
      slots: [],
    },
  });
  define({
    id: 'code-block', name: 'CodeBlock', cn: '代码块', cat: 'data', doc: 'docs/components/data.md',
    summary: '代码块：标题栏（文件图标 + 文件名 + 语言标签 + 复制按钮）与可横向滚动的等宽代码区；支持一键复制并触发 copy 事件。',
    demos: [
      {
        title: '代码块',
        controls: [
          { key: 'title', label: '文件名', options: [['1', '显示'], ['', '隐藏']], default: '1' },
          { key: 'lang', label: '语言', options: [['WXML', 'WXML'], ['JavaScript', 'JS'], ['', '无']], default: 'WXML' },
          { key: 'copyable', label: '复制按钮', options: [['1', '显示'], ['', '隐藏']], default: '1' },
          { key: 'long', label: '内容', options: [['', '短'], ['1', '长（横向滚动）']], default: '' },
        ],
        render: function (s) {
          var code = s.long === '1'
            ? '<view class="glass-page">\n  <image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />\n  <c-liquid-glass src="/assets/bg-scene.jpg" height="210px" radius="{{26}}" lens="{{true}}">\n    <view class="glass-card__inner">…</view>\n  </c-liquid-glass>\n</view>'
            : '<c-button type="primary" round bind:click="onTap">\n  开始使用\n</c-button>';
          return '<div style="width:100%">' + H.codeBlockEl({
            title: s.title === '1' ? (s.lang === 'JavaScript' ? 'index.js' : 'index.wxml') : '',
            lang: s.lang,
            code: code,
            copyable: s.copyable === '1',
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['code="{{code}}"'];
          if (s.title === '1') a.push('title="' + (s.lang === 'JavaScript' ? 'index.js' : 'index.wxml') + '"');
          if (s.lang) a.push('lang="' + s.lang + '"');
          if (s.copyable !== '1') a.push('copyable="{{false}}"');
          return '<c-code-block ' + a.join(' ') + ' bind:copy="onCopy" />';
        },
        js: function () {
          return "Page({\n  data: { code: '<c-button type=\\'primary\\' round>开始使用</c-button>' },\n  onCopy(e) {\n    // 已写入剪贴板，e.detail = { code }\n  },\n});";
        },
      },
      {
        title: '多文件组合',
        render: function () {
          return '<div class="demo-col" style="width:100%">' +
            H.codeBlockEl({ title: 'index.wxml', lang: 'WXML', code: '<c-slider value="{{value}}" min="0" max="100" bind:change="onChange" />' }) +
            H.codeBlockEl({ title: 'index.js', lang: 'JavaScript', code: "Page({\n  data: { value: 40 },\n  onChange(e) {\n    this.setData({ value: e.detail.value });\n  },\n});" }) +
            '</div>';
        },
        wxml: function () {
          return '<c-code-block title="index.wxml" lang="WXML" code="{{wxml}}" />\n<c-code-block title="index.js" lang="JavaScript" code="{{js}}" />';
        },
      },
    ],
    api: {
      props: [
        ['code', 'string', "''", '代码文本（保留原始换行与缩进）'],
        ['title', 'string', "''", '标题（如文件名）；留空不显示文件图标'],
        ['lang', 'string', "''", '语言标签（如 WXML / JavaScript / JSON）'],
        ['copyable', 'boolean', 'true', '是否显示复制按钮'],
        ['copyText', 'string', '复制', '复制按钮文案'],
        ['copiedText', 'string', '已复制', '复制成功后的短暂文案'],
      ],
      events: [['copy', '{ code }', '点击复制（已写入剪贴板）']],
      slots: [],
    },
  });
})();
