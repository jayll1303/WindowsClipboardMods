/* global ko, scalingAssets */
// Renders one clipboard theme over synthetic history for a screenshot. The
// page uses Windows' installed CSS and the production script; the items,
// native tokens and image are synthetic.
(function () {
  'use strict';
  var gallery = window.__winvGallery;
  var errors = [];
  window.addEventListener('error', function (event) { errors.push(event.message); });
  window.runScalingTests = function () {
    return { engine: navigator.userAgent, passed: 0, failed: 0, tests: [], errors: [], samples: [] };
  };

  function sampleImage() {
    // A synthetic landscape: sky, mountains and a lake.
    var canvas = document.createElement('canvas');
    canvas.width = 480; canvas.height = 270;
    var g = canvas.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, '#f2a76b'); sky.addColorStop(1, '#8fb8de');
    g.fillStyle = sky; g.fillRect(0, 0, 480, 160);
    g.fillStyle = '#5b6b80';
    g.beginPath(); g.moveTo(0, 160); g.lineTo(120, 40); g.lineTo(230, 150); g.lineTo(330, 30); g.lineTo(480, 160); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(98, 62); g.lineTo(120, 40); g.lineTo(142, 62); g.fill();
    g.beginPath(); g.moveTo(308, 52); g.lineTo(330, 30); g.lineTo(352, 52); g.fill();
    g.fillStyle = '#2f6b45'; g.fillRect(0, 150, 480, 24);
    var lake = g.createLinearGradient(0, 170, 0, 270);
    lake.addColorStop(0, '#3b9bb0'); lake.addColorStop(1, '#16566b');
    g.fillStyle = lake; g.fillRect(0, 172, 480, 98);
    g.fillStyle = '#b3332b'; g.fillRect(330, 128, 46, 30);
    return canvas.toDataURL('image/png');
  }

  var items = [
    { id: 'g-image', kind: 'image', label: 'Image' },
    { id: 'g-url', label: 'github.com/jayll1303' },
    { id: 'g-label', label: 'jira: secret token kept masked', pinned: true },
    { id: 'g-cmd', label: 'git status' },
    { id: 'g-hex', label: '#E97752' },
    { id: 'g-note', label: 'Meet at 10 tomorrow' },
    { id: 'g-file', kind: 'file', label: 'Preview not available' },
    { id: 'g-path', label: '/home/prod/voicebot/chore-working-trai/VQC/scores.json' },
    { id: 'g-long', label: '// ==WindhawkMod==\n// @id              winv-panel-tweaks\n// @name Win+V Panel Tweaks' }
  ];

  window.runPreviewTests = function () {
    var root = document.getElementById('navigation-menu-container');
    var panel = document.getElementById('gallery-panel');
    var header = panel.querySelector('.category-header-container');
    var listElement = panel.querySelector('.clipboard-history-items-list');
    var list = {
      id: 'gallery-clipboard', items: ko.observableArray([]),
      config: { datasource: 7, header: { template: ko.observable('clipboard-history-list-header-template'), text: 'Clipboard' } },
      handleListAction: function () {},
      getListActionByStringId: function () { return { isEnabled: true, label: 'Clear all', getAriaLabel: function () { return 'Clear all'; } }; }
    };
    ko.applyBindings({
      navigationMenuViewModel: { navigationMenuItems: ko.observableArray([]) },
      expandedViewModel: { viewLists: ko.observableArray([list]) }
    }, root);
    ko.applyBindings(list, header);
    var image = sampleImage();
    items.forEach(function (entry) {
      var item = {
        id: entry.id, datasource: 7, isPinned: ko.observable(!!entry.pinned), label: ko.observable(entry.label),
        previewType: ko.observable(entry.kind === 'image' ? 3 : entry.kind === 'file' ? 4 : 2), imageUrl: image,
        actions: [{ id: 4, glyph: '' }, { id: entry.pinned ? 3 : 2, glyph: entry.pinned ? '' : '' }]
      };
      var li = document.createElement('li');
      li.className = 'expanded-view-list-item clipboard-history-items-list-item';
      li.setAttribute('ux-test-class', 'expanded-view-list-item');
      li.setAttribute('role', 'row');
      li.setAttribute('tabindex', '0');
      li.innerHTML = '<div class="clipboard-history-items-list-item-content" role="cell">' +
        (entry.kind === 'image' ?
          '<div class="clipboard-history-items-list-item-imageframe" data-bind="attr:{\'data-tooltip\':label}"><img class="clipboard-history-items-list-item-image" data-bind="attr:{src:imageUrl}"></div>' :
          entry.kind === 'file' ?
          '<div class="clipboard-history-items-list-item-no-preview"><span class="clipboard-history-items-list-item-no-preview-text" data-bind="text:label"></span></div>' :
          '<span class="clipboard-history-items-list-item-text" data-bind="text:label"></span>') +
        '<ul class="clipboard-history-items-list-item-actions-primary-view" data-bind="foreach:actions">' +
        '<li role="cell" class="clipboard-history-items-list-item-action" tabindex="-1">' +
        '<span class="clipboard-history-items-list-item-action-icon" style="font-family:Segoe Fluent Icons,Segoe MDL2 Assets" data-bind="text:glyph"></span></li>' +
        '<div class="clipboard-history-items-list-item-action-separator"></div></ul></div>';
      listElement.appendChild(li);
      ko.applyBindings(item, li);
      list.items.push(item);
    });

    // Synthetic clip details, shaped like the items Windows' bridge returns.
    function format(list) { return { size: list.length, 0: list[0], 1: list[1] }; }
    function later(value) { return Promise.resolve(value); }
    window.NativeBridge_8 = { getClipboardItemsAsync: function () { return later([
      { id: '{G-IMAGE}', data: { availableFormats: format(['Bitmap', 'HTML Format']), getHtmlFormatAsync: function () {
        return later('Version:0.9\r\nSourceURL:https://unsplash.com/photos/lake\r\n<img src="https://images.example/lake-cabin.jpg">'); } } },
      { id: '{G-FILE}', data: { availableFormats: format(['StorageItems']), getStorageItemsAsync: function () {
        return later({ size: 1, 0: { name: 'Project notes.docx' } }); } } }
    ]); } };
    var settings = Object.assign({}, scalingAssets.configs.filter(function (entry) {
      return entry.width === gallery.width && entry.height === 100 && !entry.scaleContent && entry.itemScale === 100;
    })[0].config, {
      itemScale: gallery.itemScale || 100, theme: gallery.theme, themeOptions: gallery.options || (gallery.mode ? '0.' + (gallery.mode === 'light' ? 2 : 3) : ''), clipboardSearch: true, quickPaste: true,
      pinnedView: true, pinnedButton: true, effects: true, animations: false, lightTheme: !!gallery.light,
      labels: { 'g-label': 'Work email' }, labelToken: 'gallery-token'
    });
    window.eval(scalingAssets.script.replace('%CONFIG%', JSON.stringify(settings)));
    // Text whose contrast with the color behind it is under WCAG AA.
    function parse(value) {
      var m = /rgba?\(([^)]+)\)/.exec(value || '');
      if (!m) return null;
      var p = m[1].split(',').map(parseFloat);
      return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
    function over(top, bottom) {
      var a = top[3];
      return [0, 1, 2].map(function (i) { return top[i] * a + bottom[i] * (1 - a); }).concat([1]);
    }
    function luminance(c) {
      var v = c.slice(0, 3).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
      return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    }
    function behind(node) {
      var layers = [];
      for (var n = node; n && n.nodeType === 1; n = n.parentNode) {
        var bg = parse(getComputedStyle(n).backgroundColor);
        if (bg && bg[3] > 0) { layers.push(bg); if (bg[3] >= 1) break; }
      }
      var color = [255, 255, 255, 1];
      if (!layers.length || layers[layers.length - 1][3] < 1) color = parse(getComputedStyle(document.body).backgroundColor) || color;
      for (var i = layers.length - 1; i >= 0; i--) color = over(layers[i], color);
      return color;
    }
    function contrastIssues(root) {
      var out = [];
      function check(node, style, what, text, pseudo) {
        if (!text || style.visibility === 'hidden' || style.display === 'none' || parseFloat(style.opacity) === 0) return;
        var box = node.getBoundingClientRect();
        if (!box.width || !box.height) return;
        for (var up = node; up && up.nodeType === 1; up = up.parentNode) if (parseFloat(getComputedStyle(up).opacity) === 0) return;
        var fg = parse(style.color), bg = behind(node), own = pseudo && parse(style.backgroundColor);
        if (own && own[3] > 0) bg = over(own, bg);
        // Icon glyphs are graphics, which need 3:1.
        var icon = /Segoe (Fluent|MDL2)/.test(style.fontFamily.split(',')[0]);
        if (!fg) return;
        fg = over(fg, bg);
        var a = luminance(fg), b = luminance(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        var size = parseFloat(style.fontSize), big = size >= 24 || (size >= 18.6 && parseInt(style.fontWeight, 10) >= 700);
        if (ratio < (big || icon ? 3 : 4.5)) out.push(ratio.toFixed(2) + ' ' + what + ' "' + text.slice(0, 24) + '" ' + (node.getAttribute('aria-label') || '') + ' ' + (node.parentNode && node.parentNode.className) + ' ' + style.color + ' on rgb(' + bg.slice(0, 3).map(Math.round) + ')');
      }
      Array.prototype.forEach.call(root.querySelectorAll('*'), function (node) {
        var own = Array.prototype.filter.call(node.childNodes, function (c) { return c.nodeType === 3 && c.nodeValue.trim(); });
        var style = getComputedStyle(node);
        var label = (node.className && node.className.baseVal === undefined ? String(node.className).split(' ')[0] : node.tagName).slice(0, 40);
        if (own.length) check(node, style, label, own.map(function (c) { return c.nodeValue.trim(); }).join(' '));
        if (node.tagName === 'INPUT' && node.value) check(node, style, 'input', node.value);
        ['::before', '::after'].forEach(function (pseudo) {
          var ps = getComputedStyle(node, pseudo), content = ps && ps.content;
          if (!content || content === 'none' || content === 'normal' || content === '""') return;
          var textValue = content.replace(/^"|"$/g, '');
          if (/attr\(/.test(content)) textValue = 'attr';
          if (textValue.length < 2 && !/^[>A-Za-z0-9]$/.test(textValue)) return;
          check(node, ps, label + pseudo, textValue, true);
        });
      });
      return out.filter(function (v, i) { return out.indexOf(v) === i; });
    }
    // Windows' action list for the labeled clip, as its "..." opens it.
    function openMenu() {
      var row = listElement.querySelectorAll('li[ux-test-class]')[2];
      var icon = '<span class="clipboard-history-items-list-item-action-icon" style="font-family:Segoe Fluent Icons,Segoe MDL2 Assets">';
      var menu = document.createElement('ul');
      menu.className = 'clipboard-history-items-list-item-actions-secondary-view js-tabstop-container';
      menu.innerHTML = '<li role="cell" class="clipboard-history-items-list-item-action" tabindex="-1" aria-label="Paste as text">' + icon + '&#xE77F;</span></li>' +
        '<div class="clipboard-history-items-list-item-action-separator"></div>' +
        '<li role="cell" class="clipboard-history-items-list-item-action" tabindex="-1" aria-label="Delete">' + icon + '&#xE74D;</span></li>';
      row.appendChild(menu);
      row.focus();
      window.__winvPanelTweaks.runPassSync();
      var edit = menu.querySelector('.winv-preview-edit-cell');
      if (gallery.open === 'edit' && edit) edit.click();
      window.__winvPanelTweaks.runPassSync();
    }
    return new Promise(function (resolve) {
      setTimeout(function () {
        var focus = listElement.querySelector('li');
        if (focus) focus.focus();
        // Focus can scroll the header away; the live panel opens scrolled to the top.
        panel.querySelector('.expanded-view-content').scrollTop = 0;
        if (window.__winvPanelTweaks && window.__winvPanelTweaks.runPassSync) window.__winvPanelTweaks.runPassSync();
        if (gallery.open) openMenu();
        setTimeout(function () {
          panel.querySelector('.expanded-view-content').scrollTop = 0;
          var rect = panel.getBoundingClientRect();
          resolve({ passed: 1, failed: errors.length, tests: [], errors: errors,
            rect: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
            contrast: contrastIssues(panel),
            layout: [header.parentNode, header.parentNode.parentNode, header.parentNode.parentNode.parentNode, header].concat(Array.prototype.slice.call(header.children), [listElement]).map(function (node) {
              var box = node.getBoundingClientRect();
              return node.className + ' [' + getComputedStyle(node).display + '/' + getComputedStyle(node).flexDirection + '] ' + Math.round(box.left) + ',' + Math.round(box.top) + ' ' + Math.round(box.width) + 'x' + Math.round(box.height);
            }) });
        }, 300);
      }, 300);
    });
  };
})();
