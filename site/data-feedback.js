/* Cell UI 展示站 · 反馈：Dialog / Popup / Drawer / ActionSheet / Alert / Toast / Loading */
(function () {
  var H = window.H;
  var define = window.defineComponent;

  define({
    id: 'dialog', name: 'Dialog', cn: '弹窗', cat: 'feedback', doc: 'docs/components/feedback.md',
    summary: 'iOS 26 玻璃 Alert 弹窗：居中玻璃面板 + 发丝线分隔的文字按钮；支持标题、内容、自定义富内容插槽、confirmDisabled 与 confirm / cancel / close 事件。',
    demos: [
      {
        title: '基础弹窗',
        desc: '点击按钮在舞台内打开弹窗（预览中弹层限制在预览框内）。',
        frame: 'phone',
        center: true,
        controls: [
          { key: 'showCancel', label: '取消按钮', options: [['1', '显示'], ['', '隐藏']], default: '1' },
          { key: 'confirmDisabled', label: '确认禁用', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'confirmText', label: '确认文案', options: [['删除', '删除'], ['确定', '确定'], ['提交', '提交']], default: '删除' },
        ],
        render: function (s) {
          return H.btn('打开弹窗', { type: 'primary', attrs: 'data-open="dlg-basic"' }) +
            H.dialogEl({ id: 'dlg-basic', title: '删除这条记录？', content: '删除后无法恢复，请确认是否继续。', showCancel: s.showCancel === '1', confirmDisabled: s.confirmDisabled === '1', confirmText: s.confirmText });
        },
        wxml: function (s) {
          return '<c-dialog\n  show="{{show}}"\n  title="删除这条记录？"\n  content="删除后无法恢复，请确认是否继续。"\n' +
            (s.showCancel !== '1' ? '  show-cancel="{{false}}"\n' : '') +
            (s.confirmDisabled === '1' ? '  confirm-disabled\n' : '') +
            '  confirm-text="' + s.confirmText + '"\n  bind:confirm="onConfirm"\n  bind:cancel="onCancel"\n  bind:close="onClose"\n/>';
        },
        js: function () {
          return "Page({\n  data: { show: false },\n  onConfirm() {\n    this.setData({ show: false });\n    wx.showToast({ title: '点击了确认', icon: 'none' });\n  },\n  onCancel() {\n    this.setData({ show: false });\n  },\n  onClose() {\n    this.setData({ show: false });\n  },\n});";
        },
      },
      {
        title: '自定义内容',
        desc: '默认插槽放入富内容；show 由页面控制，confirm / cancel / close 由页面决定何时关闭。',
        frame: 'phone',
        center: true,
        render: function () {
          return H.btn('自定义内容', { attrs: 'data-open="dlg-rich"' }) +
            H.dialogEl({ id: 'dlg-rich', title: '确认发布内容？', confirmText: '确认发布' },
              '<div class="dialog-rich">' +
              '<div class="dialog-rich__row">' + H.ic('edit') + '<span>标题：周末徒步计划</span></div>' +
              '<div class="dialog-rich__row">' + H.ic('image') + '<span>已附带 2 张图片</span></div>' +
              '</div>');
        },
        wxml: function () {
          return '<c-dialog\n  show="{{show}}"\n  title="确认发布内容？"\n  confirm-text="确认发布"\n  bind:confirm="onConfirm"\n  bind:cancel="onClose"\n  bind:close="onClose"\n>\n  <view class="dialog-rich">\n    <view class="dialog-rich__row">\n      <c-icon name="edit" size="18" color="#1F7AEC" />\n      <text>标题：周末徒步计划</text>\n    </view>\n    <view class="dialog-rich__row">\n      <c-icon name="image" size="18" color="#667689" />\n      <text>已附带 2 张图片</text>\n    </view>\n  </view>\n</c-dialog>';
        },
      },
    ],
    api: {
      props: [
        ['show', 'boolean', 'false', '是否显示'],
        ['title', 'string', '—', '标题'],
        ['content', 'string', '—', '内容文字（也可用默认插槽放富内容）'],
        ['showCancel', 'boolean', 'true', '显示取消按钮'],
        ['cancelText', 'string', '取消', '取消按钮文案'],
        ['confirmText', 'string', '确定', '确认按钮文案'],
        ['confirmDisabled', 'boolean', 'false', '禁用确认按钮'],
        ['maskClosable', 'boolean', 'true', '点击遮罩触发 close'],
        ['zIndex', 'number', '1000', '层级'],
      ],
      events: [
        ['confirm', '—', '点击确认按钮'],
        ['cancel', '—', '点击取消按钮'],
        ['close', '—', '点击遮罩'],
      ],
      slots: [['default', '自定义内容（标题下方）']],
    },
  });

  define({
    id: 'popup', name: 'Popup', cn: '弹出层', cat: 'feedback', doc: 'docs/components/feedback.md',
    summary: '通用弹出层：支持 bottom / center / top / left / right 五个方向，玻璃面板、圆角、底部抓手、关闭按钮与安全区适配。',
    demos: [
      {
        title: '弹出方向与属性',
        desc: '选择方向后点击「打开弹出层」查看对应动画与布局。',
        frame: 'phone',
        center: true,
        controls: [
          { key: 'position', label: '位置', options: [['bottom', '底部'], ['center', '居中'], ['top', '顶部'], ['left', '左侧'], ['right', '右侧']], default: 'bottom' },
          { key: 'round', label: '圆角', options: [['1', '有'], ['', '无']], default: '1' },
          { key: 'closeable', label: '关闭按钮', options: [['1', '显示'], ['', '隐藏']], default: '1' },
        ],
        render: function (s) {
          return H.btn('打开弹出层', { type: 'primary', attrs: 'data-open="popup-demo"' }) +
            H.popupEl({ id: 'popup-demo', position: s.position, round: s.round === '1', closeable: s.closeable === '1' },
              '<div class="popup-body">' +
              '<div class="popup-title">' + s.position + ' 弹出</div>' +
              '<div class="popup-desc">点击遮罩或关闭按钮关闭；content 可放任意内容。</div>' +
              '<div class="demo-mt-16">' + H.btn('知道了', { type: 'primary', block: true, attrs: 'data-close' }) + '</div>' +
              '</div>');
        },
        wxml: function (s) {
          var a = ['show="{{show}}"'];
          if (s.position !== 'bottom') a.push('position="' + s.position + '"');
          if (s.round !== '1') a.push('round="{{false}}"');
          if (s.closeable === '1') a.push('closeable');
          a.push('bind:close="onClose"');
          return '<c-popup ' + a.join(' ') + '>\n  <view class="popup-body">\n    <view class="popup-title">' + s.position + ' 弹出</view>\n    <view class="popup-desc">任意自定义内容</view>\n  </view>\n</c-popup>';
        },
        js: function () {
          return "Page({\n  data: { show: false },\n  onClose() {\n    this.setData({ show: false });\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['show', 'boolean', 'false', '是否显示'],
        ['position', "'center' | 'bottom' | 'top' | 'left' | 'right'", 'bottom', '弹出位置'],
        ['round', 'boolean', 'true', '圆角'],
        ['closeable', 'boolean', 'false', '显示右上角关闭按钮'],
        ['maskClosable', 'boolean', 'true', '点击遮罩触发 close'],
        ['safeArea', 'boolean', 'true', 'bottom 弹出时底部适配安全区'],
        ['zIndex', 'number', '900', '层级'],
      ],
      events: [['close', '—', '点击遮罩或关闭按钮']],
      slots: [['default', '弹出层内容']],
    },
  });

  define({
    id: 'drawer', name: 'Drawer', cn: '侧边抽屉', cat: 'feedback', doc: 'docs/components/feedback.md',
    summary: '侧边抽屉：从左侧或右侧滑出的玻璃面板，带标题栏、关闭按钮、可滚动内容区与底部操作区插槽，适合筛选、设置与二级菜单。',
    demos: [
      {
        title: '侧边抽屉',
        desc: '支持左右滑出、宽度配置、标题与 header / footer 插槽；点击遮罩或关闭按钮触发 close。',
        frame: 'phone',
        center: true,
        controls: [
          { key: 'position', label: '方向', options: [['right', '右侧'], ['left', '左侧']], default: 'right' },
          { key: 'width', label: '宽度', options: [['70%', '70%'], ['82%', '82%'], ['90%', '90%']], default: '82%' },
          { key: 'closeable', label: '关闭按钮', options: [['1', '显示'], ['', '隐藏']], default: '1' },
        ],
        render: function (s) {
          var inner = '<div class="drawer-label">内容类型</div>' +
            '<div class="demo-col" style="gap:6px">' +
            H.checkboxEl('文章', { checked: true }) + H.checkboxEl('图片', { checked: true }) + H.checkboxEl('视频') + H.checkboxEl('音频') +
            '</div>' +
            '<div class="drawer-label" style="margin-top:16px">说明</div>' +
            '<div class="demo-muted">默认插槽放筛选内容，footer 插槽放操作按钮；内容区可滚动。</div>';
          var footer = '<div class="drawer-footer">' +
            '<div class="drawer-footer__item">' + H.btn('重置', { block: true }) + '</div>' +
            '<div class="drawer-footer__item">' + H.btn('确定', { type: 'primary', block: true, attrs: 'data-close' }) + '</div>' +
            '</div>';
          return H.btn('打开抽屉', { type: 'primary', attrs: 'data-open="drawer-demo"' }) +
            H.drawerEl({ id: 'drawer-demo', position: s.position, width: s.width, title: '筛选', closeable: s.closeable === '1' }, inner, footer);
        },
        wxml: function (s) {
          var a = ['show="{{show}}"'];
          if (s.position !== 'right') a.push('position="' + s.position + '"');
          if (s.width !== '80%') a.push('width="' + s.width + '"');
          if (s.closeable !== '1') a.push('closeable="{{false}}"');
          a.push('title="筛选"', 'bind:close="onClose"');
          return '<c-drawer ' + a.join(' ') + '>\n  <view class="drawer-body">\n    <!-- 默认插槽：筛选内容 -->\n  </view>\n  <view slot="footer" class="drawer-footer">\n    <c-button block bind:click="onReset">重置</c-button>\n    <c-button type="primary" block bind:click="onClose">确定</c-button>\n  </view>\n</c-drawer>';
        },
        js: function () {
          return "Page({\n  data: { show: false },\n  onClose() {\n    this.setData({ show: false });\n  },\n  onReset() {\n    wx.showToast({ title: '已重置筛选', icon: 'none' });\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['show', 'boolean', 'false', '是否显示'],
        ['position', "'right' | 'left'", 'right', '滑出方向'],
        ['width', 'string', '80%', '面板宽度，如 "80%" / "320px"'],
        ['title', 'string', '—', '标题'],
        ['closeable', 'boolean', 'true', '显示关闭按钮'],
        ['maskClosable', 'boolean', 'true', '点击遮罩触发 close'],
        ['zIndex', 'number', '940', '层级'],
      ],
      events: [['close', '—', '点击遮罩或关闭按钮']],
      slots: [
        ['default', '抽屉内容（可滚动）'],
        ['title', '自定义标题'],
        ['footer', '底部操作区'],
      ],
    },
  });

  define({
    id: 'action-sheet', name: 'ActionSheet', cn: '动作面板', cat: 'feedback', doc: 'docs/components/feedback.md',
    summary: 'iOS 26 玻璃 Action Sheet：底部操作列表 + 独立玻璃取消胶囊，支持描述文字、副标题、危险色与禁用项。',
    demos: [
      {
        title: '动作面板',
        frame: 'phone',
        center: true,
        controls: [
          { key: 'description', label: '描述文字', options: [['请选择操作方式', '有'], ['', '无']], default: '请选择操作方式' },
          { key: 'danger', label: '危险项', options: [['1', '显示'], ['', '隐藏']], default: '1' },
          { key: 'disabled', label: '禁用项', options: [['1', '显示'], ['', '隐藏']], default: '1' },
        ],
        render: function (s) {
          var actions = [
            { name: '拍照', subname: '使用相机拍摄照片' },
            { name: '从相册选择' },
          ];
          if (s.danger === '1') actions.push({ name: '删除记录', color: '#FF4D4F' });
          if (s.disabled === '1') actions.push({ name: '不可用选项', disabled: true });
          return H.btn('选择操作方式', { attrs: 'data-open="sheet-demo"' }) +
            H.sheetEl({ id: 'sheet-demo', description: s.description, actions: actions });
        },
        wxml: function (s) {
          var rows = "  { name: '拍照', subname: '使用相机拍摄照片' },\n  { name: '从相册选择' },";
          if (s.danger === '1') rows += "\n  { name: '删除记录', color: '#FF4D3F' },";
          if (s.disabled === '1') rows += "\n  { name: '不可用选项', disabled: true },";
          return '<c-action-sheet\n  show="{{show}}"\n' + (s.description ? '  description="' + s.description + '"\n' : '') +
            '  actions="{{actions}}"\n  bind:select="onSelect"\n  bind:cancel="onClose"\n  bind:close="onClose"\n/>';
        },
        js: function () {
          return "Page({\n  data: {\n    show: false,\n    actions: [\n      { name: '拍照', subname: '使用相机拍摄照片' },\n      { name: '从相册选择' },\n      { name: '删除记录', color: '#FF4D3F' },\n      { name: '不可用选项', disabled: true },\n    ],\n  },\n  onSelect(e) {\n    // e.detail = { action, index }\n    this.setData({ show: false });\n  },\n  onClose() {\n    this.setData({ show: false });\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['show', 'boolean', 'false', '是否显示'],
        ['actions', '{ name, subname?, color?, disabled? }[]', '[]', '操作项列表'],
        ['description', 'string', '—', '顶部描述'],
        ['cancelText', 'string', '取消', '取消按钮文案'],
        ['maskClosable', 'boolean', 'true', '点击遮罩触发 close'],
        ['zIndex', 'number', '950', '层级'],
      ],
      events: [
        ['select', '{ action, index }', '点击可用操作项'],
        ['cancel', '—', '点击取消'],
        ['close', '—', '点击遮罩'],
      ],
      slots: [],
    },
  });

  define({
    id: 'alert', name: 'Alert', cn: '提示条', cat: 'feedback', doc: 'docs/components/feedback.md',
    summary: '行内提示条：primary / success / warning / danger 四种语义，柔和色底 + 玻璃模糊，支持标题、描述、关闭、自定义图标与默认插槽操作。',
    demos: [
      {
        title: '提示条',
        controls: [
          { key: 'type', label: '类型', options: [['primary', 'primary'], ['success', 'success'], ['warning', 'warning'], ['danger', 'danger']], default: 'primary' },
          { key: 'title', label: '标题', options: [['1', '有'], ['', '无']], default: '1' },
          { key: 'desc', label: '描述', options: [['1', '有'], ['', '无']], default: '1' },
          { key: 'icon', label: '图标', options: [['1', '默认'], ['0', '隐藏'], ['star', '自定义']], default: '1' },
          { key: 'closable', label: '可关闭', options: [['', '否'], ['1', '是']], default: '1' },
        ],
        render: function (s) {
          var titles = { primary: '提示', success: '操作成功', warning: '注意', danger: '错误' };
          var descs = {
            primary: '这是一条默认提示信息。',
            success: '更改已保存，将在下次启动时生效。',
            warning: '当前网络不稳定，请检查连接后重试。',
            danger: '请求失败，请稍后重试。',
          };
          return '<div style="width:100%;max-width:340px">' + H.alertEl({
            type: s.type, title: s.title === '1' ? titles[s.type] : '', description: s.desc === '1' ? descs[s.type] : '',
            showIcon: s.icon !== '0', icon: s.icon !== '1' && s.icon !== '0' ? s.icon : undefined,
            closable: s.closable === '1',
          }) + '</div>';
        },
        wxml: function (s) {
          var titles = { primary: '提示', success: '操作成功', warning: '注意', danger: '错误' };
          var descs = {
            primary: '这是一条默认提示信息。',
            success: '更改已保存，将在下次启动时生效。',
            warning: '当前网络不稳定，请检查连接后重试。',
            danger: '请求失败，请稍后重试。',
          };
          var a = ['type="' + s.type + '"'];
          if (s.title === '1') a.push('title="' + titles[s.type] + '"');
          if (s.desc === '1') a.push('description="' + descs[s.type] + '"');
          if (s.icon === '0') a.push('show-icon="{{false}}"');
          else if (s.icon !== '1') a.push('icon="' + s.icon + '"');
          if (s.closable === '1') a.push('closable', 'bind:close="onClose"');
          return '<c-alert ' + a.join(' ') + ' />';
        },
        js: function () {
          return "Page({\n  onClose() {\n    // 建议页面里用 wx:if 控制移除\n    this.setData({ visible: false });\n  },\n});";
        },
      },
      {
        title: '全部语义与插槽',
        desc: '四种语义色；传 icon 可覆盖默认图标；默认插槽可放「查看详情」等操作。',
        render: function () {
          return '<div class="demo-col" style="width:100%;max-width:340px">' +
            H.alertEl({ type: 'primary', title: '提示', description: '这是一条默认提示信息。' }) +
            H.alertEl({ type: 'success', title: '操作成功', description: '更改已保存，将在下次启动时生效。' }) +
            H.alertEl({ type: 'warning', title: '注意', description: '当前网络不稳定，请检查连接后重试。' }) +
            H.alertEl({ type: 'danger', title: '错误', description: '请求失败，请稍后重试。' }) +
            H.alertEl({ type: 'success', icon: 'star', title: '自定义图标', description: '传入 icon="star" 覆盖默认图标。' }) +
            H.alertEl({ type: 'primary', showIcon: false, title: '无图标', description: 'show-icon={{false}}' }) +
            H.alertEl({ type: 'primary', closable: true, title: '可关闭提示', description: '默认插槽放操作按钮', inner: '<div class="alert-action">查看详情</div>' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-alert type="primary" title="提示" description="这是一条默认提示信息。" />\n' +
            '<c-alert type="success" title="操作成功" description="更改已保存。" closable bind:close="onClose" />\n' +
            '<c-alert type="warning" title="注意" description="当前网络不稳定。" />\n' +
            '<c-alert type="danger" title="错误" description="请求失败，请稍后重试。" />\n' +
            '<c-alert type="success" icon="star" title="自定义图标" description="覆盖默认图标" />\n' +
            '<c-alert type="primary" title="可关闭提示">\n  <view class="alert-action" bindtap="onDetail">查看详情</view>\n</c-alert>';
        },
      },
    ],
    api: {
      props: [
        ['type', "'primary' | 'success' | 'warning' | 'danger'", 'primary', '语义类型'],
        ['title', 'string', '—', '标题'],
        ['description', 'string', '—', '描述文字'],
        ['closable', 'boolean', 'false', '显示关闭按钮'],
        ['showIcon', 'boolean', 'true', '显示左侧图标'],
        ['icon', 'string', '—', '自定义图标名（覆盖 type 默认图标）'],
      ],
      events: [['close', '—', '点击关闭按钮']],
      slots: [['default', '底部附加内容（如操作按钮）']],
    },
  });

  define({
    id: 'toast', name: 'Toast', cn: '轻提示', cat: 'feedback', doc: 'docs/components/feedback.md',
    summary: '玻璃 HUD 轻提示：在页面放一个 <c-toast id="toast" />，通过 this.selectComponent(\'#toast\') 调用 open / success / fail / warning / loading / close。',
    demos: [
      {
        title: '轻提示',
        desc: '点击按钮在舞台内预览不同提示形态（真实使用中为全屏居中悬浮）。',
        frame: 'phone',
        center: true,
        render: function () {
          var b = function (text, type) {
            return H.btn(text, { size: 'small', attrs: 'data-toast="' + type + '"' });
          };
          return '<div class="demo-row" style="justify-content:center">' +
            b('文本', 'text') + b('成功', 'success') + b('失败', 'fail') + b('警告', 'warning') + b('加载中', 'loading') +
            '</div>' + H.toastHost();
        },
        wxml: function () {
          return '<c-button size="small" bind:click="showText">文本</c-button>\n' +
            '<c-button size="small" bind:click="showSuccess">成功</c-button>\n' +
            '<c-button size="small" bind:click="showFail">失败</c-button>\n' +
            '<c-button size="small" bind:click="showWarning">警告</c-button>\n' +
            '<c-button size="small" bind:click="showLoading">加载中</c-button>\n\n<c-toast id="toast" />';
        },
        js: function () {
          return "Page({\n  showText() {\n    this.selectComponent('#toast').open('这是一条普通提示');\n  },\n  showSuccess() {\n    this.selectComponent('#toast').success('保存成功');\n  },\n  showFail() {\n    this.selectComponent('#toast').fail('提交失败，请重试');\n  },\n  showWarning() {\n    this.selectComponent('#toast').warning('请先填写必填项');\n  },\n  showLoading() {\n    const t = this.selectComponent('#toast').loading('提交中…');\n    setTimeout(() => t.close(), 1500);\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['zIndex', 'number', '1100', '层级'],
      ],
      events: [['close', '—', '提示关闭时触发']],
      slots: [],
      methods: [
        ['open(message)', '{ close() }', '普通文本提示'],
        ['success(message)', '{ close() }', '成功提示（对勾图标）'],
        ['fail(message)', '{ close() }', '失败提示（叉号图标）'],
        ['warning(message)', '{ close() }', '警告提示（感叹号图标）'],
        ['loading(message)', '{ close() }', '加载中（转圈；需手动调用 close）'],
        ['close()', '—', '立即关闭当前提示'],
      ],
    },
  });

  define({
    id: 'loading', name: 'Loading', cn: '加载', cat: 'feedback', doc: 'docs/components/feedback.md',
    summary: '加载指示器：转圈 + 可选文字，支持尺寸、颜色、横向 / 纵向排列。',
    demos: [
      {
        title: '加载形态',
        center: true,
        controls: [
          { key: 'size', label: '尺寸', options: [['18', '18'], ['20', '20'], ['28', '28'], ['36', '36']], default: '20' },
          { key: 'vertical', label: '排列', options: [['', '横向'], ['1', '纵向']], default: '' },
          { key: 'text', label: '文字', options: [['', '无'], ['1', '有']], default: '1' },
          { key: 'color', label: '颜色', options: [['', '品牌色'], ['#1E9E72', '绿'], ['#7C5CFF', '紫']], default: '' },
        ],
        render: function (s) {
          return H.loadingEl({ size: Number(s.size), vertical: s.vertical === '1', text: s.text === '1' ? '加载中…' : '', color: s.color || undefined });
        },
        wxml: function (s) {
          var a = [];
          if (s.size !== '20') a.push('size="{{' + s.size + '}}"');
          if (s.vertical === '1') a.push('vertical');
          if (s.text === '1') a.push('text="加载中…"');
          if (s.color) a.push('color="' + s.color + '"');
          return '<c-loading ' + a.join(' ') + ' />';
        },
      },
      {
        title: '全部形态',
        render: function () {
          return '<div class="demo-box demo-col" style="width:100%;max-width:330px">' +
            '<div class="demo-row">' + H.loadingEl({ size: 20 }) + H.loadingEl({ size: 28, text: '加载中…' }) + H.loadingEl({ size: 18, color: '#1E9E72' }) + '</div>' +
            H.loadingEl({ size: 30, vertical: true, text: '正在同步数据…' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-loading />\n<c-loading size="{{28}}" text="加载中…" />\n<c-loading size="{{18}}" color="#1E9E72" />\n<c-loading vertical size="{{30}}" text="正在同步数据…" />';
        },
      },
    ],
    api: {
      props: [
        ['size', 'number', '20', '转圈尺寸（px）'],
        ['text', 'string', '—', '文字'],
        ['vertical', 'boolean', 'false', '纵向排列'],
        ['color', 'string', '—', '自定义颜色（默认品牌色）'],
      ],
      events: [],
      slots: [],
    },
  });
})();
