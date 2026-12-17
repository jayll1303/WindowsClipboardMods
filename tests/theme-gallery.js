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
      theme: gallery.theme, themeOptions: gallery.options || '', clipboardSearch: true, quickPaste: true,
      pinnedView: true, pinnedButton: true, effects: true, animations: false, lightTheme: !!gallery.light,
      labels: { 'g-label': 'Work email' }, labelToken: 'gallery-token'
    });
    window.eval(scalingAssets.script.replace('%CONFIG%', JSON.stringify(settings)));
    return new Promise(function (resolve) {
      setTimeout(function () {
        var focus = listElement.querySelector('li');
        if (focus) focus.focus();
        // Focus can scroll the header away; the live panel opens scrolled to the top.
        panel.querySelector('.expanded-view-content').scrollTop = 0;
        if (window.__winvPanelTweaks && window.__winvPanelTweaks.runPassSync) window.__winvPanelTweaks.runPassSync();
        setTimeout(function () {
          panel.querySelector('.expanded-view-content').scrollTop = 0;
          var rect = panel.getBoundingClientRect();
          resolve({ passed: 1, failed: errors.length, tests: [], errors: errors,
            rect: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
            layout: [header.parentNode, header.parentNode.parentNode, header.parentNode.parentNode.parentNode, header].concat(Array.prototype.slice.call(header.children), [listElement]).map(function (node) {
              var box = node.getBoundingClientRect();
              return node.className + ' [' + getComputedStyle(node).display + '/' + getComputedStyle(node).flexDirection + '] ' + Math.round(box.left) + ',' + Math.round(box.top) + ' ' + Math.round(box.width) + 'x' + Math.round(box.height);
            }) });
        }, 300);
      }, 300);
    });
  };
})();
