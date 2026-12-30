/* Cell UI 展示站 · 表单输入：Input / Textarea / CodeInput / SearchBar / Stepper / Select / Switch / Slider / Checkbox / Radio / Form */
(function () {
  var H = window.H;
  var define = window.defineComponent;

  define({
    id: 'input', name: 'Input', cn: '输入框', cat: 'form', doc: 'docs/components/form.md',
    summary: '玻璃输入框：支持文本、密码、数字、身份证键盘，前缀 / 后缀图标与插槽、清空、对齐、大尺寸、禁用与只读。',
    demos: [
      {
        title: '类型与状态',
        desc: '在预览里可以直接输入文字；切换下方选项会同步更新源码。',
        controls: [
          { key: 'type', label: '类型', options: [['text', '文本'], ['password', '密码'], ['number', '数字'], ['digit', '带小数点']], default: 'text' },
          { key: 'size', label: '尺寸', options: [['default', '默认'], ['large', '大']], default: 'default' },
          { key: 'align', label: '对齐', options: [['left', '左'], ['center', '中'], ['right', '右']], default: 'left' },
          { key: 'prefix', label: '图标', options: [['', '无'], ['user', 'user'], ['lock', 'lock'], ['search', 'search']], default: 'user' },
          { key: 'clearable', label: '清空', options: [['', '否'], ['1', '是']], default: '1' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return '<div style="width:100%;max-width:330px">' + H.inputEl({
            type: s.type, size: s.size, align: s.align, prefix: s.prefix || undefined,
            clearable: s.clearable === '1', disabled: s.disabled === '1',
            placeholder: s.type === 'password' ? '请输入密码' : s.type === 'number' || s.type === 'digit' ? '请输入数字' : '请输入内容',
            value: s.disabled === '1' ? '不可编辑' : '',
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['value="{{value}}"', 'placeholder="请输入内容"'];
          if (s.type !== 'text') a.unshift('type="' + s.type + '"');
          if (s.size === 'large') a.push('size="large"');
          if (s.align !== 'left') a.push('align="' + s.align + '"');
          if (s.prefix) a.push('prefix-icon="' + s.prefix + '"');
          if (s.clearable === '1') a.push('clearable');
          if (s.disabled === '1') a.push('disabled');
          return '<c-input ' + a.join(' ') + ' bind:input="onInput" />';
        },
        js: function () {
          return "Page({\n  data: { value: '' },\n  onInput(e) {\n    this.setData({ value: e.detail.value });\n  },\n});";
        },
      },
      {
        title: '全部基础形态',
        desc: '基础输入、密码、数字键盘、禁用、只读、右对齐与大尺寸。',
        render: function () {
          return '<div class="demo-col" style="width:100%;max-width:330px">' +
            H.inputEl({ placeholder: '基础输入', prefix: 'user', clearable: true }) +
            H.inputEl({ type: 'password', placeholder: '密码输入', prefix: 'lock' }) +
            H.inputEl({ type: 'digit', placeholder: '数字键盘', prefix: 'phone' }) +
            H.inputEl({ placeholder: '禁用状态', disabled: true, value: '不可编辑' }) +
            H.inputEl({ placeholder: '只读状态', readonly: true, value: '只读内容' }) +
            H.inputEl({ placeholder: '右对齐', align: 'right', value: '188.00' }) +
            H.inputEl({ placeholder: '大尺寸', size: 'large', prefix: 'search', clearable: true }) +
            '</div>';
        },
        wxml: function () {
          return '<c-input placeholder="基础输入" prefix-icon="user" clearable />\n' +
            '<c-input type="password" placeholder="密码输入" prefix-icon="lock" />\n' +
            '<c-input type="digit" placeholder="数字键盘" prefix-icon="phone" />\n' +
            '<c-input placeholder="禁用状态" disabled value="不可编辑" />\n' +
            '<c-input placeholder="只读状态" readonly value="只读内容" />\n' +
            '<c-input placeholder="右对齐" align="right" value="188.00" />\n' +
            '<c-input placeholder="大尺寸" size="large" prefix-icon="search" clearable />';
        },
      },
    ],
    api: {
      props: [
        ['value', 'string', "''", '输入内容（受控）'],
        ['type', "'text' | 'password' | 'number' | 'digit' | 'idcard'", 'text', '输入类型（键盘类型）'],
        ['placeholder', 'string', '请输入', '占位文字'],
        ['size', "'default' | 'large'", 'default', '高度 46 / 54px'],
        ['prefixIcon', 'string', '—', '左侧内置图标名'],
        ['suffixIcon', 'string', '—', '右侧内置图标名'],
        ['clearable', 'boolean', 'false', '显示清空按钮'],
        ['maxlength', 'number', '-1', '最大长度，-1 不限制'],
        ['align', "'left' | 'center' | 'right'", 'left', '文字对齐'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['readonly', 'boolean', 'false', '只读'],
        ['confirmType', 'string', 'done', '键盘确认键文案：done / send / search / next / go'],
      ],
      events: [
        ['input', '{ value }', '输入时触发'],
        ['focus', 'event', '聚焦'],
        ['blur', 'event', '失焦'],
        ['confirm', '{ value }', '点击键盘确认键'],
        ['clear', '—', '点击清空按钮（同时触发 input 且 value 为 ""）'],
      ],
      slots: [
        ['prefix', '左侧自定义内容'],
        ['suffix', '右侧自定义内容'],
      ],
    },
  });

  define({
    id: 'textarea', name: 'Textarea', cn: '文本域', cat: 'form', doc: 'docs/components/form.md',
    summary: '多行文本输入：与输入框同款玻璃材质，支持字数统计、自动高度、最大长度、禁用与只读。',
    demos: [
      {
        title: '文本域形态',
        desc: '可直接输入体验字数统计与自动高度。',
        controls: [
          { key: 'showCount', label: '字数统计', options: [['', '否'], ['1', '是']], default: '1' },
          { key: 'autoHeight', label: '自动高度', options: [['', '固定 96px'], ['1', '自动']], default: '' },
          { key: 'max', label: '最大长度', options: [['200', '200'], ['60', '60'], ['-1', '不限']], default: '200' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          var len = Number(s.max);
          return '<div style="width:100%;max-width:330px">' + H.textareaEl({
            value: s.disabled === '1' ? '不可编辑的多行文本' : '玻璃材质的多行文本域，适合评论、备注与说明。',
            placeholder: '请输入内容…',
            maxlength: len,
            height: '96px',
            showCount: s.showCount === '1',
            autoHeight: s.autoHeight === '1',
            disabled: s.disabled === '1',
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['value="{{value}}"', 'placeholder="请输入内容…"'];
          if (s.max !== '-1') a.push('maxlength="' + s.max + '"');
          if (s.showCount === '1') a.push('show-count');
          if (s.autoHeight === '1') a.push('auto-height');
          if (s.disabled === '1') a.push('disabled');
          return '<c-textarea ' + a.join(' ') + ' bind:input="onInput" />';
        },
        js: function () {
          return "Page({\n  data: { value: '' },\n  onInput(e) {\n    this.setData({ value: e.detail.value });\n  },\n});";
        },
      },
      {
        title: '自动高度与无限制',
        desc: 'auto-height 会随内容增长；maxlength 传 -1 表示不限制长度，此时字数统计只显示当前字数。',
        render: function () {
          return '<div class="demo-col" style="width:100%;max-width:330px">' +
            H.textareaEl({ placeholder: '自动高度：随内容增长', autoHeight: true, maxlength: 120 }) +
            H.textareaEl({ value: '默认固定高度 96px，可滚动查看超出内容。', maxlength: -1, showCount: true }) +
            H.textareaEl({ placeholder: '只读状态', readonly: true, value: '只读的多行文本' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-textarea placeholder="自动高度：随内容增长" auto-height maxlength="{{120}}" />\n' +
            '<c-textarea value="{{text}}" show-count />\n' +
            '<c-textarea placeholder="只读状态" readonly value="只读的多行文本" />';
        },
      },
    ],
    api: {
      props: [
        ['value', 'string', "''", '文本内容（受控）'],
        ['placeholder', 'string', '请输入', '占位文字'],
        ['maxlength', 'number', '200', '最大长度，-1 不限制'],
        ['showCount', 'boolean', 'false', '显示字数统计'],
        ['autoHeight', 'boolean', 'false', '高度随内容自动增长'],
        ['height', 'string', '96px', '固定高度（autoHeight=false 时生效）'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['readonly', 'boolean', 'false', '只读'],
      ],
      events: [
        ['input', '{ value }', '输入时触发'],
        ['focus', 'event', '聚焦'],
        ['blur', '{ value }', '失焦'],
      ],
      slots: [],
    },
  });

  define({
    id: 'code-input', name: 'CodeInput', cn: '验证码输入', cat: 'form', doc: 'docs/components/form.md',
    summary: '分格验证码输入框：透明原生 input 覆盖在玻璃格外观之上，支持任意位数、掩码、仅数字 / 任意字符，输满触发 complete。',
    demos: [
      {
        title: '验证码输入',
        desc: '点击格子直接输入（预览中可键入数字）；输满后会高亮完成状态并触发 complete。',
        controls: [
          { key: 'length', label: '位数', options: [['4', '4 位'], ['6', '6 位']], default: '6' },
          { key: 'mask', label: '掩码', options: [['', '明文'], ['1', '圆点']], default: '' },
          { key: 'type', label: '类型', options: [['number', '数字'], ['text', '字符']], default: 'number' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return '<div style="width:100%;max-width:330px">' + H.codeInputEl({
            length: Number(s.length), mask: s.mask === '1', type: s.type,
            disabled: s.disabled === '1', value: s.disabled === '1' ? '123456'.slice(0, Number(s.length)) : '',
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['value="{{code}}"', 'length="{{' + s.length + '}}"'];
          if (s.type !== 'number') a.push('type="' + s.type + '"');
          if (s.mask === '1') a.push('mask');
          if (s.disabled === '1') a.push('disabled');
          a.push('bind:input="onInput"', 'bind:complete="onComplete"');
          return '<c-code-input ' + a.join(' ') + ' />';
        },
        js: function () {
          return "Page({\n  data: { code: '' },\n  onInput(e) {\n    this.setData({ code: e.detail.value });\n  },\n  onComplete(e) {\n    // 输满 length 位时触发\n    wx.showToast({ title: '验证码：' + e.detail.value, icon: 'none' });\n  },\n});";
        },
      },
      {
        title: '掩码与禁用',
        desc: 'mask 以圆点替代明文；auto-focus 可在挂载后自动弹出键盘。',
        render: function () {
          return '<div class="demo-col" style="width:100%;max-width:330px">' +
            '<div class="demo-muted">4 位 · 掩码</div>' + H.codeInputEl({ length: 4, mask: true }) +
            '<div class="demo-muted">6 位 · 禁用</div>' + H.codeInputEl({ length: 6, disabled: true, value: '123456' }) +
            '</div>';
        },
        wxml: function () {
          return '<c-code-input value="{{pin}}" length="{{4}}" mask bind:input="onInput" />\n<c-code-input value="123456" length="{{6}}" disabled />';
        },
      },
    ],
    api: {
      props: [
        ['value', 'string', "''", '当前验证码（受控）'],
        ['length', 'number', '6', '位数'],
        ['type', "'number' | 'text'", 'number', '仅数字 / 任意字符'],
        ['mask', 'boolean', 'false', '掩码显示（圆点）'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['autoFocus', 'boolean', 'false', '挂载后自动聚焦'],
      ],
      events: [
        ['input', '{ value }', '每次输入变化'],
        ['complete', '{ value }', '输满 length 位时触发'],
        ['focus', '—', '聚焦'],
        ['blur', '{ value }', '失焦'],
      ],
      slots: [],
    },
  });

  define({
    id: 'search-bar', name: 'SearchBar', cn: '搜索栏', cat: 'form', doc: 'docs/components/form.md',
    summary: '胶囊玻璃搜索框：搜索图标、清空按钮与可选「取消」；readonly 形态常用于点击后跳转到独立搜索页。',
    demos: [
      {
        title: '搜索栏形态',
        controls: [
          { key: 'clearable', label: '清空', options: [['', '否'], ['1', '是']], default: '1' },
          { key: 'showCancel', label: '取消按钮', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'readonly', label: '只读', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return '<div style="width:100%;max-width:330px">' + H.searchEl({
            value: s.readonly === '1' ? '只读关键词' : '',
            placeholder: '搜索组件、文档或示例',
            clearable: s.clearable === '1', showCancel: s.showCancel === '1',
            readonly: s.readonly === '1', disabled: s.disabled === '1',
          }) + '</div>';
        },
        wxml: function (s) {
          var a = ['value="{{keyword}}"', 'placeholder="搜索组件、文档或示例"'];
          if (s.clearable === '1') a.push('clearable');
          if (s.showCancel === '1') a.push('show-cancel');
          if (s.readonly === '1') a.push('readonly');
          if (s.disabled === '1') a.push('disabled');
          a.push('bind:input="onInput"', 'bind:search="onSearch"', 'bind:cancel="onCancel"');
          return '<c-search-bar ' + a.join(' ') + ' />';
        },
        js: function () {
          return "Page({\n  data: { keyword: '' },\n  onInput(e) {\n    this.setData({ keyword: e.detail.value });\n  },\n  onSearch(e) {\n    // 点击键盘「搜索」\n    wx.showToast({ title: '搜索：' + e.detail.value, icon: 'none' });\n  },\n  onCancel() {\n    this.setData({ keyword: '' });\n  },\n});";
        },
      },
      {
        title: '只读跳转形态',
        desc: 'readonly 时不弹出键盘，点击由外层容器处理跳转。',
        render: function () {
          return '<div style="width:100%;max-width:330px">' + H.searchEl({ placeholder: '搜索', readonly: true }) + '</div>';
        },
        wxml: function () {
          return '<c-search-bar placeholder="搜索" readonly bind:click="onGoSearch" />';
        },
      },
    ],
    api: {
      props: [
        ['value', 'string', "''", '搜索关键词（受控）'],
        ['placeholder', 'string', '搜索', '占位文字'],
        ['clearable', 'boolean', 'false', '显示清空按钮'],
        ['showCancel', 'boolean', 'false', '右侧显示取消按钮'],
        ['cancelText', 'string', '取消', '取消按钮文案'],
        ['readonly', 'boolean', 'false', '只读（不弹键盘）'],
        ['disabled', 'boolean', 'false', '禁用'],
      ],
      events: [
        ['input', '{ value }', '输入时触发'],
        ['search', '{ value }', '点击键盘搜索键'],
        ['clear', '—', '点击清空（同时触发 input）'],
        ['cancel', '—', '点击取消'],
        ['focus', 'event', '聚焦'],
        ['blur', '{ value }', '失焦'],
      ],
      slots: [],
    },
  });

  define({
    id: 'stepper', name: 'Stepper', cn: '步进器', cat: 'form', doc: 'docs/components/form.md',
    summary: '数字加减控件：玻璃胶囊 − 值 + 三段式，自动夹在 min / max 之间，支持步长与禁用，到达边界触发 overlimit。',
    demos: [
      {
        title: '步进器',
        desc: '点击 − / + 在预览中体验；到达边界后按钮降透明度并触发 overlimit。',
        controls: [
          { key: 'step', label: '步长', options: [['1', '1'], ['2', '2'], ['5', '5']], default: '1' },
          { key: 'range', label: '范围', options: [['0-10', '0 ~ 10'], ['1-99', '1 ~ 99'], ['0-100', '0 ~ 100']], default: '0-10' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          var parts = s.range.split('-');
          var min = Number(parts[0]), max = Number(parts[1]);
          return H.stepperEl({ value: Math.max(min, Math.min(1, max)), min: min, max: max, step: Number(s.step), disabled: s.disabled === '1' });
        },
        wxml: function (s) {
          var parts = s.range.split('-');
          return '<c-stepper value="{{count}}" min="' + parts[0] + '" max="' + parts[1] + '" step="' + s.step + '"' + (s.disabled === '1' ? ' disabled' : '') + ' bind:change="onChange" />';
        },
        js: function () {
          return "Page({\n  data: { count: 1 },\n  onChange(e) {\n    this.setData({ count: e.detail.value });\n  },\n});";
        },
      },
      {
        title: '边界与步长',
        desc: '到达最小值时 − 禁用、到达最大值时 + 禁用；step 支持小数。',
        render: function () {
          return '<div class="demo-box demo-col" style="width:100%">' +
            '<div class="demo-row demo-between"><span class="demo-muted">最小值（− 禁用）</span>' + H.stepperEl({ value: 1, min: 1, max: 10 }) + '</div>' +
            '<div class="demo-row demo-between"><span class="demo-muted">最大值（+ 禁用）</span>' + H.stepperEl({ value: 10, min: 1, max: 10 }) + '</div>' +
            '<div class="demo-row demo-between"><span class="demo-muted">步长 5</span>' + H.stepperEl({ value: 20, min: 0, max: 50, step: 5 }) + '</div>' +
            '<div class="demo-row demo-between"><span class="demo-muted">禁用</span>' + H.stepperEl({ value: 2, disabled: true }) + '</div>' +
            '</div>';
        },
        wxml: function () {
          return '<c-stepper value="{{1}}" min="{{1}}" max="{{10}}" bind:change="onChange" />\n' +
            '<c-stepper value="{{20}}" min="{{0}}" max="{{50}}" step="{{5}}" bind:change="onChange" />\n' +
            '<c-stepper value="{{2}}" disabled />';
        },
      },
    ],
    api: {
      props: [
        ['value', 'number', '0', '当前值（受控）'],
        ['min', 'number', '0', '最小值'],
        ['max', 'number', '99', '最大值'],
        ['step', 'number', '1', '步长'],
        ['disabled', 'boolean', 'false', '禁用'],
      ],
      events: [
        ['change', '{ value }', '值变化（点击 − / +）'],
        ['input', '{ value }', '同 change，便于 v-model 式绑定'],
        ['overlimit', "{ type: 'min' | 'max' }", '在边界继续点击时触发'],
      ],
      slots: [],
    },
  });

  define({
    id: 'select', name: 'Select', cn: '选择器', cat: 'form', doc: 'docs/components/form.md',
    summary: '下拉/弹层选择器：玻璃输入框触发器 + 底部玻璃选项面板；支持字符串或对象选项、禁用项与标题，选中后自动收起。',
    demos: [
      {
        title: '选择器',
        desc: '点击触发器打开底部面板选择；弹层被限制在预览舞台内，可点击遮罩或取消关闭。',
        frame: 'phone',
        controls: [
          { key: 'mode', label: '选项类型', options: [['string', '字符串数组'], ['object', '对象数组']], default: 'string' },
          { key: 'title', label: '面板标题', options: [['', '无'], ['1', '有']], default: '1' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          var stringOpts = ['北京', '上海', '广州', '深圳', '杭州', '成都'];
          var objectOpts = [
            { label: '标准版', value: 'standard' },
            { label: '专业版', value: 'pro' },
            { label: '旗舰版（敬请期待）', value: 'ultimate', disabled: true },
          ];
          var isObj = s.mode === 'object';
          return '<div style="width:100%;max-width:300px;margin:26px auto 0">' + H.selectEl({
            options: isObj ? objectOpts : stringOpts,
            placeholder: isObj ? '请选择套餐' : '请选择城市',
            title: s.title === '1' ? (isObj ? '选择套餐' : '选择城市') : '',
            disabled: s.disabled === '1',
          }) + '</div>';
        },
        wxml: function (s) {
          var isObj = s.mode === 'object';
          var opts = isObj
            ? '[\n    { label: \'标准版\', value: \'standard\' },\n    { label: \'专业版\', value: \'pro\' },\n    { label: \'旗舰版\', value: \'ultimate\', disabled: true },\n  ]'
            : '[\'北京\', \'上海\', \'广州\', \'深圳\', \'杭州\', \'成都\']';
          return '<c-select\n  options="{{' + (isObj ? 'plans' : 'cities') + '}}"\n  value="{{value}}"\n  placeholder="' + (isObj ? '请选择套餐' : '请选择城市') + '"\n' +
            (s.title === '1' ? '  title="' + (isObj ? '选择套餐' : '选择城市') + '"\n' : '') +
            (s.disabled === '1' ? '  disabled\n' : '') +
            '  bind:change="onChange"\n/>';
        },
        js: function (s) {
          var isObj = s.mode === 'object';
          return 'Page({\n  data: {\n    value: \'\',\n    ' + (isObj
            ? "plans: [\n      { label: '标准版', value: 'standard' },\n      { label: '专业版', value: 'pro' },\n      { label: '旗舰版', value: 'ultimate', disabled: true },\n    ],"
            : "cities: ['北京', '上海', '广州', '深圳', '杭州', '成都'],") +
            '\n  },\n  onChange(e) {\n    // e.detail = { value, index, option }\n    this.setData({ value: e.detail.value });\n  },\n});';
        },
      },
    ],
    api: {
      props: [
        ['options', 'string[] | { label, value, disabled? }[]', '[]', '选项列表'],
        ['value', 'string | number', "''", '当前值（受控，支持数字）'],
        ['placeholder', 'string', '请选择', '占位文字'],
        ['title', 'string', '—', '底部面板标题'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['zIndex', 'number', '940', '弹层层级'],
      ],
      events: [
        ['change', '{ value, index, option }', '选中某个选项（随后自动收起）'],
        ['open', '—', '面板打开'],
        ['close', '—', '面板关闭（选中 / 取消 / 点遮罩）'],
      ],
      slots: [],
    },
  });

  define({
    id: 'segmented', name: 'Segmented', cn: '分段控件', cat: 'form', doc: 'docs/components/form.md',
    summary: '2–5 个互斥选项的玻璃分段控件：按住当前选中项左右拖动即可切换（1:1 跟手、跨段即选中），松手弹性吸附；也可以直接点击。',
    demos: [
      {
        title: '分段控件',
        desc: '在预览中点击选项，或按住选中的那一项左右拖动：透镜跟手滑动，跨过哪一段就选中哪一段。',
        center: true,
        controls: [
          { key: 'count', label: '选项个数', options: [['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], default: '3' },
          { key: 'disabled', label: '整组禁用', options: [['', '否'], ['1', '是']], default: '' },
          { key: 'size', label: '尺寸', options: [['default', '默认'], ['small', '小']], default: 'default' },
        ],
        render: function (s) {
          var sets = {
            '2': [{ label: '浅色', value: 'light' }, { label: '深色', value: 'dark' }],
            '3': [{ label: '全部', value: 'all' }, { label: '进行中', value: 'doing' }, { label: '已完成', value: 'done' }],
            '4': [{ label: '日', value: 'day' }, { label: '周', value: 'week' }, { label: '月', value: 'month' }, { label: '年', value: 'year' }],
            '5': [{ label: '首页', value: 'home' }, { label: '发现', value: 'explore' }, { label: '动态', value: 'feed' }, { label: '消息', value: 'chat' }, { label: '我', value: 'me' }],
          };
          var items = sets[s.count];
          var cls = 'cell-segmented' + (s.size === 'small' ? ' cell-segmented--small' : '') + (s.disabled === '1' ? ' is-disabled' : '');
          var n = items.length;
          var w = (100 / n).toFixed(4);
          return '<div class="demo-row" style="justify-content:center;width:100%">' +
            '<div class="' + cls + '" data-segmented data-count="' + n + '" data-active="0">' +
            '<div class="cell-segmented__track">' +
            '<div class="cell-segmented__lens" style="left:0%;width:' + w + '%"></div>' +
            items.map(function (it, i) {
              return '<div class="cell-segmented__item' + (i === 0 ? ' is-active' : '') + '" data-seg-index="' + i + '"><span class="cell-segmented__label">' + H.esc(it.label) + '</span></div>';
            }).join('') +
            '</div></div></div>';
        },
        wxml: function (s) {
          var a = ['items="{{items}}"', 'value="{{value}}"'];
          if (s.size === 'small') a.push('size="small"');
          if (s.disabled === '1') a.push('disabled');
          a.push('bind:change="onChange"');
          return '<c-segmented ' + a.join(' ') + ' />';
        },
        js: function (s) {
          var sets = {
            '2': "[{ label: '浅色', value: 'light' }, { label: '深色', value: 'dark' }]",
            '3': "[{ label: '全部', value: 'all' }, { label: '进行中', value: 'doing' }, { label: '已完成', value: 'done' }]",
            '4': "[{ label: '日', value: 'day' }, { label: '周', value: 'week' }, { label: '月', value: 'month' }, { label: '年', value: 'year' }]",
            '5': "[{ label: '首页', value: 'home' }, { label: '发现', value: 'explore' }, { label: '动态', value: 'feed' }, { label: '消息', value: 'chat' }, { label: '我', value: 'me' }]",
          };
          return 'Page({\n  data: {\n    items: ' + sets[s.count] + ",\n    value: 'all',\n  },\n  onChange(e) {\n    // 拖动过程中每跨过一段就会实时触发\n    this.setData({ value: e.detail.value });\n  },\n});";
        },
      },
      {
        title: '小尺寸与禁用',
        desc: 'small 尺寸（28px 段高）适合紧凑工具栏；整组禁用时透镜与文字一起降低透明度。',
        center: true,
        render: function () {
          return '<div class="demo-col" style="align-items:center;gap:16px">' +
            '<div class="cell-segmented cell-segmented--small" data-segmented data-count="3" data-active="1"><div class="cell-segmented__track"><div class="cell-segmented__lens" style="left:33.3333%;width:33.3333%"></div>' +
            '<div class="cell-segmented__item" data-seg-index="0"><span class="cell-segmented__label">日</span></div>' +
            '<div class="cell-segmented__item is-active" data-seg-index="1"><span class="cell-segmented__label">周</span></div>' +
            '<div class="cell-segmented__item" data-seg-index="2"><span class="cell-segmented__label">月</span></div></div></div>' +
            '<div class="cell-segmented is-disabled" data-segmented data-count="3" data-active="0"><div class="cell-segmented__track"><div class="cell-segmented__lens" style="left:0%;width:33.3333%"></div>' +
            '<div class="cell-segmented__item is-active" data-seg-index="0"><span class="cell-segmented__label">全部</span></div>' +
            '<div class="cell-segmented__item" data-seg-index="1"><span class="cell-segmented__label">进行中</span></div>' +
            '<div class="cell-segmented__item" data-seg-index="2"><span class="cell-segmented__label">已完成</span></div></div></div>' +
            '</div>';
        },
        wxml: function () {
          return '<c-segmented size="small" items="{{items}}" value="{{value}}" bind:change="onChange" />\n<c-segmented disabled items="{{items}}" value="all" />';
        },
      },
    ],
    api: {
      props: [
        ['items', 'string[] | { label, value?, icon?, disabled? }[]', '[]', '选项列表（等分宽度）'],
        ['value', 'string | number', "''", '当前选中值（受控）'],
        ['disabled', 'boolean', 'false', '整组禁用'],
        ['size', "'default' | 'small'", 'default', '段高 36 / 28px'],
      ],
      events: [['change', '{ value, index }', '选中变化（点击，或拖动跨段时实时触发）']],
      slots: [],
    },
  });

  define({
    id: 'switch', name: 'Switch', cn: '开关', cat: 'form', doc: 'docs/components/form.md',
    summary: 'iOS 风格玻璃开关：两种尺寸，按压时滑块拉伸，支持自定义开启颜色与禁用。',
    demos: [
      {
        title: '开关',
        desc: '预览中点击开关可切换状态。',
        center: true,
        controls: [
          { key: 'size', label: '尺寸', options: [['default', '默认'], ['small', '小']], default: 'default' },
          { key: 'on', label: '状态', options: [['1', '开'], ['', '关']], default: '1' },
          { key: 'color', label: '开启颜色', options: [['', '默认绿'], ['#0A84FF', '蓝'], ['#FF9F0A', '橙']], default: '' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return H.switchEl({ size: s.size, on: s.on === '1', color: s.color || undefined, disabled: s.disabled === '1' });
        },
        wxml: function (s) {
          var a = ['checked="{{checked}}"'];
          if (s.size === 'small') a.push('size="small"');
          if (s.color) a.push('active-color="' + s.color + '"');
          if (s.disabled === '1') a.push('disabled');
          a.push('bind:change="onChange"');
          return '<c-switch ' + a.join(' ') + ' />';
        },
        js: function () {
          return "Page({\n  data: { checked: true },\n  onChange(e) {\n    this.setData({ checked: e.detail.value });\n  },\n});";
        },
      },
      {
        title: '全部形态',
        render: function () {
          return '<div class="demo-box demo-col" style="width:100%;max-width:330px">' +
            '<div class="demo-row demo-between"><span class="demo-muted">开启</span>' + H.switchEl({ on: true }) + '</div>' +
            '<div class="demo-row demo-between"><span class="demo-muted">关闭</span>' + H.switchEl({ on: false }) + '</div>' +
            '<div class="demo-row demo-between"><span class="demo-muted">小尺寸</span>' + H.switchEl({ on: true, size: 'small' }) + '</div>' +
            '<div class="demo-row demo-between"><span class="demo-muted">自定义颜色</span>' + H.switchEl({ on: true, color: '#0A84FF' }) + '</div>' +
            '<div class="demo-row demo-between"><span class="demo-muted">禁用</span>' + H.switchEl({ on: true, disabled: true }) + '</div>' +
            '</div>';
        },
        wxml: function () {
          return '<c-switch checked="{{true}}" />\n<c-switch checked="{{false}}" />\n<c-switch size="small" checked="{{true}}" />\n<c-switch checked="{{true}}" active-color="#0A84FF" />\n<c-switch checked="{{true}}" disabled />';
        },
      },
    ],
    api: {
      props: [
        ['checked', 'boolean', 'false', '是否开启（受控）'],
        ['size', "'default' | 'small'", 'default', '56×32 / 44×26px'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['activeColor', 'string', '—', '自定义开启颜色'],
      ],
      events: [['change', '{ value }', '开关切换']],
      slots: [],
    },
  });

  define({
    id: 'slider', name: 'Slider', cn: '滑块', cat: 'form', doc: 'docs/components/form.md',
    summary: '中性半透明轨道 + 实心强调色填充 + 静止纯白圆钮；按住 / 拖动时圆钮弹起为液滴透镜（按压折射加深、速度拉伸成水滴形、径向光池）。传入背景图 src 后升级为真 WebGL 液态玻璃滑块。',
    demos: [
      {
        title: 'CSS 玻璃滑块',
        desc: '在预览中按住滑块或点击轨道拖动，松手触发 change。',
        controls: [
          { key: 'range', label: '范围', options: [['0-100', '0 ~ 100'], ['0-10', '0 ~ 10'], ['10-30', '10 ~ 30']], default: '0-100' },
          { key: 'step', label: '步长', options: [['1', '1'], ['5', '5'], ['10', '10']], default: '5' },
          { key: 'showValue', label: '显示数值', options: [['', '否'], ['1', '是']], default: '1' },
          { key: 'color', label: '强调色', options: [['', '默认蓝'], ['#34C759', '绿'], ['#7C5CFF', '紫']], default: '' },
          { key: 'disabled', label: '禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          var parts = s.range.split('-');
          var min = Number(parts[0]), max = Number(parts[1]);
          var start = min + Math.round(((max - min) * 0.4) / Number(s.step)) * Number(s.step);
          return '<div style="width:100%;max-width:330px">' + H.sliderEl({
            value: start, min: min, max: max, step: Number(s.step),
            showValue: s.showValue === '1', color: s.color || undefined, disabled: s.disabled === '1',
          }) + '</div>';
        },
        wxml: function (s) {
          var parts = s.range.split('-');
          var a = ['value="{{value}}"', 'min="' + parts[0] + '"', 'max="' + parts[1] + '"', 'step="' + s.step + '"'];
          if (s.showValue === '1') a.push('show-value');
          if (s.color) a.push('active-color="' + s.color + '"');
          if (s.disabled === '1') a.push('disabled');
          a.push('bind:input="onInput"', 'bind:change="onChange"');
          return '<c-slider ' + a.join(' ') + ' />';
        },
        js: function () {
          return "Page({\n  data: { value: 40 },\n  onInput(e) {\n    // 拖动过程中持续触发（可实时绑定显示）\n    this.setData({ value: e.detail.value });\n  },\n  onChange(e) {\n    // 松手时触发\n    this.setData({ value: e.detail.value });\n  },\n});";
        },
      },
      {
        title: 'WebGL 液态玻璃滑块（真折射）',
        desc: '传入 src（与页面全屏背景图一致）即启用 SliderRenderer：静止为纯白圆钮，按住 / 拖动时弹起为透明玻璃透镜，放大并折射下方轨道与雪山湖面。下方为真实运行的引擎。',
        frame: 'plain',
        render: function () {
          return '<div class="glass-live-slot" data-glass-stage="full"></div>';
        },
        wxml: function () {
          return '<!-- 页面：全屏背景图 + disableScroll: true -->\n<image class="glass-bg" src="/assets/bg-scene.jpg" mode="scaleToFill" />\n\n<c-slider\n  src="/assets/bg-scene.jpg"\n  value="{{brightness}}"\n  min="0"\n  max="100"\n  step="5"\n  theme="dark"\n  bind:input="onInput"\n  bind:change="onChange"\n/>';
        },
        js: function () {
          return "Page({\n  data: { brightness: 60 },\n  onInput(e) {\n    this.setData({ brightness: e.detail.value });\n  },\n  onChange(e) {\n    this.setData({ brightness: e.detail.value });\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['value', 'number', '0', '当前值（受控）'],
        ['min', 'number', '0', '最小值'],
        ['max', 'number', '100', '最大值'],
        ['step', 'number', '1', '步长'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['showValue', 'boolean', 'false', '右侧显示当前数值'],
        ['activeColor', 'string', '—', '强调色（填充 / WebGL 填充着色；默认 iOS 蓝 #007AFF / #0A84FF）'],
        ['src', 'string', '—', '背景图地址：传入后启用 WebGL 液态玻璃滑块'],
        ['fallback', 'boolean', 'true', 'WebGL 失败时自动降级为 CSS 玻璃滑块'],
        ['theme', "'light' | 'dark'", 'light', 'WebGL 模式主题'],
      ],
      events: [
        ['input', '{ value }', '拖动过程中持续触发'],
        ['change', '{ value }', '松手时触发'],
        ['ready', '—', 'WebGL 渲染器就绪'],
        ['error', '{ message }', 'WebGL 初始化失败（已自动降级）'],
      ],
      slots: [],
    },
  });

  define({
    id: 'checkbox', name: 'Checkbox', cn: '复选框', cat: 'form', doc: 'docs/components/form.md',
    summary: '复选框与复选框组（c-checkbox / c-checkbox-group）：方形或圆形勾选框，支持独立受控 checked 与分组受控 value 数组。',
    demos: [
      {
        title: '复选框组',
        desc: '在预览中点击选项可多选。',
        controls: [
          { key: 'shape', label: '形状', options: [['square', '方形'], ['round', '圆形']], default: 'square' },
          { key: 'disabled', label: '组禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          var shape = s.shape === 'round' ? 'round' : 'square';
          return '<div class="demo-box" style="width:100%">' +
            H.checkboxGroup(
              H.checkboxEl('阅读', { checked: true, shape: shape }) +
              H.checkboxEl('音乐', { checked: true, shape: shape }) +
              H.checkboxEl('旅行', { shape: shape, disabled: s.disabled === '1' }) +
              H.checkboxEl('摄影', { shape: shape, disabled: s.disabled === '1' }) +
              H.checkboxEl('游戏（禁用）', { shape: shape, disabled: true })
            ) +
            '<div class="demo-muted demo-mt-8">已选：阅读、音乐</div>' +
            '</div>';
        },
        wxml: function (s) {
          var shape = s.shape === 'round' ? ' shape="round"' : '';
          return '<c-checkbox-group value="{{hobbies}}" bind:change="onChange">\n' +
            '  <c-checkbox value="reading" label="阅读"' + shape + ' />\n' +
            '  <c-checkbox value="music" label="音乐"' + shape + ' />\n' +
            '  <c-checkbox value="travel" label="旅行"' + shape + ' />\n' +
            '  <c-checkbox value="photo" label="摄影"' + shape + ' />\n' +
            '  <c-checkbox value="game" label="游戏" disabled />\n' +
            '</c-checkbox-group>';
        },
        js: function (s) {
          return 'Page({\n  data: { hobbies: [\'reading\', \'music\'] },\n  onChange(e) {\n    this.setData({ hobbies: e.detail.value });\n  },\n});';
        },
      },
      {
        title: '独立使用与形态',
        desc: '独立使用时通过 checked 受控，抛出 change { checked }。',
        render: function () {
          return '<div class="demo-box demo-col" style="width:100%">' +
            '<div class="demo-row">' + H.checkboxEl('已选中', { checked: true }) + H.checkboxEl('未选中') + H.checkboxEl('禁用', { disabled: true }) + '</div>' +
            '<div class="demo-row">' + H.checkboxEl('圆形已选', { checked: true, shape: 'round' }) + H.checkboxEl('圆形未选', { shape: 'round' }) + H.checkboxEl('圆形禁用', { shape: 'round', disabled: true }) + '</div>' +
            '</div>';
        },
        wxml: function () {
          return '<c-checkbox checked="{{true}}" label="已选中" />\n<c-checkbox checked="{{false}}" label="未选中" />\n<c-checkbox disabled label="禁用" />\n<c-checkbox checked="{{true}}" shape="round" label="圆形已选" />';
        },
      },
    ],
    api: {
      props: [
        ['value', 'string | number', "''", '选项值（分组内用于匹配数组）'],
        ['checked', 'boolean', 'false', '是否选中（独立使用时受控）'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['label', 'string', '—', '选项文字（也可用默认插槽）'],
        ['shape', "'square' | 'round'", 'square', '勾选框形状'],
      ],
      events: [
        ['change', '{ checked, value }', '独立使用时切换'],
        ['click', '—', '点击'],
      ],
      slots: [['default', '自定义选项内容']],
      extra: [
        {
          title: 'c-checkbox-group 复选框组',
          columns: ['属性 / 事件', '类型', '默认值', '说明'],
          rows: [
            ['value', 'array', '[]', '选中值数组（受控）'],
            ['disabled', 'boolean', 'false', '禁用整个分组'],
            ['change', 'event', '—', '{ value } 选中值数组变化'],
            ['default 插槽', '—', '—', '放置 c-checkbox'],
          ],
        },
      ],
    },
  });

  define({
    id: 'radio', name: 'Radio', cn: '单选框', cat: 'form', doc: 'docs/components/form.md',
    summary: '单选框与单选框组（c-radio / c-radio-group）：同一分组内互斥选中，支持禁用与自定义内容插槽。',
    demos: [
      {
        title: '单选框组',
        desc: '在预览中点击切换选中项。',
        controls: [
          { key: 'value', label: '默认选中', options: [['junior', '初级'], ['mid', '中级'], ['senior', '高级']], default: 'mid' },
          { key: 'disabled', label: '组禁用', options: [['', '否'], ['1', '是']], default: '' },
        ],
        render: function (s) {
          return '<div class="demo-box" style="width:100%">' +
            H.radioGroup(
              H.radioEl('初级', { checked: s.value === 'junior', disabled: s.disabled === '1' }) +
              H.radioEl('中级', { checked: s.value === 'mid', disabled: s.disabled === '1' }) +
              H.radioEl('高级', { checked: s.value === 'senior', disabled: s.disabled === '1' }) +
              H.radioEl('专家（禁用）', { disabled: true })
            ) +
            '<div class="demo-muted demo-mt-8">当前：' + s.value + '</div>' +
            '</div>';
        },
        wxml: function (s) {
          return '<c-radio-group value="{{level}}" bind:change="onChange">\n' +
            '  <c-radio value="junior" label="初级" />\n' +
            '  <c-radio value="mid" label="中级" />\n' +
            '  <c-radio value="senior" label="高级" />\n' +
            '  <c-radio value="expert" label="专家" disabled />\n' +
            '</c-radio-group>';
        },
        js: function (s) {
          return "Page({\n  data: { level: '" + s.value + "' },\n  onChange(e) {\n    this.setData({ level: e.detail.value });\n  },\n});";
        },
      },
    ],
    api: {
      props: [
        ['value', 'string | number', "''", '选项值（分组内用于匹配）'],
        ['checked', 'boolean', 'false', '是否选中（独立使用时受控）'],
        ['disabled', 'boolean', 'false', '禁用'],
        ['label', 'string', '—', '选项文字（也可用默认插槽）'],
      ],
      events: [
        ['change', '{ checked, value }', '独立使用时切换'],
        ['click', '—', '点击'],
      ],
      slots: [['default', '自定义选项内容']],
      extra: [
        {
          title: 'c-radio-group 单选框组',
          columns: ['属性 / 事件', '类型', '默认值', '说明'],
          rows: [
            ['value', 'string | number', "''", '当前选中值（受控）'],
            ['disabled', 'boolean', 'false', '禁用整个分组'],
            ['change', 'event', '—', '{ value } 选中值变化'],
            ['default 插槽', '—', '—', '放置 c-radio'],
          ],
        },
      ],
    },
  });

  define({
    id: 'form', name: 'Form', cn: '表单', cat: 'form', doc: 'docs/components/form.md',
    summary: '表单容器与表单项（c-form / c-form-item）：model + rules 统一校验，支持必填、长度、正则规则与错误提示；可通过 selectComponent 调用 validate / clearValidate。',
    demos: [
      {
        title: '表单与校验',
        desc: '切换标签位置与错误态查看布局；校验规则由 c-form 统一管理。',
        controls: [
          { key: 'pos', label: '标签位置', options: [['left', '左'], ['right', '右'], ['top', '顶部']], default: 'left' },
          { key: 'error', label: '错误提示', options: [['', '隐藏'], ['1', '显示']], default: '1' },
        ],
        render: function (s) {
          var pos = s.pos;
          var w = '76px';
          var err = s.error === '1';
          return '<div class="demo-box" style="width:100%">' +
            H.formEl({ labelPosition: pos },
              H.formItemEl({ label: '姓名', required: true, pos: pos, width: w }, H.inputEl({ value: '陈晓', placeholder: '请输入姓名', clearable: true })) +
              H.formItemEl({ label: '手机号', required: true, pos: pos, width: w, error: err ? '手机号格式不正确' : '' }, H.inputEl({ value: '1380013', placeholder: '请输入手机号', clearable: true })) +
              H.formItemEl({ label: '邮箱', pos: pos, width: w }, H.inputEl({ placeholder: '选填', clearable: true })) +
              H.formItemEl({ label: '密码', required: true, pos: pos, width: w }, H.inputEl({ type: 'password', placeholder: '至少 6 位' }))
            ) +
            '<div class="demo-row demo-mt-12">' + H.btn('提交校验', { type: 'primary' }) + H.btn('清除校验') + '</div>' +
            '</div>';
        },
        wxml: function (s) {
          return '<c-form id="form" model="{{model}}" rules="{{rules}}" label-width="76px" label-position="' + s.pos + '">\n' +
            '  <c-form-item label="姓名" prop="name">\n' +
            '    <c-input value="{{model.name}}" placeholder="请输入姓名" clearable data-field="name" bind:input="onFieldInput" />\n' +
            '  </c-form-item>\n' +
            '  <c-form-item label="手机号" prop="phone">\n' +
            '    <c-input value="{{model.phone}}" type="number" maxlength="{{11}}" placeholder="请输入手机号" clearable data-field="phone" bind:input="onFieldInput" />\n' +
            '  </c-form-item>\n' +
            '  <c-form-item label="邮箱" prop="email">\n' +
            '    <c-input value="{{model.email}}" placeholder="选填" clearable data-field="email" bind:input="onFieldInput" />\n' +
            '  </c-form-item>\n' +
            '  <c-form-item label="密码" prop="pwd">\n' +
            '    <c-input value="{{model.pwd}}" type="password" placeholder="至少 6 位" data-field="pwd" bind:input="onFieldInput" />\n' +
            '  </c-form-item>\n' +
            '</c-form>\n' +
            '<c-button type="primary" bind:click="onSubmit">提交校验</c-button>\n' +
            '<c-button bind:click="onClear">清除校验</c-button>';
        },
        js: function () {
          return "Page({\n  data: {\n    model: { name: '陈晓', phone: '', email: '', pwd: '' },\n" +
            "    rules: {\n" +
            "      name: [\n" +
            "        { required: true, message: '请输入姓名' },\n" +
            "        { min: 2, max: 12, message: '姓名长度 2-12 个字符' },\n" +
            "      ],\n" +
            "      phone: [\n" +
            "        { required: true, message: '请输入手机号' },\n" +
            "        { pattern: '^1\\\\d{10}$', message: '手机号格式不正确' },\n" +
            "      ],\n" +
            "      email: [{ pattern: '^[^@\\\\s]+@[^@\\\\s]+\\\\.[^@\\\\s]+$', message: '邮箱格式不正确' }],\n" +
            "      pwd: [\n" +
            "        { required: true, message: '请输入密码' },\n" +
            "        { min: 6, message: '密码至少 6 位' },\n" +
            "      ],\n" +
            '    },\n' +
            '  },\n' +
            '  onFieldInput(e) {\n' +
            '    const field = e.currentTarget.dataset.field;\n' +
            "    this.setData({ ['model.' + field]: e.detail.value });\n" +
            '  },\n' +
            '  onSubmit() {\n' +
            "    this.selectComponent('#form').validate((valid, errors) => {\n" +
            "      if (valid) wx.showToast({ title: '校验通过', icon: 'none' });\n" +
            '    });\n' +
            '  },\n' +
            '  onClear() {\n' +
            "    this.selectComponent('#form').clearValidate();\n" +
            '  },\n' +
            '});';
        },
      },
    ],
    api: {
      props: [
        ['model', 'object', '{}', '表单数据对象'],
        ['rules', 'object', '{}', '校验规则：{ 字段: [{ required, message, pattern, min, max, len }] }'],
        ['labelWidth', 'string', '84px', '标签宽度（labelPosition=top 时无效）'],
        ['labelPosition', "'left' | 'right' | 'top'", 'left', '标签位置'],
        ['showMessage', 'boolean', 'true', '是否显示校验错误文字'],
      ],
      events: [],
      slots: [['default', '放置 c-form-item']],
      extra: [
        {
          title: 'c-form-item 表单项',
          columns: ['属性', '类型', '默认值', '说明'],
          rows: [
            ['prop', 'string', '—', '字段名（支持 a.b 路径）'],
            ['label', 'string', '—', '标签文字'],
            ['rules', 'array', '[]', '本字段专属规则（与父表单 rules[prop] 合并）'],
            ['required', 'boolean', 'false', '必填星号（rules 含 required 时自动显示）'],
            ['labelWidth', 'string', '—', '覆盖父表单的 labelWidth'],
            ['labelPosition', "'left' | 'right' | 'top'", '—', '覆盖父表单的 labelPosition'],
            ['label 插槽', '—', '—', '自定义标签'],
          ],
        },
      ],
      methods: [
        ['validate(callback)', '(valid, errors) => void', '校验整个表单，返回是否通过及错误对象'],
        ['clearValidate(props?)', 'void', '清除校验错误（不传 props 清除全部）'],
        ['validateField(prop, callback)', '(valid, message) => void', '校验单个字段'],
      ],
    },
  });
})();
