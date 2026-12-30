/* Cell UI 展示站 · 导航：NavBar / Tabs / TabBar */
(function () {
  var H = window.H;
  var define = window.defineComponent;

  define({
    id: 'nav-bar', name: 'NavBar', cn: '顶部导航', cat: 'navigation', doc: 'docs/components/navigation.md',
    summary: '顶部导航栏：小程序中默认 fixed 并自动适配状态栏高度，支持返回 / 菜单按钮、标题插槽、右侧插槽与底部分隔线。',
    demos: [
      {
        title: '导航栏形态',
        desc: '内联预览（fixed=false、placeholder=false）；真实页面中默认固定在顶部并自动避让状态栏。',
        controls: [
          { key: 'left', label: '左侧按钮', options: [['back', '返回'], ['menu', '菜单'], ['none', '无']], default: 'back' },
          { key: 'border', label: '底部分隔线', options: [['1', '有'], ['', '无']], default: '1' },
          { key: 'right', label: '右侧插槽', options: [['', '无'], ['bell', '铃铛'], ['more', '更多']], default: 'bell' },
        ],
        render: function (s) {
          return '<div class="demo-box" style="width:100%;max-width:340px;padding:6px 8px;overflow:hidden">' +
            H.navBarEl({ title: '页面标题', left: s.left, border: s.border === '1', rightIcon: s.right }) + '</div>';
        },
        wxml: function (s) {
          var a = ['title="页面标题"'];
          if (s.left !== 'back') a.push('left="' + s.left + '"');
          if (s.border !== '1') a.push('border="{{false}}"');
          a.push('fixed="{{false}}"', 'placeholder="{{false}}"');
          if (s.right) {
            return '<c-nav-bar ' + a.join(' ') + ' bind:lefttap="onLeftTap">\n  <view slot="right" class="nav-right-icon">\n    <c-icon name="' + s.right + '" size="20" />\n  </view>\n</c-nav-bar>';
          }
          return '<c-nav-bar ' + a.join(' ') + ' bind:lefttap="onLeftTap" />';
        },
        js: function () {
          return "Page({\n  onLeftTap() {\n    // left=\"back\" 默认自动 navigateBack；custom-back 时由页面处理\n    wx.showToast({ title: '点击了左侧按钮', icon: 'none' });\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['title', 'string', '—', '标题（也可用默认插槽自定义标题）'],
        ['left', "'back' | 'menu' | 'none'", 'back', '左侧按钮'],
        ['customBack', 'boolean', 'false', '返回按钮不自动 navigateBack，仅抛出 lefttap'],
        ['fixed', 'boolean', 'true', '固定在顶部'],
        ['placeholder', 'boolean', 'true', 'fixed 时生成等高占位节点'],
        ['border', 'boolean', 'true', '底部分隔线'],
        ['background', 'string', '—', '自定义背景（如 transparent）'],
        ['statusBarHeight', 'number', '-1', '手动指定状态栏高度（px）；不传自动获取'],
        ['zIndex', 'number', '100', '层级'],
      ],
      events: [['lefttap', '—', '点击左侧按钮（customBack 或 left="menu" 时）']],
      slots: [
        ['default', '自定义标题'],
        ['left', '自定义左侧内容'],
        ['right', '自定义右侧内容'],
      ],
    },
  });

  define({
    id: 'tabs', name: 'Tabs', cn: '标签页', cat: 'navigation', doc: 'docs/components/navigation.md',
    summary: '标签页：line 下划线指示器与 pill 玻璃分段控件两种类型，支持滑动指示器、角标与横向滚动。',
    demos: [
      {
        title: '标签页形态',
        desc: '在预览中点击标签切换；指示器会带弹性动画滑动到选中项。',
        controls: [
          { key: 'type', label: '类型', options: [['line', 'line 下划线'], ['pill', 'pill 玻璃分段']], default: 'line' },
          { key: 'scrollable', label: '横向滚动', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'badges', label: '角标', options: [['', '无'], ['1', '有']], default: '1' },
        ],
        render: function (s) {
          var tabs;
          if (s.scrollable === '1') {
            tabs = ['本周', '本月', '本季', '本年', '近 7 天', '近 30 天', '全部记录', '已归档'].map(function (t, i) {
              return { label: t, badge: s.badges === '1' && i === 0 ? 3 : undefined };
            });
          } else if (s.type === 'pill') {
            tabs = [
              { label: '待处理', badge: s.badges === '1' ? 3 : undefined },
              { label: '已归档' },
              { label: '抄送我的', badge: s.badges === '1' ? 12 : undefined },
            ];
          } else {
            tabs = ['全部', '待办', '已完成', '已逾期'].map(function (t, i) {
              return { label: t, badge: s.badges === '1' && i === 1 ? 3 : undefined };
            });
          }
          return '<div class="demo-box" style="width:100%;max-width:340px">' +
            H.tabsEl({ type: s.type, scrollable: s.scrollable === '1', tabs: tabs }) + '</div>';
        },
        wxml: function (s) {
          var a = [];
          if (s.type === 'pill') a.push('type="pill"');
          if (s.scrollable === '1') a.push('scrollable');
          a.push('tabs="{{tabs}}"', 'value="{{value}}"', 'bind:change="onChange"');
          return '<c-tabs ' + a.join(' ') + ' />';
        },
        js: function (s) {
          var tabs = s.scrollable === '1'
            ? "['本周', '本月', '本季', '本年', '近 7 天', '近 30 天', '全部记录', '已归档']"
            : s.type === 'pill'
              ? "[{ label: '待处理', value: 'todo', badge: 3 }, { label: '已归档', value: 'done' }, { label: '抄送我的', value: 'cc', badge: 12 }]"
              : "['全部', '待办', '已完成', '已逾期']";
          var first = s.type === 'pill' && s.scrollable !== '1' ? "'todo'" : s.scrollable === '1' ? "'本周'" : "'全部'";
          return "Page({\n  data: {\n    tabs: " + tabs + ",\n    value: " + first + ",\n  },\n  onChange(e) {\n    this.setData({ value: e.detail.value });\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['tabs', 'string[] | { label, value?, badge? }[]', '[]', '标签列表'],
        ['value', 'string', "''", '当前选中值（受控）'],
        ['type', "'line' | 'pill'", 'line', '下划线指示器 / 玻璃分段控件'],
        ['scrollable', 'boolean', 'false', '允许横向滚动'],
      ],
      events: [['change', '{ value, index }', '切换标签']],
      slots: [],
    },
  });

  define({
    id: 'menu', name: 'Menu', cn: '垂直菜单', cat: 'navigation', doc: 'docs/components/navigation.md',
    summary: '垂直菜单 / 导航列表：支持分组标题（group）、图标、说明文字、角标、右侧附加文本与类型标签；受控 value 高亮当前项，可作侧边导航或页面目录。',
    demos: [
      {
        title: '分组导航菜单',
        desc: '分组标题 + 菜单项（图标 / 标题 / 英文名）；点击切换选中项（预览中可点）。',
        controls: [
          { key: 'active', label: '选中项', options: [['home', '首页'], ['button', '按钮'], ['slider', '滑块'], ['guide', '指南']], default: 'button' },
          { key: 'size', label: '尺寸', options: [['default', '默认'], ['small', '小']], default: 'default' },
        ],
        render: function (s) {
          var items = [
            { group: true, label: '基础', extra: '5' },
            { label: '图标', value: 'icon', icon: 'star', extra: 'Icon' },
            { label: '按钮', value: 'button', icon: 'grid', extra: 'Button' },
            { group: true, label: '表单输入', extra: '15' },
            { label: '滑块', value: 'slider', icon: 'settings', extra: 'Slider' },
            { label: '开关', value: 'switch', icon: 'check-circle', extra: 'Switch' },
            { group: true, label: '液态玻璃', extra: '1' },
            { label: '引擎指南', value: 'guide', icon: 'book', extra: 'Guide' },
          ];
          return '<div class="demo-box" style="width:100%;max-width:280px">' +
            H.menuEl({ items: items, value: s.active, size: s.size }) + '</div>';
        },
        wxml: function (s) {
          var sizeAttr = s.size === 'small' ? ' size="small"' : '';
          return '<c-menu\n  items="{{menuItems}}"\n  value="{{active}}"\n  bind:change="onMenuChange"' + sizeAttr + '\n/>';
        },
        js: function () {
          return "Page({\n  data: {\n    active: 'home',\n    menuItems: [\n      { group: true, label: '基础', extra: '5' },\n      { label: '图标', value: 'icon', icon: 'star', extra: 'Icon' },\n      { label: '按钮', value: 'button', icon: 'grid', extra: 'Button' },\n      { group: true, label: '表单输入', extra: '15' },\n      { label: '滑块', value: 'slider', icon: 'settings', extra: 'Slider' },\n    ],\n  },\n  onMenuChange(e) {\n    // e.detail = { value, index, item }\n    this.setData({ active: e.detail.value });\n  },\n});";
        },
      },
      {
        title: '说明 / 角标 / 标签 / 禁用',
        desc: '菜单项可带说明（desc）、角标（badge）、类型标签（tag）与附加文本（extra）；支持 disabled 与空状态。',
        controls: [
          { key: 'empty', label: '空状态', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          var items = s.empty === '1' ? [] : [
            { label: '消息中心', value: 'msg', icon: 'bell', desc: '3 条未读通知', badge: 3, tag: '新' },
            { label: '资料库', value: 'docs', icon: 'book', desc: '设计规范与组件文档', extra: '128' },
            { label: '主题设置', value: 'theme', icon: 'settings', extra: '深色' },
            { label: '暂不可用', value: 'locked', icon: 'lock', desc: '即将开放', disabled: true },
          ];
          return '<div class="demo-box" style="width:100%;max-width:300px">' +
            H.menuEl({ items: items, value: 'msg', emptyText: '暂无菜单项' }) + '</div>';
        },
        wxml: function (s) {
          if (s.empty === '1') return '<c-menu items="{{[]}}" empty-text="暂无菜单项" />';
          return '<c-menu items="{{menuItems}}" value="msg" bind:change="onMenuChange" />';
        },
        js: function () {
          return "Page({\n  data: {\n    menuItems: [\n      { label: '消息中心', value: 'msg', icon: 'bell', desc: '3 条未读通知', badge: 3, tag: '新' },\n      { label: '资料库', value: 'docs', icon: 'book', desc: '设计规范与组件文档', extra: '128' },\n      { label: '暂不可用', value: 'locked', icon: 'lock', desc: '即将开放', disabled: true },\n    ],\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['items', '(string | { label, value?, icon?, extra?, desc?, tag?, badge?, disabled?, group? })[]', '[]', '菜单项；{ group: true } 为分组标题（可带 extra / icon）'],
        ['value', 'string | number', "''", '当前选中项的值（受控）'],
        ['size', "'default' | 'small'", 'default', '尺寸'],
        ['disabled', 'boolean', 'false', '整体禁用'],
        ['emptyText', 'string', '暂无选项', '列表为空时的占位文案'],
      ],
      events: [['change', '{ value, index, item }', '点击菜单项（分组与禁用项不触发）']],
      slots: [],
    },
  });

  define({
    id: 'breadcrumb', name: 'Breadcrumb', cn: '面包屑', cat: 'navigation', doc: 'docs/components/navigation.md',
    summary: '面包屑导航：展示层级路径，最后一项为当前页（不可点）；支持图标、分隔符、禁用项与 small 尺寸，点击前面项触发 select 事件。',
    demos: [
      {
        title: '基础用法',
        controls: [
          { key: 'separator', label: '分隔符', options: [['/', '/'], ['›', '›'], ['·', '·']], default: '/' },
          { key: 'icon', label: '首项图标', options: [['1', '有'], ['', '无']], default: '1' },
          { key: 'size', label: '尺寸', options: [['default', '默认'], ['small', '小']], default: 'default' },
        ],
        render: function (s) {
          return '<div class="demo-box">' + H.breadcrumbEl({
            items: [
              { label: '首页', icon: s.icon === '1' ? 'home' : '' },
              { label: '导航' },
              { label: '面包屑' },
            ],
            separator: s.separator,
            size: s.size,
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['items="{{items}}"'];
          if (s.separator !== '/') a.push('separator="' + s.separator + '"');
          if (s.size === 'small') a.push('size="small"');
          return '<c-breadcrumb ' + a.join(' ') + ' bind:select="onCrumb" />';
        },
        js: function () {
          return "Page({\n  data: {\n    items: [\n      { label: '首页', icon: 'home', value: 'home' },\n      { label: '导航', value: 'nav' },\n      { label: '面包屑', value: 'breadcrumb' },\n    ],\n  },\n  onCrumb(e) {\n    // 最后一项为当前页，不触发；前面项 e.detail = { value, index, item }\n    wx.navigateBack();\n  },\n});";
        },
      },
      {
        title: '图标 / 禁用项',
        render: function () {
          return '<div class="demo-box demo-col" style="align-items:flex-start">' +
            H.breadcrumbEl({ items: [{ label: '工作台', icon: 'grid' }, { label: '归档', disabled: true }, { label: '详情' }] }) +
            H.breadcrumbEl({ items: [{ label: '首页', icon: 'home' }, { label: '组件' }, { label: '面包屑' }], separator: '›', size: 'small' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-breadcrumb items="{{[{ label: \'工作台\', icon: \'grid\' }, { label: \'归档\', disabled: true }, { label: \'详情\' }]}}" />\n<c-breadcrumb items="{{items}}" separator="›" size="small" />';
        },
      },
    ],
    api: {
      props: [
        ['items', '(string | { label, value?, icon?, disabled? })[]', '[]', '面包屑项；最后一项为当前页'],
        ['separator', 'string', '/', '分隔符'],
        ['size', "'default' | 'small'", 'default', '尺寸'],
      ],
      events: [['select', '{ value, index, item }', '点击非当前项且未禁用']],
      slots: [],
    },
  });

  define({
    id: 'tab-bar', name: 'TabBar', cn: '底部标签栏', cat: 'navigation', doc: 'docs/components/navigation.md',
    summary: '底部标签栏：传入背景图 src 时启用 WebGL 液态玻璃 Dock（干净玻璃底座 + 游走发丝高光边 + 选中项液滴透镜：按下升起并加深折射、拖动速度拉伸、松手吸附回弹、径向光池）；未传 src 或 WebGL 不可用时自动降级为 CSS 磨砂形态。',
    demos: [
      {
        title: 'CSS 降级形态',
        desc: '未传 src 时的磨砂玻璃标签栏；在预览中点击切换选中项。',
        controls: [
          { key: 'active', label: '选中项', options: [['0', '首页'], ['1', '消息'], ['2', '记录'], ['3', '资料'], ['4', '我']], default: '0' },
          { key: 'badges', label: '角标', options: [['1', '有'], ['', '无']], default: '1' },
        ],
        render: function (s) {
          var items = [
            { icon: 'home', label: '首页' },
            { icon: 'chat', label: '消息', badge: s.badges === '1' ? 3 : undefined },
            { icon: 'doc', label: '记录' },
            { icon: 'book', label: '资料' },
            { icon: 'user', label: '我' },
          ];
          return '<div class="tabbar-demo" style="width:100%;max-width:340px;margin:0 auto">' +
            H.tabbarEl({ items: items, activeIndex: Number(s.active) }) + '</div>';
        },
        wxml: function (s) {
          return '<c-tab-bar\n  fixed="{{false}}"\n  items="{{items}}"\n  value="{{active}}"\n  bind:change="onChange"\n/>';
        },
        js: function (s) {
          return "Page({\n  data: {\n    active: 'home',\n    items: [\n      { key: 'home', label: '首页', icon: 'home' },\n      { key: 'chat', label: '消息', icon: 'chat', badge: 3 },\n      { key: 'doc', label: '记录', icon: 'doc' },\n      { key: 'book', label: '资料', icon: 'book' },\n      { key: 'user', label: '我', icon: 'user' },\n    ],\n  },\n  onChange(e) {\n    // e.detail = { key, index, item }\n    this.setData({ active: e.detail.key });\n  },\n});";
        },
      },
      {
        title: 'WebGL 液态玻璃 Dock（实时）',
        desc: '传入 src 后启用 DockRenderer：按住任意标签升起液态透镜，左右拖动跟手，松手吸附并回弹。支持 iconImage / iconImageActive 使用图片图标、badge 角标。下方为真实运行的引擎。',
        frame: 'plain',
        render: function () {
          return '<div class="glass-live-slot" data-glass-stage="full"></div>';
        },
        wxml: function () {
          return '<!-- 页面：全屏背景图 + disableScroll: true -->\n<image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />\n\n<c-tab-bar\n  src="/assets/bg-scene.jpg"\n  theme="dark"\n  items="{{items}}"\n  value="{{active}}"\n  bind:change="onChange"\n  bind:ready="onReady"\n  bind:error="onError"\n/>';
        },
        js: function () {
          return "Page({\n  data: {\n    active: 'home',\n    items: [\n      { key: 'home', label: '首页', icon: 'home' },\n      { key: 'chat', label: '消息', icon: 'chat', badge: 3 },\n      { key: 'doc', label: '记录', icon: 'doc' },\n      { key: 'book', label: '资料', icon: 'book' },\n      { key: 'user', label: '我', icon: 'user' },\n    ],\n  },\n  onChange(e) {\n    this.setData({ active: e.detail.key });\n  },\n  onError(e) {\n    // WebGL 不可用时已自动降级为 CSS 形态\n    console.warn(e.detail.message);\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['items', '{ key, label, icon?, iconImage?, iconImageActive?, badge? }[]', '[]', '标签项'],
        ['value', 'string', "''", '当前选中项 key（受控）'],
        ['fixed', 'boolean', 'true', '固定在页面底部'],
        ['src', 'string', '—', '背景图地址（与页面全屏背景图一致）；不传使用 CSS 降级版'],
        ['fallback', 'boolean', 'false', '强制使用 CSS 降级版'],
        ['theme', "'light' | 'dark'", 'light', '仅影响 WebGL 玻璃着色'],
        ['zIndex', 'number', '100', '层级'],
      ],
      events: [
        ['change', '{ key, index, item }', '切换标签'],
        ['ready', '—', 'WebGL 引擎就绪'],
        ['error', '{ message }', 'WebGL 初始化失败（已自动降级）'],
      ],
      slots: [],
    },
  });
})();
