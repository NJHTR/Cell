/* Cell UI 展示站 · 数据核心：注册表 + HTML 构建器（与 WXML 结构一一对应） */
(function () {
  window.CELL = {
    version: '0.10.0',
    categories: [
      { id: 'basic', name: '基础', en: 'Basic', desc: '图标、按钮、分割线、单元格', count: 5, components: ['icon', 'button', 'divider', 'cell'] },
      { id: 'form', name: '表单输入', en: 'Form', desc: '输入、选择、滑动、开关、校验', count: 15, components: ['input', 'textarea', 'code-input', 'search-bar', 'stepper', 'select', 'segmented', 'switch', 'slider', 'checkbox', 'radio', 'form'] },
      { id: 'data', name: '数据展示', en: 'Data', desc: '卡片、表格、标签、徽标、头像、进度、代码块', count: 7, components: ['card', 'table', 'tag', 'badge', 'avatar', 'progress', 'code-block'] },
      { id: 'feedback', name: '反馈', en: 'Feedback', desc: '弹窗、弹出层、抽屉、动作面板、提示条、轻提示、加载', count: 7, components: ['dialog', 'popup', 'drawer', 'action-sheet', 'alert', 'toast', 'loading'] },
      { id: 'navigation', name: '导航', en: 'Navigation', desc: '顶部导航、标签页、菜单、面包屑、底部标签栏', count: 5, components: ['nav-bar', 'tabs', 'menu', 'breadcrumb', 'tab-bar'] },
      { id: 'glass', name: '液态玻璃', en: 'Liquid Glass', desc: 'WebGL 真折射玻璃引擎', count: 1, components: ['liquid-glass', 'glass-guide'] },
    ],
    components: {},
  };
  window.defineComponent = function (def) {
    window.CELL.components[def.id] = def;
  };

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function attrs(s) {
    return String(s || '').replace(/"/g, '&quot;');
  }

  function ic(name, cls) {
    return '<div class="cell-ic cell-ic--' + name + (cls ? ' ' + cls : '') + '"></div>';
  }

  function iconEl(o) {
    o = o || {};
    var size = o.size === undefined ? 20 : o.size;
    var px = typeof size === 'number' ? size + 'px' : String(size);
    var style = 'width:' + px + ';height:' + px + ';' + (o.color ? 'color:' + o.color + ';' : '');
    return '<div class="cell-icon cell-ic cell-ic--' + o.name + (o.spin ? ' is-spin' : '') + '" style="' + style + '"></div>';
  }

  function btn(text, o) {
    o = o || {};
    var cls = ['cell-btn', 'cell-btn--' + (o.type || 'default'), 'cell-btn--' + (o.size || 'default'),
      o.round ? 'is-round' : '', o.plain ? 'is-plain' : '', o.block ? 'is-block' : '',
      o.circle ? 'is-circle' : '', o.disabled ? 'is-disabled' : '', o.loading ? 'is-loading' : '', o.cls || '']
      .filter(Boolean).join(' ');
    var lead = o.loading
      ? '<div class="cell-btn__spinner"></div>'
      : o.icon ? ic(o.icon, 'cell-btn__icon') : '';
    var inner = lead + (o.circle ? '' : '<div class="cell-btn__text">' + esc(text) + '</div>');
    if (o.href) {
      return '<a class="' + cls + '" href="' + attrs(o.href) + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + inner + '</a>';
    }
    var extra = (o.attrs ? ' ' + o.attrs : '') + ' role="button"';
    return '<div class="' + cls + '"' + extra + '>' + inner + '</div>';
  }

  function divider(o) {
    o = o || {};
    var pos = o.position || o.contentPosition || 'center';
    var dashed = o.dashed ? ' is-dashed' : '';
    var line = '<div class="cell-divider__line' + dashed + '"></div>';
    var inner = o.text
      ? line + '<span class="cell-divider__text">' + esc(o.text) + '</span>' + line
      : line;
    return '<div class="cell-divider cell-divider--' + pos + '" style="padding:0 ' + (o.inset || 0) + 'px;">' + inner + '</div>';
  }

  function cell(o) {
    o = o || {};
    var cls = ['cell-cell', o.border !== false ? 'has-border' : '',
      o.clickable && !o.disabled ? 'is-clickable' : '', o.disabled ? 'is-disabled' : '',
      o.center !== false ? 'is-center' : ''].filter(Boolean).join(' ');
    return '<div class="' + cls + '">' +
      (o.icon ? ic(o.icon, 'cell-cell__icon') : '') +
      (o.status && o.status !== 'none' ? '<div class="cell-cell__tri cell-cell__tri--' + o.status + '"></div>' : '') +
      '<div class="cell-cell__main"><div class="cell-cell__title"><span class="cell-cell__title-text">' + esc(o.title || '') + '</span></div>' +
      (o.label ? '<div class="cell-cell__label">' + esc(o.label) + '</div>' : '') +
      '</div>' +
      '<div class="cell-cell__value cell-cell__value--' + (o.tone || 'none') + '">' +
      (o.value ? '<span class="cell-cell__value-text">' + esc(o.value) + '</span>' : '') +
      (o.arrow ? ic('chev', 'cell-cell__arrow') : '') +
      '</div></div>';
  }

  function cellGroup(title, inner) {
    return '<div class="cell-cell-group">' +
      (title ? '<div class="cell-cell-group__title"><span>' + esc(title) + '</span></div>' : '') +
      '<div class="cell-cell-group__body">' + inner + '</div></div>';
  }

  function tag(text, o) {
    o = o || {};
    var cls = ['cell-tag', 'cell-tag--' + (o.type || 'primary'), 'cell-tag--' + (o.effect || 'light'),
      'cell-tag--' + (o.size || 'default'), o.round ? 'is-round' : ''].join(' ');
    return '<div class="' + cls + '">' +
      (text ? '<span class="cell-tag__text">' + esc(text) + '</span>' : '') +
      (o.closable ? ic('close', 'cell-tag__close') : '') + '</div>';
  }

  function badge(o, inner) {
    o = o || {};
    var max = o.max === undefined ? 99 : Number(o.max);
    var show = !!o.dot;
    var text = o.value;
    if (!o.dot && text !== '' && text !== null && text !== undefined) {
      if (typeof text === 'number') {
        show = text > 0 || !!o.showZero;
        if (text > max) text = max + '+';
      } else {
        show = true;
      }
    }
    return '<div class="cell-badge">' + (inner || '') +
      (show ? '<div class="cell-badge__tag' + (o.dot ? ' is-dot' : '') + '"' + (o.color ? ' style="background:' + o.color + ';"' : '') + '>' + (o.dot ? '' : esc(text)) + '</div>' : '') +
      '</div>';
  }

  function avatar(o) {
    o = o || {};
    var size = Number(o.size) > 0 ? Number(o.size) : 40;
    var radius = o.shape === 'square' ? '10px' : '50%';
    var style = 'width:' + size + 'px;height:' + size + 'px;border-radius:' + radius + ';' +
      (o.bg ? 'background:' + o.bg + ';' : '') + (o.color ? 'color:' + o.color + ';' : '');
    var inner = '';
    if (o.icon) {
      var is = Math.round(size * 0.5);
      inner = '<div class="cell-ic cell-ic--' + o.icon + ' cell-avatar__icon" style="width:' + is + 'px;height:' + is + 'px"></div>';
    } else if (o.text) {
      inner = '<span class="cell-avatar__text" style="font-size:' + Math.round(size * 0.42) + 'px">' + esc(o.text) + '</span>';
    }
    return '<div class="cell-avatar" style="' + style + '">' + inner + '</div>';
  }

  function progress(o) {
    o = o || {};
    var p = Number(o.percentage) || 0;
    var stroke = Number(o.strokeWidth) || 8;
    return '<div class="cell-progress">' +
      '<div class="cell-progress__track" style="height:' + stroke + 'px;border-radius:' + stroke + 'px">' +
      '<div class="cell-progress__inner cell-progress__inner--' + (o.status || 'normal') + '" style="width:' + p + '%;' + (o.color ? 'background:' + o.color + ';' : '') + '"></div></div>' +
      (o.showText === false ? '' : '<span class="cell-progress__text">' + p + '%</span>') +
      '</div>';
  }

  function switchEl(o) {
    o = o || {};
    return '<div class="cell-switch cell-switch--' + (o.size || 'default') + ' ' + (o.on ? 'is-on' : '') + ' ' + (o.disabled ? 'is-disabled' : '') + '"' +
      (o.on && o.color ? ' style="background:' + o.color + ';"' : '') +
      ' role="switch" aria-checked="' + (!!o.on) + '"><div class="cell-switch__knob"></div></div>';
  }

  function sliderEl(o) {
    o = o || {};
    var min = o.min === undefined ? 0 : Number(o.min);
    var max = o.max === undefined ? 100 : Number(o.max);
    var step = Number(o.step) || 1;
    var val = Math.min(max, Math.max(min, Number(o.value) || 0));
    var percent = max > min ? ((val - min) / (max - min)) * 100 : 0;
    return '<div class="cell-slider ' + (o.disabled ? 'is-disabled' : '') + '" data-slider data-min="' + min + '" data-max="' + max + '" data-step="' + step + '"' +
      (o.style ? ' style="' + o.style + '"' : '') + '>' +
      '<div class="cell-slider__wrap">' +
      '<div class="cell-slider__track"><div class="cell-slider__fill" style="width:' + percent + '%;' + (o.color ? 'background:' + o.color + ';' : '') + '"></div></div>' +
      '<div class="cell-slider__thumb" style="left:calc(13px + (100% - 26px) * ' + (percent / 100) + ');"></div>' +
      '</div>' +
      (o.showValue ? '<span class="cell-slider__value">' + val + '</span>' : '') +
      '</div>';
  }

  function checkboxEl(label, o) {
    o = o || {};
    return '<div class="cell-checkbox ' + (o.checked ? 'is-checked' : '') + ' ' + (o.disabled ? 'is-disabled' : '') + '">' +
      '<div class="cell-checkbox__box cell-checkbox__box--' + (o.shape || 'square') + '">' + ic('check', 'cell-checkbox__mark') + '</div>' +
      (label ? '<div class="cell-checkbox__label">' + esc(label) + '</div>' : '') + '</div>';
  }
  function checkboxGroup(inner) {
    return '<div class="cell-checkbox-group">' + inner + '</div>';
  }

  function radioEl(label, o) {
    o = o || {};
    return '<div class="cell-radio ' + (o.checked ? 'is-checked' : '') + ' ' + (o.disabled ? 'is-disabled' : '') + '">' +
      '<div class="cell-radio__box"><div class="cell-radio__dot"></div></div>' +
      (label ? '<div class="cell-radio__label">' + esc(label) + '</div>' : '') + '</div>';
  }
  function radioGroup(inner) {
    return '<div class="cell-radio-group">' + inner + '</div>';
  }

  function inputEl(o) {
    o = o || {};
    var cls = ['cell-input', o.size === 'large' ? 'cell-input--large' : '', o.disabled ? 'is-disabled' : '',
      o.readonly ? 'is-readonly' : '', o.focused ? 'is-focus' : ''].filter(Boolean).join(' ');
    var type = o.type || 'text';
    var nativeType = type === 'password' ? 'password' : 'text';
    var mode = type === 'number' || type === 'digit' ? 'numeric' : 'text';
    return '<div class="' + cls + '">' +
      (o.prefix ? ic(o.prefix, 'cell-input__icon') : '') +
      '<input class="cell-input__inner cell-input__inner--' + (o.align || 'left') + '" type="' + nativeType + '" inputmode="' + mode + '" value="' + attrs(o.value || '') + '" placeholder="' + attrs(o.placeholder === undefined ? '请输入' : o.placeholder) + '"' + (o.disabled ? ' disabled' : '') + (o.readonly ? ' readonly' : '') + ' />' +
      (o.clearable ? ic('close', 'cell-input__clear') : '') +
      (o.suffix ? ic(o.suffix, 'cell-input__icon') : '') +
      '</div>';
  }

  function textareaEl(o) {
    o = o || {};
    var v = o.value || '';
    var max = o.maxlength === undefined ? 200 : o.maxlength;
    var count = max > 0 ? (v.length + '/' + max) : String(v.length);
    return '<div class="cell-textarea ' + (o.disabled ? 'is-disabled' : '') + ' ' + (o.readonly ? 'is-readonly' : '') + '"' + (o.autoHeight ? ' data-auto-height="1"' : '') + '>' +
      '<textarea class="cell-textarea__inner" placeholder="' + attrs(o.placeholder || '请输入') + '"' + (max > 0 ? ' maxlength="' + max + '"' : '') + (o.disabled ? ' disabled' : '') + (o.readonly ? ' readonly' : '') + ' style="' + (o.autoHeight ? '' : 'height:' + (o.height || '96px')) + '">' + esc(v) + '</textarea>' +
      (o.showCount ? '<div class="cell-textarea__count" data-max="' + max + '">' + count + '</div>' : '') +
      '</div>';
  }

  function codeBoxes(value, length, mask, disabled) {
    var v = String(value || '').slice(0, length);
    var activeIndex = !disabled && v.length < length ? v.length : -1;
    var out = '';
    for (var i = 0; i < length; i++) {
      var ch = v[i] || '';
      var filled = !!ch;
      var active = i === activeIndex;
      out += '<div class="cell-code__box' + (filled ? ' is-filled' : '') + (active ? ' is-active' : '') + '">' +
        (filled ? '<span class="cell-code__char">' + (mask ? '•' : esc(ch)) + '</span>' : active ? '<div class="cell-code__cursor"></div>' : '') +
        '</div>';
    }
    return out;
  }

  function codeInputEl(o) {
    o = o || {};
    var length = Number(o.length) || 6;
    var type = o.type || 'number';
    var v = String(o.value || '').slice(0, length);
    return '<div class="cell-code ' + (o.disabled ? 'is-disabled' : '') + '" data-code data-length="' + length + '" data-type="' + type + '" data-mask="' + (o.mask ? '1' : '0') + '">' +
      '<div class="cell-code__boxes">' + codeBoxes(v, length, o.mask, o.disabled) + '</div>' +
      '<input class="cell-code__input" value="' + attrs(v) + '" inputmode="' + (type === 'text' ? 'text' : 'numeric') + '" maxlength="' + length + '"' + (o.disabled ? ' disabled' : '') + ' />' +
      '</div>';
  }

  function searchEl(o) {
    o = o || {};
    return '<div class="cell-search ' + (o.focused ? 'is-focus ' : '') + (o.disabled ? 'is-disabled ' : '') + (o.readonly ? 'is-readonly ' : '') + (o.cls || '') + '">' +
      '<div class="cell-search__field">' +
      ic('search', 'cell-search__icon') +
      '<input class="cell-search__inner" value="' + attrs(o.value || '') + '" placeholder="' + attrs(o.placeholder || '搜索') + '"' + (o.disabled ? ' disabled' : '') + (o.readonly ? ' readonly' : '') + (o.inputAttrs ? ' ' + o.inputAttrs : '') + ' />' +
      (o.clearable ? ic('close', 'cell-search__clear') : '') +
      '</div>' +
      (o.showCancel ? '<div class="cell-search__cancel">' + esc(o.cancelText || '取消') + '</div>' : '') +
      '</div>';
  }

  function stepperEl(o) {
    o = o || {};
    var min = o.min === undefined ? 0 : Number(o.min);
    var max = o.max === undefined ? 99 : Number(o.max);
    var step = Number(o.step) || 1;
    var val = Math.min(max, Math.max(min, Number(o.value) || 0));
    var dis = !!o.disabled;
    return '<div class="cell-stepper ' + (dis ? 'is-disabled' : '') + '" data-stepper data-min="' + min + '" data-max="' + max + '" data-step="' + step + '">' +
      '<div class="cell-stepper__btn ' + (val <= min || dis ? 'is-disabled' : '') + '" data-op="minus" role="button">' + ic('minus', 'cell-stepper__ic') + '</div>' +
      '<span class="cell-stepper__value">' + val + '</span>' +
      '<div class="cell-stepper__btn ' + (val >= max || dis ? 'is-disabled' : '') + '" data-op="plus" role="button">' + ic('plus', 'cell-stepper__ic') + '</div>' +
      '</div>';
  }

  function selectEl(o) {
    o = o || {};
    var opts = (o.options || []).map(function (x) {
      return x && typeof x === 'object' ? x : { label: String(x), value: x };
    });
    var has = !!o.selectedLabel;
    var label = has ? o.selectedLabel : (o.placeholder || '请选择');
    var items = opts.map(function (op) {
      var sel = has && op.label === o.selectedLabel;
      return '<div class="cell-select__option ' + (op.disabled ? 'is-disabled' : '') + ' ' + (sel ? 'is-selected' : '') + '" data-option="' + attrs(op.label) + '">' +
        '<span class="cell-select__option-label">' + esc(op.label) + '</span>' + (sel ? ic('check', 'cell-select__check') : '') + '</div>';
    }).join('');
    return '<div class="select-demo" data-select-demo>' +
      '<div class="cell-select ' + (o.disabled ? 'is-disabled' : '') + '" data-select-trigger role="button">' +
      '<span class="cell-select__value ' + (has ? '' : 'is-placeholder') + '" data-select-label>' + esc(label) + '</span>' +
      '<div class="cell-ic cell-ic--arrow-down cell-select__caret" data-select-caret></div>' +
      '</div>' +
      '<div class="cell-select__overlay" data-select-overlay hidden>' +
      '<div class="cell-select__mask" data-select-close></div>' +
      '<div class="cell-select__panel">' +
      '<div class="cell-select__card">' +
      (o.title ? '<div class="cell-select__title">' + esc(o.title) + '</div>' : '') +
      '<div class="cell-select__list">' + items + '</div>' +
      '</div>' +
      '<div class="cell-select__cancel" data-select-close role="button">取消</div>' +
      '</div></div></div>';
  }

  function cardEl(o, inner) {
    o = o || {};
    var glass = o.glass || 'regular';
    var cls = ['cell-card', 'cell-card--' + glass, o.cls || ''];
    if (glass === 'none') {
      if (o.shadow) cls.push('cell-card--' + o.shadow);
      if (o.border !== false) cls.push('has-border');
    }
    var header = (o.title || o.extra)
      ? '<div class="cell-card__header">' + (o.title ? '<span class="cell-card__title">' + esc(o.title) + '</span>' : '') +
        '<div class="cell-card__extra">' + (o.extra ? '<span>' + esc(o.extra) + '</span>' : '') + '</div></div>'
      : '';
    return '<div class="' + cls.filter(Boolean).join(' ') + '"' + (o.attrs ? ' ' + o.attrs : '') + (o.radius ? ' style="border-radius:' + o.radius + 'px"' : '') + '>' +
      header + '<div class="cell-card__body"' + (o.padding ? ' style="padding:' + o.padding + '"' : '') + '>' + (inner || '') + '</div></div>';
  }

  function tabsEl(o) {
    o = o || {};
    var list = (o.tabs || []).map(function (t) {
      return t && typeof t === 'object' ? t : { label: String(t), value: t };
    });
    var activeIdx = o.activeIndex !== undefined ? o.activeIndex : 0;
    if (o.activeIndex === undefined && o.value !== undefined) {
      for (var i = 0; i < list.length; i++) {
        if ((list[i].value !== undefined ? list[i].value : list[i].label) === o.value) { activeIdx = i; break; }
      }
    }
    return '<div class="cell-tabs cell-tabs--' + (o.type || 'line') + ' ' + (o.scrollable ? 'is-scrollable ' : '') + (o.cls || '') + '" data-tabs' + (o.attrs ? ' ' + o.attrs : '') + '>' +
      '<div class="cell-tabs__scroll"><div class="cell-tabs__inner">' +
      '<div class="cell-tabs__indicator"></div>' +
      list.map(function (t, i) {
        var tVal = t.value !== undefined ? t.value : t.label;
        return '<div class="cell-tabs__item ' + (i === activeIdx ? 'is-active' : '') + '" data-tab-index="' + i + '" data-tab-value="' + attrs(tVal) + '">' +
          '<span class="cell-tabs__label">' + esc(t.label) + '</span>' +
          (t.badge ? '<span class="cell-tabs__badge">' + esc(t.badge) + '</span>' : '') + '</div>';
      }).join('') +
      '</div></div></div>';
  }

  function tabbarEl(o) {
    o = o || {};
    var items = o.items || [];
    var active = o.activeIndex !== undefined ? o.activeIndex : 0;
    return '<div class="cell-tab-bar" data-tabbar><div class="cell-tab-bar__css">' +
      items.map(function (it, i) {
        return '<div class="cell-tab-bar__item ' + (i === active ? 'is-active' : '') + '" data-tabbar-index="' + i + '">' +
          ic(it.icon, 'cell-tab-bar__ic') +
          '<span class="cell-tab-bar__label">' + esc(it.label) + '</span>' +
          (it.badge ? '<div class="cell-tab-bar__badge cell-tab-bar__badge--css">' + esc(it.badge) + '</div>' : '') +
          '</div>';
      }).join('') +
      '</div></div>';
  }

  function navBarEl(o) {
    o = o || {};
    var left = o.left === undefined ? 'back' : o.left;
    var border = o.border !== false;
    return '<div class="cell-nav-bar ' + (border ? 'has-border' : '') + '" style="padding-top:0;">' +
      '<div class="cell-nav-bar__inner" style="height:' + (o.height || 44) + 'px">' +
      '<div class="cell-nav-bar__left">' +
      (left !== 'none' ? '<div class="cell-nav-bar__btn" role="button">' + ic(left === 'menu' ? 'menu' : 'back', 'cell-nav-bar__icon') + '</div>' : '') +
      '</div>' +
      '<div class="cell-nav-bar__title"><span class="cell-nav-bar__title-text">' + esc(o.title || '') + '</span></div>' +
      '<div class="cell-nav-bar__right">' + (o.rightIcon ? btn('', { icon: o.rightIcon, circle: true, size: 'small' }) : '') + '</div>' +
      '</div>' + (border ? '<div class="cell-nav-bar__border"></div>' : '') + '</div>';
  }

  function dialogEl(o, inner) {
    o = o || {};
    var id = o.id || 'dlg';
    return '<div class="cell-dialog" id="' + id + '" data-overlay hidden>' +
      '<div class="cell-dialog__mask" data-close></div>' +
      '<div class="cell-dialog__panel" role="dialog">' +
      '<div class="cell-dialog__content">' +
      (o.title ? '<div class="cell-dialog__title">' + esc(o.title) + '</div>' : '') +
      '<div class="cell-dialog__body">' + (inner || '') + (o.content ? '<span class="cell-dialog__text">' + esc(o.content) + '</span>' : '') + '</div>' +
      '</div>' +
      '<div class="cell-dialog__footer">' +
      (o.showCancel !== false ? '<div class="cell-dialog__btn cell-dialog__btn--cancel" data-close role="button">' + esc(o.cancelText || '取消') + '</div>' : '') +
      '<div class="cell-dialog__btn cell-dialog__btn--confirm ' + (o.confirmDisabled ? 'is-disabled' : '') + '" data-close role="button">' + esc(o.confirmText || '确定') + '</div>' +
      '</div></div></div>';
  }

  function popupEl(o, inner) {
    o = o || {};
    var pos = o.position || 'bottom';
    var round = o.round !== false;
    return '<div class="cell-popup cell-popup--' + pos + ' ' + (round ? 'is-round' : '') + '" id="' + (o.id || 'popup') + '" data-overlay hidden>' +
      '<div class="cell-popup__mask" data-close></div>' +
      '<div class="cell-popup__panel">' +
      (round && pos === 'bottom' ? '<div class="cell-popup__grabber"></div>' : '') +
      (o.closeable ? '<div class="cell-popup__close" data-close role="button">' + ic('close', 'cell-popup__close-ic') + '</div>' : '') +
      '<div class="cell-popup__body ' + (pos === 'bottom' && o.safeArea !== false ? 'is-safe' : '') + '">' + (inner || '') + '</div>' +
      '</div></div>';
  }

  function drawerEl(o, inner, footer) {
    o = o || {};
    return '<div class="cell-drawer cell-drawer--' + (o.position || 'right') + '" id="' + (o.id || 'drawer') + '" data-overlay hidden>' +
      '<div class="cell-drawer__mask" data-close></div>' +
      '<div class="cell-drawer__panel" style="width:' + (o.width || '80%') + ';">' +
      '<div class="cell-drawer__header"><div class="cell-drawer__title-wrap">' +
      (o.title ? '<span class="cell-drawer__title">' + esc(o.title) + '</span>' : '') +
      '</div>' + (o.closeable !== false ? '<div class="cell-drawer__close" data-close role="button">' + ic('close', 'cell-drawer__close-ic') + '</div>' : '') + '</div>' +
      '<div class="cell-drawer__body">' + (inner || '') + '</div>' +
      '<div class="cell-drawer__footer">' + (footer || '') + '</div>' +
      '</div></div>';
  }

  function sheetEl(o) {
    o = o || {};
    return '<div class="cell-action-sheet" id="' + (o.id || 'sheet') + '" data-overlay hidden>' +
      '<div class="cell-action-sheet__mask" data-close></div>' +
      '<div class="cell-action-sheet__panel">' +
      '<div class="cell-action-sheet__card">' +
      (o.description ? '<div class="cell-action-sheet__desc">' + esc(o.description) + '</div>' : '') +
      (o.actions || []).map(function (a) {
        return '<div class="cell-action-sheet__item ' + (a.disabled ? 'is-disabled' : '') + '"' + (a.color ? ' style="color:' + a.color + ';"' : '') + ' data-close>' +
          '<span class="cell-action-sheet__name">' + esc(a.name) + '</span>' +
          (a.subname ? '<span class="cell-action-sheet__subname">' + esc(a.subname) + '</span>' : '') + '</div>';
      }).join('') +
      '</div>' +
      '<div class="cell-action-sheet__cancel" data-close role="button">' + esc(o.cancelText || '取消') + '</div>' +
      '</div></div>';
  }

  function alertEl(o) {
    o = o || {};
    var icons = { primary: 'info', success: 'check-circle', warning: 'alert', danger: 'alert' };
    var iconName = o.icon || icons[o.type || 'primary'] || 'info';
    return '<div class="cell-alert cell-alert--' + (o.type || 'primary') + '" role="alert">' +
      (o.showIcon === false ? '' : ic(iconName, 'cell-alert__icon')) +
      '<div class="cell-alert__body">' +
      (o.title ? '<span class="cell-alert__title">' + esc(o.title) + '</span>' : '') +
      (o.description ? '<span class="cell-alert__desc">' + esc(o.description) + '</span>' : '') +
      (o.inner || '') +
      '</div>' +
      (o.closable ? '<div class="cell-alert__close" data-alert-close role="button">' + ic('close', 'cell-alert__close-ic') + '</div>' : '') +
      '</div>';
  }

  function loadingEl(o) {
    o = o || {};
    var size = Number(o.size) || 20;
    var bw = o.borderWidth || Math.max(2, Math.round(size / 10));
    return '<div class="cell-loading ' + (o.vertical ? 'is-vertical' : '') + '"' + (o.color ? ' style="color:' + o.color + ';"' : '') + '>' +
      '<div class="cell-loading__spinner" style="width:' + size + 'px;height:' + size + 'px;border-width:' + bw + 'px;"></div>' +
      (o.text ? '<span class="cell-loading__text">' + esc(o.text) + '</span>' : '') +
      '</div>';
  }

  function toastHost() {
    return '<div class="cell-toast" data-toast-host hidden></div>';
  }

  function formEl(o, inner) {
    o = o || {};
    return '<div class="cell-form cell-form--' + (o.labelPosition || 'left') + '">' + (inner || '') + '</div>';
  }

  function formItemEl(o, inner) {
    o = o || {};
    var pos = o.pos || 'left';
    var labelStyle = pos === 'top' ? '' : ' style="width:' + (o.width || '84px') + '"';
    return '<div class="cell-form-item cell-form-item--' + pos + ' ' + (o.error ? 'is-error' : '') + '">' +
      (o.label ? '<div class="cell-form-item__label"' + labelStyle + '>' + (o.required ? '<span class="cell-form-item__req">*</span>' : '') + '<span class="cell-form-item__label-text">' + esc(o.label) + '</span></div>' : '') +
      '<div class="cell-form-item__content">' + (inner || '') + (o.error ? '<div class="cell-form-item__error">' + esc(o.error) + '</div>' : '') + '</div>' +
      '</div>';
  }

  function tableEl(o) {
    o = o || {};
    var columns = o.columns || [];
    var data = o.data || [];
    var cols = columns.map(function (c, i) {
      var align = c.align === 'center' || c.align === 'right' ? c.align : 'left';
      return {
        key: c.key || 'c' + i,
        title: c.title || '',
        align: align,
        ellipsis: !!c.ellipsis,
        style: c.width ? ('width:' + c.width + 'px;flex:none;') : ('flex:' + (c.flex || 1) + ';min-width:0;'),
      };
    });
    var head = '<div class="cell-table__row cell-table__row--header">' + cols.map(function (c) {
      return '<div class="cell-table__cell cell-table__cell--' + c.align + '" style="' + c.style + '"><span class="cell-table__text' + (c.ellipsis ? ' is-ellipsis' : '') + '">' + esc(c.title) + '</span></div>';
    }).join('') + '</div>';
    var body = data.length
      ? data.map(function (row, ri) {
          return '<div class="cell-table__row cell-table__row--body' + (o.striped && ri % 2 === 1 ? ' is-striped' : '') + '">' + cols.map(function (c) {
            var raw = row[c.key];
            var text = raw === null || raw === undefined ? '' : String(raw);
            return '<div class="cell-table__cell cell-table__cell--' + c.align + '" style="' + c.style + '"><span class="cell-table__text' + (c.ellipsis ? ' is-ellipsis' : '') + '">' + esc(text) + '</span></div>';
          }).join('') + '</div>';
        }).join('')
      : '<div class="cell-table__empty">' + esc(o.emptyText || '暂无数据') + '</div>';
    return '<div class="cell-table cell-table--' + (o.size || 'default') + ' ' + (o.border !== false ? 'is-border' : '') + '">' + head + body + '</div>';
  }

  function segmentedEl(o) {
    o = o || {};
    var options = o.options || [];
    var val = o.value;
    var idx = o.activeIndex !== undefined ? o.activeIndex : 0;
    if (o.activeIndex === undefined && val !== undefined) {
      options.forEach(function (opt, i) { if (String(opt[0]) === String(val)) idx = i; });
    }
    var count = options.length || 1;
    var w = 100 / count;
    var cls = ['cell-segmented', o.size === 'small' ? 'cell-segmented--small' : '', o.disabled ? 'is-disabled' : '', o.cls || ''].filter(Boolean).join(' ');
    return '<div class="' + cls + '" data-segmented data-count="' + count + '" data-active="' + idx + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' +
      '<div class="cell-segmented__track">' +
      '<div class="cell-segmented__lens" style="left:' + (idx * w).toFixed(4) + '%;width:' + w.toFixed(4) + '%"></div>' +
      options.map(function (opt, i) {
        var meta = opt[2] || {};
        var itemCls = 'cell-segmented__item' + (i === idx ? ' is-active' : '') + (meta.disabled ? ' is-disabled' : '');
        return '<div class="' + itemCls + '" data-seg-index="' + i + '" data-value="' + attrs(opt[0]) + '">' +
          (meta.icon ? ic(meta.icon, 'cell-segmented__icon') : '') +
          '<span class="cell-segmented__label">' + esc(opt[1]) + '</span></div>';
      }).join('') +
      '</div></div>';
  }

  function menuEl(o) {
    o = o || {};
    var items = (o.items || []).map(function (raw) {
      return raw && typeof raw === 'object' ? raw : { label: String(raw) };
    });
    var cur = -1;
    if (o.activeIndex !== undefined) cur = o.activeIndex;
    else {
      items.forEach(function (it, i) {
        var isGroup = !!(it.group || it.type === 'group');
        var val = it.value !== undefined && it.value !== null ? it.value : it.label;
        if (!isGroup && String(val) === String(o.value)) cur = i;
      });
    }
    var cls = ['cell-menu', 'cell-menu--' + (o.size || 'default'), o.disabled ? 'is-disabled' : '', o.cls || ''].filter(Boolean).join(' ');
    var html = '<div class="' + cls + '"' + (o.attrs ? ' ' + o.attrs : '') + '>';
    items.forEach(function (it, i) {
      if (it.group || it.type === 'group') {
        html += '<div class="cell-menu__group"><div class="cell-menu__group-label">' +
          (it.icon ? ic(it.icon, 'cell-menu__group-ic') : '') +
          '<span class="cell-menu__group-text">' + esc(it.label || '') + '</span></div>' +
          (it.extra !== undefined && it.extra !== '' && it.extra !== null ? '<span class="cell-menu__group-extra">' + esc(it.extra) + '</span>' : '') +
          '</div>';
        return;
      }
      var value = it.value !== undefined && it.value !== null ? it.value : (it.label || '');
      html += '<div class="cell-menu__item' + (i === cur ? ' is-active' : '') + (it.disabled ? ' is-disabled' : '') + '" data-menu-index="' + i + '" data-value="' + attrs(value) + '" role="menuitem">' +
        (it.icon ? ic(it.icon, 'cell-menu__icon') : '') +
        '<div class="cell-menu__main"><div class="cell-menu__row"><span class="cell-menu__label">' + esc(it.label || '') + '</span>' +
        (it.badge !== undefined && it.badge !== '' && it.badge !== null ? '<span class="cell-menu__badge">' + esc(it.badge) + '</span>' : '') +
        '</div>' +
        (it.desc ? '<span class="cell-menu__desc">' + esc(it.desc) + '</span>' : '') + '</div>' +
        (it.tag ? '<span class="cell-menu__tag">' + esc(it.tag) + '</span>' : '') +
        (it.extra !== undefined && it.extra !== '' && it.extra !== null ? '<span class="cell-menu__extra">' + esc(it.extra) + '</span>' : '') +
        '</div>';
    });
    if (!items.length) html += '<div class="cell-menu__empty">' + esc(o.emptyText || '暂无选项') + '</div>';
    return html + '</div>';
  }

  function breadcrumbEl(o) {
    o = o || {};
    var items = (o.items || []).map(function (raw) {
      return raw && typeof raw === 'object' ? raw : { label: String(raw) };
    });
    var sep = o.separator || '/';
    var html = '<div class="cell-breadcrumb cell-breadcrumb--' + (o.size || 'default') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs ? ' ' + o.attrs : '') + '>';
    items.forEach(function (it, i) {
      var last = i === items.length - 1;
      var inner = (it.icon ? ic(it.icon, 'cell-breadcrumb__icon') : '') +
        '<span class="cell-breadcrumb__label">' + esc(it.label || '') + '</span>';
      if (!last && it.href) {
        html += '<a class="cell-breadcrumb__item' + (it.disabled ? ' is-disabled' : '') + '" href="' + attrs(it.href) + '">' + inner + '</a>';
      } else {
        html += '<div class="cell-breadcrumb__item' + (last ? ' is-current' : '') + (it.disabled ? ' is-disabled' : '') + '"' +
          (!last ? ' data-crumb-index="' + i + '" role="link"' : '') + '>' + inner + '</div>';
      }
      if (!last) html += '<span class="cell-breadcrumb__sep">' + esc(sep) + '</span>';
    });
    return html + '</div>';
  }

  function codeBlockEl(o) {
    o = o || {};
    var copyable = o.copyable !== false;
    var head = '';
    if (o.title || o.lang || copyable) {
      head = '<div class="cell-code-block__head">' +
        '<div class="cell-code-block__title">' +
        (o.title ? ic('doc', 'cell-code-block__file-ic') + '<span class="cell-code-block__file">' + esc(o.title) + '</span>' : '') +
        (o.lang ? '<span class="cell-code-block__lang">' + esc(o.lang) + '</span>' : '') +
        '</div>' +
        (copyable ? '<button type="button" class="cell-code-block__copy" data-copy aria-label="复制代码"><span class="cell-code-block__copy-ic cell-ic cell-ic--copy"></span><span class="cell-code-block__copy-text">' + esc(o.copyText || '复制') + '</span></button>' : '') +
        '</div>';
    }
    return '<div class="cell-code-block' + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs ? ' ' + o.attrs : '') + '>' + head +
      '<pre class="cell-code-block__pre"><code class="cell-code-block__code">' + esc(o.code || '') + '</code></pre></div>';
  }

  /* 演示布局容器：使用真正的 c-card（glass=none）替代手写玻璃盒 */
  function box(inner, o) {
    o = o || {};
    var content = o.layout
      ? '<div class="' + o.layout + '"' + (o.layoutStyle ? ' style="' + o.layoutStyle + '"' : '') + '>' + inner + '</div>'
      : inner;
    return cardEl({ glass: 'none', padding: o.padding || '16px', attrs: o.attrs || '', cls: o.cls || '' }, content);
  }

  /* c-liquid-glass 的 CSS 降级形态（与 WXML 结构一致） */
  function liquidGlass(o) {
    o = o || {};
    var radius = Number(o.radius) || 24;
    return '<div class="cell-liquid-glass" style="width:100%;height:' + (o.height || '190px') + '">' +
      '<div class="cell-liquid-glass__fallback" style="border-radius:' + radius + 'px">' +
      '<div class="cell-liquid-glass__content"><div class="glass-card__inner">' + (o.inner || '') + '</div></div>' +
      '</div></div>';
  }

  function setSegmented(seg, index) {
    if (!seg) return;
    var items = seg.querySelectorAll('.cell-segmented__item');
    var count = Number(seg.dataset.count) || items.length || 1;
    items.forEach(function (it, i) { it.classList.toggle('is-active', i === index); });
    seg.dataset.active = String(index);
    var lens = seg.querySelector('.cell-segmented__lens');
    if (lens) {
      lens.style.left = (index * 100 / count).toFixed(4) + '%';
      lens.style.width = (100 / count).toFixed(4) + '%';
    }
  }

  window.H = {
    esc: esc,
    ic: ic,
    iconEl: iconEl,
    btn: btn,
    divider: divider,
    cell: cell,
    cellGroup: cellGroup,
    tag: tag,
    badge: badge,
    avatar: avatar,
    progress: progress,
    switchEl: switchEl,
    sliderEl: sliderEl,
    checkboxEl: checkboxEl,
    checkboxGroup: checkboxGroup,
    radioEl: radioEl,
    radioGroup: radioGroup,
    inputEl: inputEl,
    textareaEl: textareaEl,
    codeBoxes: codeBoxes,
    codeInputEl: codeInputEl,
    searchEl: searchEl,
    stepperEl: stepperEl,
    selectEl: selectEl,
    cardEl: cardEl,
    tabsEl: tabsEl,
    tabbarEl: tabbarEl,
    navBarEl: navBarEl,
    dialogEl: dialogEl,
    popupEl: popupEl,
    drawerEl: drawerEl,
    sheetEl: sheetEl,
    alertEl: alertEl,
    loadingEl: loadingEl,
    toastHost: toastHost,
    formEl: formEl,
    formItemEl: formItemEl,
    tableEl: tableEl,
    segmentedEl: segmentedEl,
    menuEl: menuEl,
    breadcrumbEl: breadcrumbEl,
    codeBlockEl: codeBlockEl,
    box: box,
    liquidGlass: liquidGlass,
    setSegmented: setSegmented,
  };
})();
