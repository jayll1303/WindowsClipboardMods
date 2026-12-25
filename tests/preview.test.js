/* global ko, scalingAssets */
// Synthetic history and storage only. Promise chains let EdgeHTML deliver real
// MutationObserver callbacks and timers between user interactions.
window.runPreviewTests = function () {
  'use strict';
  var tests = [], errors = [], samples = [], sequence = Promise.resolve();
  var savedStorage = Object.getOwnPropertyDescriptor(window, 'localStorage');
  var activeFixture;
  var root = ko.dataFor(document.getElementById('navigation-menu-container'));
  var savedExpandedView = root.expandedViewModel;
  var savedDelegation = root.delegationModel;
  var config = scalingAssets.configs.filter(function (entry) {
    return entry.width === 100 && entry.height === 100 && !entry.scaleContent && entry.itemScale === 100;
  })[0].config;
  function onError(event) { errors.push(event.message); }
  window.addEventListener('error', onError);

  function assert(value, message) { if (!value) throw new Error(message); }
  var nativeAcceptsFocus = (function () {
    var SuggestionUi = { Kj: { CustomClickableAttribute: scalingAssets.nativeClickableAttribute } };
    return eval('(' + scalingAssets.nativeFocusPredicate + ')');
  })();
  function turn() { return new Promise(function (resolve) { setTimeout(resolve, 20); }); }
  function settle() { return turn().then(turn).then(turn); }
  function nativeLabels(storage) {
    var labels = {};
    Object.keys(storage.values).forEach(function (key) {
      if (key.indexOf('winv-panel-tweaks.preview.') === 0) labels[decodeURIComponent(key.substring('winv-panel-tweaks.preview.'.length))] = storage.values[key];
    });
    return labels;
  }
  function script(settings) {
    // Native adds labels and the bridge token only on the known panel page.
    settings = Object.assign({}, settings);
    if (activeFixture && settings.pinnedView && !settings.foreignPage) {
      settings.labels = nativeLabels(activeFixture.storage); settings.labelToken = 'test-token';
    }
    delete settings.foreignPage;
    return window.eval(scalingAssets.script.replace('%CONFIG%', JSON.stringify(settings)));
  }
  // Called by the C++ host after a real, canceled FrameNavigationStarting event.
  // Only the Windhawk value store is synthetic; transport remains EdgeHTML.
  window.__winvTestPreviewStoreMessage = function (payload) {
    var request = JSON.parse(payload), f = activeFixture;
    if (!f || request.token !== 'test-token') return;
    f.storeMessages = f.storeMessages || []; f.storeMessages.push(request);
    if (f.dropStore) return;
    if (f.holdStoreOp === request.op) { f.heldStore = f.heldStore || []; f.heldStore.push(payload); return; }
    // 'hold', 'drop' (never arrives), 'fail', or 'silent' (stored, no answer).
    var answer = f.storeRule ? f.storeRule(request) : '';
    if (answer === 'hold') { f.heldStore = f.heldStore || []; f.heldStore.push(payload); return; }
    if (answer === 'drop') return;
    var ok = !f.failStore && answer !== 'fail';
    if (ok && request.op === 'set') {
      var key = storageKey(request.id);
      if (request.label) f.storage.setItem(key, request.label);
      else f.storage.removeItem(key);
    } else if (ok && request.op === 'clear') {
      Object.keys(f.storage.values).forEach(function (key) {
        if (key.indexOf('winv-panel-tweaks.preview.') === 0) f.storage.removeItem(key);
      });
    }
    if (answer === 'silent') return;
    if (f.onStoreReply) f.onStoreReply(request, ok);
    if (window.__winvPanelTweaks && window.__winvPanelTweaks.previewStoreResult) {
      window.__winvPanelTweaks.previewStoreResult({ request: request.request, session: request.session, ok: ok,
        labels: nativeLabels(f.storage) });
    }
  };
  function memoryStorage() {
    var values = Object.create(null);
    return {
      get length() { return Object.keys(values).length; },
      key: function (index) { return Object.keys(values)[index] || null; },
      getItem: function (key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; },
      setItem: function (key, value) { values[key] = String(value); },
      removeItem: function (key) { delete values[key]; },
      values: values
    };
  }
  function storageKey(id) { return 'winv-panel-tweaks.preview.' + encodeURIComponent(id); }
  function clipboardConfig() {
    return { datasource: 7, supportsDiff: true, header: { template: ko.observable('clipboard-history-list-header-template') } };
  }
  var nativeDiff = (function () {
    var Telemetry = { YT: { traceInfo: function () {} }, iK: Error };
    var SuggestionUi = { ol: { 7: 'ClipboardHistory' }, Gk: { ItemsDeleted: 0, ItemChanged: 1, ItemDeletedAndChanged: 2, DiffNotSupported: 3 } };
    var KnockoutExtension = { KnockoutExtension: { notifyReplacementInArrayToSubscribers: eval('(' + scalingAssets.nativeNotifyReplacement + ')') } };
    var Velocity = { u: { instance: { isEnabled: function () { return true; } } } }, FeatureGroup = { m: {} };
    var Automation = { buildAriaLabelForMultipleAnnouncements: function (a, b) { return [a, b].filter(Boolean).join(', '); } };
    var Resources = { Q: function () { return { ClipboardHistory_ItemPinned: function () { return 'Pinned'; } }; } };
    return {
      Item: eval('(function(){class ClipboardHistoryItem{' + scalingAssets.nativeHistoryItemDiffMethods + scalingAssets.nativeHistoryItemName + '};return ClipboardHistoryItem;})()'),
      getDiff: eval('(' + scalingAssets.nativeGetDiff + ')'), applyDiff: eval('(' + scalingAssets.nativeApplyDiff + ')')
    };
  })();
  function makeList(items) {
    return { id: 'synthetic-clipboard-list', items: ko.observableArray(items || []), config: clipboardConfig(),
      getDiff: nativeDiff.getDiff, applyDiff: nativeDiff.applyDiff };
  }
  function nativeOwner(list) {
    // Only presentation dependencies are stubs; the transition itself is the
    // installed Microsoft's updateViewListBinding and message factory methods.
    var MessageViewModel = function (status) {
      this.resultStatus = status; this.templateName = 'messageview-fullview-template'; this.hideHeader = false;
    };
    MessageViewModel.hasMessageViewForStatus = function (status) { return status !== undefined && status !== 0; };
    var ExpandedViewListViewModel = function (items, settings) {
      Object.assign(this, makeList(items)); this.config = settings; this.itemsToBind = items;
      this.isItemsBindingDeferred = ko.observable(false); this.isIncrementalLoading = ko.observable(false);
    };
    var ExpandedViewModel = { defaultHeaderTemplate: 'category-header-template' };
    ExpandedViewListViewModel.createForMessageViewModel = eval('(' + scalingAssets.nativeCreateMessageView + ')');
    var SuggestionUi = { Vr: ['ItemsFetched', 'ClipboardHistoryNotEnabled', 'ClipboardHistoryEmpty'],
      Gk: { ItemsDeleted: 0, ItemChanged: 1, ItemDeletedAndChanged: 2, DiffNotSupported: 3 } };
    var Telemetry = { YT: { traceVerbose: function () {}, traceInfo: function () {} } };
    return {
      viewLists: ko.observableArray([list]), parentViewModel: { isHorizontalLayout: ko.observable(false) },
      useLayoutManager: function () { return false; },
      getExpandedViewListViewModelConfig: clipboardConfig,
      getDeferredItemsBindingPriority: function () { return ko.observable(0); },
      resolveTopLevelViewIdForMfuCategoryNavigation: function () {},
      updateViewListBinding: eval('(' + scalingAssets.nativeUpdateViewListBinding + ')'),
      updateViewListBindingWithoutLayoutManager: eval('(' + scalingAssets.nativeUpdateViewListBindingWithoutLayoutManager + ')')
    };
  }
  function nativeHost() {
    var listeners = {}, timers = [], waits = [], events = [], stats = { starts: 0, stops: 0, collapses: 0, documentKeys: 0, escapedFocus: 0 };
    function later(callback, delay) { var timer = setTimeout(callback, delay || 0); timers.push(timer); return timer; }
    function notify(name, value) { assert(listeners[name], 'native notification not registered: ' + name); listeners[name](value); }
    // Timing and platform dependencies are synthetic; the full installed
    // DelegationModel and document keyboard-handler methods run unchanged.
    function TimeoutPromise(timeout) { this.timeout = timeout; waits.push(this); }
    TimeoutPromise.prototype.startAsync = function () {
      var self = this;
      if (!self.promise) self.promise = new Promise(function (resolve) { self.finish = resolve; });
      if (!self.timer) self.timer = later(function () { self.resolve(); }, self.timeout);
      return self.promise;
    };
    TimeoutPromise.prototype.resolve = function () {
      clearTimeout(this.timer); this.timer = 0;
      var finish = this.finish; this.finish = null; this.promise = null;
      if (finish) finish();
    };
    var bridge = {
      active: false, box: null, consumed: [], text: '',
      deferInputPanelModifierChange: function () {},
      focusControl: function (control) { if (control === 5) later(function () { notify('EditBufferFocusChanged', '{"isFocusGained":true}'); }); },
      isCapableOfInputDelegation: function () { return true; },
      getIsInputDelegationAutoStartEnabled: function () { return true; },
      startInputDelegation: function () {
        stats.starts++; bridge.active = true;
        later(function () { notify('InputDelegationStateChanged', '{"isDelegated":true}'); });
      },
      stopInputDelegation: function () {
        stats.stops++; bridge.active = false;
        later(function () { notify('InputDelegationStateChanged', '{"isDelegated":false}'); });
      },
      openDelegationTextBox: function (json) { bridge.box = JSON.parse(json); bridge.text = bridge.box.text; },
      closeDelegationTextBox: function () { bridge.box = null; },
      setDelegationTextBoxContent: function (text) { bridge.text = text; },
      startNotifyingKeyEvents: function (keys) { bridge.consumed = keys.slice(); },
      stopNotifyingKeyEvents: function () { bridge.consumed = []; }
    };
    var Telemetry = { YT: { traceVerbose: function () {}, traceInfo: function () {}, reportProductAndServiceUsage: function () {},
      logCaughtError: function () {} }, rP: {}, MJ: {}, JJ: {}, iK: Error };
    var VersionCheckedNativeBridge = {
      N_: function (versions) {
        for (var version = 6; version > 0; version--) if (versions['v' + version]) return versions['v' + version](bridge);
        return versions.none && versions.none();
      },
      Ke: function (versions) { return VersionCheckedNativeBridge.N_(versions); },
      c1: function (unused, name, callback) { listeners[name] = callback; },
      Hw: function (unused, name, callback) { listeners[name] = callback; },
      QQ: { instance: { getNativeMinorVersion: function () { return 100; }, getAppPackageInfo: function () { return { fullName: 'SyntheticNativeHost' }; } } }
    };
    var NativeBridgeEnums = { Uo: {}, Uu: { IsCapableOfInputDelegationChanged: 'IsCapableOfInputDelegationChanged' } };
    ['DelegationTextBoxTextChanged', 'InputDelegationStateChanged', 'EditBufferFocusChanged', 'InputDelegationStopRequested',
      'DelegationTextBoxCompositionStarted', 'DelegationTextBoxCompositionEnded', 'InputDelegationKeyNotified'].forEach(function (name) { NativeBridgeEnums.Uo[name] = name; });
    var KeyEventListeningState = { None: 0, Listening: 1, HandlingForDelegationTextBox: 2, HandlingForHtmlOperation: 3 };
    var DelegationEvent = { TextBoxFocusChange: 7, KeyInput: 11, NativeRequest: 9 };
    var VirtualKeyCodeDomKeyNameTranslationEnum = { 9: 'Tab', 13: 'Enter', 27: 'Escape', 33: 'PageUp', 34: 'PageDown', 35: 'End',
      36: 'Home', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' };
    var InputProfile = { instance: { currentInputProfile: ko.observable({ isCapableOfDelegation: true }) } };
    var NativeShellPreferences = { k: { instance: { getWithDefault: function () { return ''; } } } };
    var Velocity = { u: { instance: { isEnabled: function () { return false; } } } }, FeatureGroup = { m: {} };
    var SuggestionUi = { Hg: [], UL: [], pI: { UnhandledKeyboardInput: 1, EscapeKey: 0 } };
    var GlobalEventHandlerInstance = { GlobalEventHandlerInstance: { instance: { onUnhandledPromiseError: function (error) { errors.push(String(error)); } } } };
    var ErrorData = { z: { errorCodeFromError: function () { return 0; } } };
    var Resources = { E: { instance: { documentBodyDirectionAttributeValue: function () { return 'ltr'; } } } };
    var Dom = { J: { getDirectionForElement: function () { return 'ltr'; } } };
    var CssValueConverter = { instance: { convertLengthStringToPixel: parseFloat, convertColorStringToRGBA: function (color) {
      var canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
      var context = canvas.getContext('2d'); context.fillStyle = color; context.fillRect(0, 0, 1, 1);
      var rgba = context.getImageData(0, 0, 1, 1).data;
      return { r: rgba[0], g: rgba[1], b: rgba[2], a: rgba[3] / 255 };
    } } };
    var FlyoutFocusBound = { instance: { onEscapeKeyUp: function () { return false; } } };
    var NativeKeyboard = eval('(function(){' + scalingAssets.nativeKeyboardHandler + ';return KeyboardEventHandler;})()');
    function KeyboardEventHandler(visible, state, scroll, suspended, transition, working) {
      var handler = Object.create(NativeKeyboard.prototype);
      handler.isFocusVisible = visible; handler.keyNotificationStateListener = state;
      handler.isKeyNotificationSuspended = suspended; handler.isViewTransitionOngoing = transition;
      handler.isUserWorkingOnDelegationTextBox = working;
      handler.focusDefaultElement = function () {
        stats.escapedFocus++;
        var row = document.querySelector('#preview-test-host li[ux-test-class]');
        if (row) row.focus();
      };
      handler.moveFocusToTabStop = handler.focusDefaultElement;
      return handler;
    }
    var Delegation = eval('(function(){' + scalingAssets.nativeDelegationModel + ';return DelegationModel;})()');
    var parent = { shouldUseFocusVisiblityToggling: function () { return false; }, isLastUserInteractionKeyboard: ko.observable(true),
      keyNotificationStopRequested: function () { stats.collapses++; } };
    var model = new Delegation(parent, 100, 100, {}, ko.observable(false), ko.observable(true), ko.observable(false));
    model.startKeyNotification();
    function keydown(event) { stats.documentKeys++; model.keyboardEventHandler.onKeyDown(event); }
    function keyup(event) { stats.documentKeys++; model.keyboardEventHandler.onKeyUp(event); }
    function record(event) { events.push({ key: event.key, trusted: event.isTrusted, type: event.type }); }
    document.addEventListener('keydown', record, true);
    document.addEventListener('keydown', keydown);
    document.addEventListener('keyup', keyup);
    function key(virtualKey, isDown, shift, character) {
      notify('InputDelegationKeyNotified', JSON.stringify({ virtualKey: virtualKey, isKeyDown: isDown, scanCode: 30,
        modifierFlags: shift ? 1 : 0, hasCharacter: !!character, repeatCount: 1 }));
    }
    var host = { model: model, bridge: bridge, stats: stats, events: events, notify: notify,
      shortcut: function (virtualKey, isKeyDown, modifierFlags) {
        notify('InputDelegationKeyNotified', JSON.stringify({
          virtualKey: virtualKey, isKeyDown: isKeyDown, modifierFlags: modifierFlags, scanCode: 2, repeatCount: 1
        }));
      },
      press: function (name, shift) {
        var code = { Tab: 9, Enter: 13, Escape: 27, ArrowDown: 40, ArrowUp: 38, ArrowRight: 39, ArrowLeft: 37 }[name];
        assert(code, 'unknown synthetic host key'); key(code, true, shift); key(code, false, shift);
      },
      letter: function () { key(65, true, false, true); key(65, false, false, true); },
      type: function (text) {
        assert(bridge.active && model.isDelegationStartedExpectedState(), 'typing has no native input delegation');
        for (var index = 0; index < Math.max(1, text.length); index++) {
          if (text.length) { key(65, true, false, true); key(65, false, false, true); }
          bridge.text = text.substring(0, index + 1);
          notify('DelegationTextBoxTextChanged', bridge.text);
        }
        assert(stats.collapses === 0, 'ordinary native typing requested collapse');
      },
      dispose: function () {
        document.removeEventListener('keydown', record, true); document.removeEventListener('keydown', keydown); document.removeEventListener('keyup', keyup);
        timers.forEach(clearTimeout); waits.forEach(function (wait) { wait.resolve(); });
      }
    };
    bridge.__fixtureHost = host;
    return host;
  }
  function render(storage) {
    var host = document.createElement('section');
    host.id = 'preview-test-host';
    host.className = 'suggestion-ui-floating';
    host.style.width = '360px';
    host.innerHTML = '<div class="category-header-container"><div class="category-header-text">Clipboard</div></div>' +
      '<ul class="expanded-view-list clipboard-history-items-list"></ul>';
    document.body.appendChild(host);
    var header = host.querySelector('.category-header-container');
    var listElement = host.querySelector('.clipboard-history-items-list');
    var list = makeList(), owner = nativeOwner(list), wrappers = [], cleanups = [], entries = [];
    var native = nativeHost();
    root.delegationModel = native.model;
    root.expandedViewModel = owner;
    Object.defineProperty(window, 'localStorage', { configurable: true, value: memoryStorage() });
    ko.applyBindings(list, header);
    var viewSub = owner.viewLists.subscribe(function (views) {
      ko.cleanNode(header);
      if (views.length) ko.applyBindings(views[0], header);
    });
    function bindRow(li, item) {
      li.querySelector('.native-more').addEventListener('click', function (event) {
        event.stopPropagation(); item.secondaryShown(true);
      });
      li.addEventListener('click', function () { item.handleSelectionAsync(); });
    }
    function add(id, original, pinned, kind) {
      var item = Object.assign(new nativeDiff.Item(), {
        id: id, datasource: 7, isPinned: ko.observable(pinned !== false), label: ko.observable(original || 'Synthetic original'),
        isPinUnpinInProgress: ko.observable(false), lastAriaLabel: '', setSize: ko.observable(1),
        cssClassNames: ko.observable('expanded-view-list-item clipboard-history-items-list-item'),
        isItemBeingRemovedFromList: ko.observable(false), isItemSubsequentToItemBeingRemovedFromList: ko.observable(false),
        previewType: ko.observable(kind === 'image' ? 3 : kind === 'none' ? 1 : 2),
        secondaryShown: ko.observable(false), nativeCount: ko.observable(2), nativeTextLabels: ko.observable(true), selected: 0,
        nativeActions: ko.observableArray(['Paste as Text', 'Delete']), nativeActionsClicked: 0,
        handleSelectionAsync: function () { this.selected++; },
        hideSecondaryViewAsync: function () { this.hidden++; this.secondaryShown(false); return Promise.resolve(); }, hidden: 0
      });
      var li = document.createElement('li');
      li.className = 'expanded-view-list-item clipboard-history-items-list-item';
      li.setAttribute('ux-test-class', 'expanded-view-list-item');
      li.setAttribute('tabindex', '0');
      // One binding, as in Windows: a change of any of these sets them all again.
      li.setAttribute('data-bind', "attr: {'aria-label': getAriaLabel(), 'aria-setsize': setSize(), 'aria-live': 'polite', 'class': cssClassNames}, " +
        "style: {'--secondary-view-item-count': nativeCount}");
      var preview = kind === 'image' ? '<div class="clipboard-history-items-list-item-imageframe"><img class="synthetic-image" alt="Synthetic image"></div>' :
        kind === 'none' ? '<div class="clipboard-history-items-list-item-no-preview">No preview</div>' :
        '<span class="clipboard-history-items-list-item-text" data-bind="text:label"></span>';
      li.innerHTML = '<div class="clipboard-history-items-list-item-content" data-bind="css: {\'clipboard-history-items-list-item-overlap-secondary-view\': secondaryShown}">' + preview +
        '<ul class="clipboard-history-items-list-item-actions-primary-view"><li><button type="button" class="native-more">...</button></li></ul></div>' +
        '<!-- ko if: secondaryShown --><ul class="clipboard-history-items-list-item-actions-secondary-view" data-bind="foreach:nativeActions">' +
        '<li class="clipboard-history-items-list-item-action" tabindex="0" role="button" data-bind="click:function(){ $parent.nativeActionsClicked++; },clickBubble:false">' +
        '<span class="clipboard-history-items-list-item-action-icon">&#x25a1;</span>' +
        '<!-- ko if: $parent.nativeTextLabels --><span class="clipboard-history-items-list-item-action-textlabel" data-bind="text:$data"></span><!-- /ko --></li>' +
        '<div class="clipboard-history-items-list-item-action-separator"></div></ul><!-- /ko -->';
      var markup = li.outerHTML;
      bindRow(li, item);
      listElement.appendChild(li);
      ko.applyBindings(item, li);
      list.items.push(item);
      var entry = { item: item, row: li, markup: markup, original: item.label(), originalSelection: item.handleSelectionAsync };
      entries.push(entry); return entry;
    }
    return activeFixture = { host: host, list: list, owner: owner, native: native, add: add, storage: storage,
      entries: function () { return entries; },
      enableNativeTemplate: function (entry) {
        // Same template/foreach/afterRender contract as the installed history
        // list, including its real Knockout arrayChange subscription and DOM.
        var template = document.createElement('script'); template.type = 'text/html'; template.id = 'preview-native-row-template';
        template.text = entry.markup; host.appendChild(template);
        ko.cleanNode(listElement);
        while (listElement.firstChild) listElement.removeChild(listElement.firstChild);
        listElement.setAttribute('data-bind', "template:{name:function(){return 'preview-native-row-template';},foreach:items,afterRender:$root.afterRender}");
        var wrapper = document.createElement('div'); wrapper.setAttribute('data-bind', 'with:currentList');
        listElement.parentNode.insertBefore(wrapper, listElement); wrapper.appendChild(listElement);
        var currentList = ko.pureComputed(function () { return owner.viewLists()[0]; });
        cleanups.push(function () { currentList.dispose(); });
        ko.applyBindings({ currentList: currentList, afterRender: function (nodes, item) {
          var row = nodes.filter(function (node) { return node.nodeType === 1 && node.tagName === 'LI'; })[0];
          bindRow(row, item);
          entries.forEach(function (current) { if (current.item.id === item.id) current.row = row; });
        } }, wrapper);
      },
      wrapScroll: function (height) {
        var scroller = document.createElement('div');
        scroller.style.height = height + 'px'; scroller.style.overflow = 'auto'; scroller.style.width = '400px';
        host.parentNode.insertBefore(scroller, host); scroller.appendChild(host); wrappers.push(scroller);
        return scroller;
      },
      monitorResources: function () {
        var scrollListeners = [], frames = {}, fixture = this;
        [document, window].forEach(function (target) {
          var add = target.addEventListener, remove = target.removeEventListener;
          target.addEventListener = function (type, callback, capture) {
            if (type === 'scroll') scrollListeners.push({ target: target, callback: callback, capture: capture });
            return add.apply(target, arguments);
          };
          target.removeEventListener = function (type, callback, capture) {
            if (type === 'scroll') scrollListeners = scrollListeners.filter(function (entry) {
              return entry.target !== target || entry.callback !== callback || entry.capture !== capture;
            });
            return remove.apply(target, arguments);
          };
          cleanups.push(function () { target.addEventListener = add; target.removeEventListener = remove; });
        });
        var request = window.requestAnimationFrame, cancel = window.cancelAnimationFrame;
        window.requestAnimationFrame = function (callback) {
          var handle = request.call(window, function (time) { delete frames[handle]; callback(time); });
          frames[handle] = true; return handle;
        };
        window.cancelAnimationFrame = function (handle) { delete frames[handle]; return cancel.call(window, handle); };
        cleanups.push(function () { window.requestAnimationFrame = request; window.cancelAnimationFrame = cancel; });
        fixture.resources = function () { return { listeners: scrollListeners.length, frames: Object.keys(frames).length }; };
      },
      replace: function (replacement) { owner.viewLists(replacement ? [replacement] : []); },
      dispose: function () {
        viewSub.dispose(); native.dispose(); ko.removeNode(host);
        wrappers.reverse().forEach(function (wrapper) { ko.removeNode(wrapper); });
        cleanups.reverse().forEach(function (cleanup) { cleanup(); });
      } };
  }
  function cleanup(fixture) {
    script(scalingAssets.restore);
    return Promise.resolve(fixture && fixture.native.model.__winvPreviewPending).then(function () {
      if (fixture) fixture.dispose();
      activeFixture = null;
      root.expandedViewModel = savedExpandedView;
      root.delegationModel = savedDelegation;
      if (savedStorage) Object.defineProperty(window, 'localStorage', savedStorage);
      else delete window.localStorage;
    });
  }
  function test(name, callback) {
    // WINV_TEST_ONLY runs the matching scenarios only, while iterating.
    if (window.__winvTestOnly && !new RegExp(window.__winvTestOnly, 'i').test(name)) return;
    // The runner shares the scenarios among several hosts.
    if (window.__winvTestSkip && new RegExp(window.__winvTestSkip, 'i').test(name)) return;
    sequence = sequence.then(function () {
      var fixture = render(memoryStorage()), started = Date.now();
      look = LOOKS.Command;
      // Each case starts at Windows' normal scale, whichever case ran before it.
      cssVariables('--expanded-view-scale-ratio:1;--debug-text-scale-factor:1');
      return Promise.resolve().then(function () { return callback(fixture); }).then(function () {
        tests.push({ name: name, passed: true, ms: Date.now() - started }); return cleanup(fixture);
      }, function (error) {
        tests.push({ name: name, passed: false, error: String(error.stack || error.message || error) }); return cleanup(fixture);
      });
    });
  }
  function install() { assert(script(config) === 'installed', 'preview script did not install'); return settle(); }
  function openMenu(entry) { entry.row.querySelector('.native-more').click(); return settle(); }
  function editCell(entry) { return entry.row.querySelector('.winv-preview-edit-cell'); }
  function revealCell(entry) { return entry.row.querySelector('.winv-preview-reveal-cell'); }
  function nativeTextShown(entry) {
    return getComputedStyle(entry.row.querySelector('.clipboard-history-items-list-item-text')).display !== 'none';
  }
  function openEditor(entry) {
    return openMenu(entry).then(function () {
      var action = editCell(entry);
      assert(action, 'native menu has no Set/Edit preview cell'); action.click(); return settle();
    }).then(function () {
      var input = entry.row.querySelector('.winv-preview-editor input');
      assert(input, 'editor vanished during observer/timer turns');
      return input;
    });
  }
  function type(input, text) {
    var bridge = root.delegationModel.bridge1;
    assert(root.delegationModel.htmlDelegationTarget && root.delegationModel.htmlDelegationTarget.htmlTextBox === input,
      'native delegation targets a different input');
    assert(bridge.__fixtureHost, 'synthetic native bridge missing');
    bridge.__fixtureHost.type(text);
    assert(input.value === text, 'native text-changed callback did not update the HTML editor');
    return settle();
  }
  function save(entry, text) {
    return openEditor(entry).then(function (input) { return type(input, text); }).then(function () {
      entry.row.querySelector('.winv-preview-save').click();
      return settle();
    });
  }
  function label(entry) { var node = entry.row.querySelector('.winv-preview-label'); return node && node.textContent; }
  function originalIntact(entry) {
    assert(entry.item.label() === entry.original, 'original item text changed');
    assert(entry.item.handleSelectionAsync === entry.originalSelection, 'native selection handler was wrapped');
    assert(entry.row.querySelector('.clipboard-history-items-list-item-text').textContent === entry.original,
      'native preview text was overwritten');
  }
  function visibleInRow(entry, element) {
    entry.row.scrollIntoView(false);
    var row = entry.row.getBoundingClientRect(), box = element.getBoundingClientRect();
    assert(box.width > 0 && box.height > 0 && box.left >= row.left - 1 && box.right <= row.right + 1 &&
      box.top >= row.top - 1 && box.bottom <= row.bottom + 1,
    element.tagName + ' clipped: row=' + JSON.stringify({ left: row.left, right: row.right, top: row.top, bottom: row.bottom }) +
      ' control=' + JSON.stringify({ left: box.left, right: box.right, top: box.top, bottom: box.bottom }));
    var target = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    assert(target === element || element.contains(target), element.tagName + ' is covered or outside the clipping area');
  }
  function enter(element) {
    var host = root.delegationModel.bridge1.__fixtureHost;
    for (var step = 0; document.activeElement !== element && step < 5; step++) host.press('Tab');
    assert(document.activeElement === element, 'native Tab did not reach keyboard target');
    host.press('Enter');
    assert(host.stats.collapses === 0 && host.stats.documentKeys === 0, 'editor Enter reached native paste/collapse handling');
    return settle();
  }
  function idle(entry) {
    return settle().then(function () {
      var count = 0;
      var observer = new MutationObserver(function (records) { count += records.length; });
      observer.observe(entry.row, { childList: true, subtree: true, attributes: true, characterData: true });
      return settle().then(function () {
        observer.disconnect();
        assert(count === 0, 'idle observer kept mutating the row (' + count + ' mutations)');
      }, function (error) { observer.disconnect(); throw error; });
    });
  }

  test('custom menu and editor controls are recognized by the installed Windows focus predicate', function (f) {
    var entry = f.add('native-clickable');
    f.storage.setItem(storageKey(entry.item.id), 'Existing label');
    return install().then(function () { return openMenu(entry); }).then(function () {
      Array.prototype.forEach.call(entry.row.querySelectorAll('.winv-preview-menu-actions'), function (control) {
        assert(nativeAcceptsFocus(control), 'Windows does not recognize the custom menu control as clickable/focusable');
      });
      return openEditor(entry);
    }).then(function () {
      Array.prototype.forEach.call(entry.row.querySelectorAll('.winv-preview-editor input,.winv-preview-editor button'), function (control) {
        assert(nativeAcceptsFocus(control), 'Windows does not recognize the inline editor control as clickable/focusable');
      });
    });
  });

  test('ellipsis keeps native actions beside one Set cell that opens the editor without accidental paste', function (f) {
    var entry = f.add('preview-cells');
    return install().then(function () { return openMenu(entry); }).then(function () {
      var edit = editCell(entry);
      assert(edit && edit.getAttribute('aria-label') === 'Set preview label' && edit.getAttribute('data-tooltip') === 'Set preview label',
        'unset item has no Set preview cell');
      assert(!revealCell(entry), 'unset item offers Show original text');
      assert(edit.querySelector('.clipboard-history-items-list-item-action-icon'), 'Set cell is not a native-style icon cell');
      assert(!entry.row.querySelector('input') && !entry.row.querySelector('.winv-preview-editor') && f.native.stats.starts === 0,
        'opening ellipsis created/focused a textbox');
      Array.prototype.forEach.call(entry.row.querySelectorAll('.clipboard-history-items-list-item-action:not(.winv-preview-menu-actions)'), function (action) {
        assert(getComputedStyle(action).display !== 'none', 'ellipsis hides native copy/delete actions');
        visibleInRow(entry, action);
      });
      edit.focus();
      assert(!entry.row.querySelector('input'), 'focusing the Set cell opened an editor');
      edit.click(); return settle();
    }).then(function () {
      var input = entry.row.querySelector('.winv-preview-editor input');
      assert(input && document.activeElement === input, 'Set did not open and focus the editor');
      return type(input, 'Explicit label');
    }).then(function () {
      f.native.press('Enter'); return settle();
    }).then(function () {
      assert(label(entry) === 'Explicit label' && entry.item.selected === 0 && !entry.row.querySelector('input'), 'explicit Set did not save safely');
      var shown = entry.row.querySelector('.winv-preview-label'), marker = getComputedStyle(shown, ':before');
      assert(marker.content && marker.content !== 'none' && /Fluent|MDL2/.test(marker.fontFamily), 'label has no tag marker in the icon font');
      assert(getComputedStyle(shown).overflow === 'hidden' &&
        shown.getBoundingClientRect().height <= parseFloat(getComputedStyle(shown).lineHeight) * 3 + 1, 'label is not clamped to the native three-line text box');
      assert(editCell(entry).getAttribute('aria-label') === 'Edit preview label' && revealCell(entry) &&
        revealCell(entry).getAttribute('aria-label') === 'Show original text', 'saved preview does not offer Edit and Show original cells');
      restored(f); originalIntact(entry);
    });
  });

  test('the eye cell shows the original text, closes the menu and toggles back to the label', function (f) {
    var entry = f.add('preview-reveal');
    f.storage.setItem(storageKey(entry.item.id), 'Saved preview');
    return install().then(function () { return openMenu(entry); }).then(function () {
      assert(label(entry) === 'Saved preview' && !nativeTextShown(entry), 'saved label is not shown');
      revealCell(entry).click(); return settle();
    }).then(function () {
      assert(!label(entry) && nativeTextShown(entry), 'eye did not show the original text');
      assert(entry.item.hidden === 1 && !entry.item.secondaryShown() && entry.item.selected === 0, 'eye did not close the menu like a native action, or pasted');
      assert(f.storage.getItem(storageKey(entry.item.id)) === 'Saved preview' && !entry.row.querySelector('input') && f.native.stats.starts === 0,
        'showing the original changed metadata or started text editing');
      return openMenu(entry);
    }).then(function () {
      assert(revealCell(entry).getAttribute('aria-label') === 'Show preview label', 'revealed row does not offer to show the label again');
      revealCell(entry).click(); return settle();
    }).then(function () {
      assert(label(entry) === 'Saved preview' && !nativeTextShown(entry), 'eye did not restore the label');
      restored(f); originalIntact(entry);
    });
  });

  test('Clear inside the editor removes the label and returns the menu to Set', function (f) {
    var entry = f.add('preview-clear');
    f.storage.setItem(storageKey(entry.item.id), 'Saved preview');
    return install().then(function () { return openEditor(entry); }).then(function () {
      var clear = entry.row.querySelector('.winv-preview-editor .winv-preview-clear');
      assert(clear && clear.textContent === 'Clear', 'editor for a saved label has no Clear');
      visibleInRow(entry, clear);
      clear.click(); return settle();
    }).then(function () {
      assert(!label(entry) && f.storage.length === 0 && !entry.row.querySelector('.winv-preview-editor') && nativeTextShown(entry),
        'Clear left metadata or the editor');
      assert(editCell(entry).getAttribute('aria-label') === 'Set preview label' && !revealCell(entry), 'cleared preview did not return to Set');
      return openEditor(entry);
    }).then(function () {
      assert(!entry.row.querySelector('.winv-preview-editor .winv-preview-clear'), 'editor for an unset label offers Clear');
      f.native.press('Escape'); return settle();
    }).then(function () {
      restored(f); originalIntact(entry);
    });
  });

  test('editing under native text shows the saved label once, with no HTML selection painted', function (f) {
    var entry = f.add('preview-edit-selection');
    f.storage.setItem(storageKey(entry.item.id), 'Old label');
    return install().then(function () { return openEditor(entry); }).then(function (input) {
      assert(input.value === 'Old label' && input.classList.contains('winv-native-text'), 'native textbox did not take over the saved label');
      // EdgeHTML paints selected text over the native textbox even when the text is transparent.
      assert(input.selectionStart === 'Old label'.length && input.selectionEnd === 'Old label'.length,
        'HTML selection stays painted under the native text');
      assert(!entry.row.querySelector('.winv-preview-editor-heading') && input.getAttribute('aria-label'), 'editor kept a redundant heading or lost its accessible name');
    });
  });

  test('an outside action cancels the editor and restores the Set cell', function (f) {
    var entry = f.add('preview-outside'), other = f.add('outside-native-action', 'Other original', false);
    other.item.secondaryShown(true);
    return install().then(function () { return openEditor(entry); }).then(function (input) {
      assert(document.activeElement === input && entry.item.selected === 0, 'Set failed to focus the editor or pasted the item');
      return type(input, 'Discard on outside click');
    }).then(function () {
      var nativeAction = other.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view>.clipboard-history-items-list-item-action');
      visibleInRow(other, nativeAction);
      nativeAction.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      nativeAction.focus(); nativeAction.click(); return settle();
    }).then(function () {
      assert(!entry.row.querySelector('.winv-preview-editor') && !label(entry) && f.storage.length === 0, 'outside native action left or saved the inline draft');
      assert(editCell(entry) && !entry.row.querySelector('input'), 'outside action did not restore the Set cell');
      assert(other.item.nativeActionsClicked === 1 && entry.item.selected === 0 && other.item.selected === 0, 'outside pointer action was blocked or pasted the item');
      restored(f); originalIntact(entry);
    });
  });

  ['dark', 'light'].forEach(function (theme) {
    [180, 410].forEach(function (width) {
      test('full-width editor hides native actions and uses clipboard button colors: ' + theme + ' width=' + width, function (f) {
        var entry = f.add('full-width-' + theme + width), colors = theme === 'dark' ? {
          '--system-accent-color': 'rgb(200, 191, 255)', '--text-on-accent-color': 'rgb(32, 26, 48)',
          '--foreground-primary-rest-color': 'rgb(255, 255, 255)', '--input-button-fill-color-default': 'rgb(58, 58, 58)',
          '--input-button-fill-color-hover': 'rgb(68, 68, 68)', '--input-button-fill-color-pressed': 'rgb(48, 48, 48)',
          '--input-stroke-color-default': 'rgb(82, 82, 82)', '--input-stroke-color-secondary': 'rgb(64, 64, 64)',
          '--search-box-background': 'rgb(30, 30, 30)', '--search-box-border': 'rgb(82, 82, 82)'
        } : {
          '--system-accent-color': 'rgb(0, 95, 184)', '--text-on-accent-color': 'rgb(255, 255, 255)',
          '--foreground-primary-rest-color': 'rgb(26, 26, 26)', '--input-button-fill-color-default': 'rgb(255, 255, 255)',
          '--input-button-fill-color-hover': 'rgb(245, 245, 245)', '--input-button-fill-color-pressed': 'rgb(235, 235, 235)',
          '--input-stroke-color-default': 'rgb(210, 210, 210)', '--input-stroke-color-secondary': 'rgb(190, 190, 190)',
          '--search-box-background': 'rgb(255, 255, 255)', '--search-box-border': 'rgb(160, 160, 160)'
        };
        Object.keys(colors).forEach(function (key) { f.host.style.setProperty(key, colors[key]); });
        f.host.style.width = width + 'px';
        document.getElementById('viewmodel-css-variables').textContent = ':root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1}';
        var input;
        return install().then(function () { return openEditor(entry); }).then(function (opened) {
          input = opened;
          var secondary = entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view');
          var group = secondary.querySelector('.winv-preview-menu-actions');
          var nativeActions = secondary.querySelectorAll('.clipboard-history-items-list-item-action:not(.winv-preview-menu-actions)');
          Array.prototype.forEach.call(nativeActions, function (action) {
            assert(getComputedStyle(action).display === 'none', 'native paste/delete actions still occupy the active editor');
          });
          assert(group.getBoundingClientRect().width >= entry.row.getBoundingClientRect().width - 1, 'active editor cell does not span the card');
          assert(input.parentNode.getBoundingClientRect().width >= entry.row.getBoundingClientRect().width - 40, 'active label field is still confined to a menu column');
          // Windows draws its native textbox over the input's border box with its own
          // text inset. Like the native search box, the input itself has no padding or border.
          var inputStyle = getComputedStyle(input);
          ['paddingLeft', 'paddingTop', 'borderLeftWidth', 'borderTopWidth'].forEach(function (key) {
            assert(parseFloat(inputStyle[key]) === 0, 'input ' + key + ' offsets the native text from the HTML text');
          });
          var save = entry.row.querySelector('.winv-preview-save');
          var cancel = Array.prototype.filter.call(entry.row.querySelectorAll('.winv-preview-editor button'), function (button) { return button.textContent === 'Cancel'; })[0];
          assert(getComputedStyle(save).backgroundColor === colors['--system-accent-color'] &&
            getComputedStyle(save).color === colors['--text-on-accent-color'], 'Save does not use the clipboard accent colors');
          assert(getComputedStyle(cancel).backgroundColor === colors['--input-button-fill-color-default'] &&
            getComputedStyle(cancel).color === colors['--foreground-primary-rest-color'], 'Cancel does not use the native clipboard button colors');
          // EdgeHTML leaves this resolved scalar as calc(4px) and omits the shorthand.
          function corner(button) { return parseFloat(getComputedStyle(button).borderTopLeftRadius.replace(/^calc\(/, '')); }
          assert(corner(save) > 0 && corner(cancel) > 0,
            'editor buttons still use square browser-default styling');
          Array.prototype.forEach.call(entry.row.querySelectorAll('.winv-preview-editor input,.winv-preview-editor button'), function (control) { visibleInRow(entry, control); });
          return type(input, 'Full-width draft');
        }).then(function () {
          f.native.press('Escape'); return settle();
        }).then(function () {
          Array.prototype.forEach.call(entry.row.querySelectorAll('.clipboard-history-items-list-item-action:not(.winv-preview-menu-actions)'), function (action) {
            assert(getComputedStyle(action).display !== 'none', 'closing the editor did not restore native actions');
          });
          restored(f); originalIntact(entry);
        });
      });
    });
  });

  ['dark', 'light'].forEach(function (theme) {
    test('native textbox has opaque contrasting colors for empty text and reconfiguration: ' + theme, function (f) {
      var entry = f.add('native-colors-' + theme);
      f.host.style.backgroundColor = theme === 'dark' ? 'rgb(32, 32, 32)' : 'rgb(243, 243, 243)';
      f.host.style.color = theme === 'dark' ? 'white' : 'rgb(32, 32, 32)';
      f.host.style.setProperty('--search-box-background', theme === 'dark' ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.03)');
      function luminance(color) {
        var channels = [color.r, color.g, color.b].map(function (value) {
          value /= 255; return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
      }
      function readableBox() {
        var box = f.native.bridge.box;
        assert(box && box.foreground.a >= .99 && box.background.a >= .99 && box.backgroundWithEmptyText.a >= .99,
          'native textbox still delegates transparent foreground/background or empty-text background');
        [box.background, box.backgroundWithEmptyText].forEach(function (background) {
          var a = luminance(box.foreground), b = luminance(background);
          assert((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 4.5, 'native textbox text/background contrast is below 4.5:1');
        });
      }
      return install().then(function () { return openEditor(entry); }).then(function () {
        readableBox();
        f.native.model.configureDelegationTextBox(f.native.model.htmlDelegationTarget);
        readableBox();
        f.native.type('Native visible text'); f.native.type('');
        f.native.model.configureDelegationTextBox(f.native.model.htmlDelegationTarget);
        readableBox(); f.native.press('Escape'); return settle();
      }).then(function () { restored(f); });
    });
  });

  test('first-time editor survives real observer/timer turns, typing and save', function (f) {
    var entry = f.add('new-label');
    return install().then(function () { return openEditor(entry); }).then(function (input) {
      return type(input, 'Work note').then(function () {
        assert(entry.row.querySelector('.winv-preview-editor input') === input && input.value === 'Work note',
          'observer dismissed or replaced the editor while typing');
        return idle(entry);
      });
    }).then(function () {
      entry.row.querySelector('.winv-preview-save').click(); return settle();
    }).then(function () {
      assert(label(entry) === 'Work note', 'saved preview not displayed');
      assert(!entry.row.querySelector('.winv-preview-editor'), 'save left editor open');
      originalIntact(entry);
      return idle(entry);
    });
  });

  test('native floating menu displaces content but editor input and buttons remain visible', function (f) {
    var entry = f.add('floating');
    return install().then(function () { return save(entry, 'Existing'); }).then(function () {
      return openEditor(entry);
    }).then(function () {
      var content = entry.row.querySelector('.clipboard-history-items-list-item-content');
      assert(content.classList.contains('clipboard-history-items-list-item-overlap-secondary-view'), 'native menu-open class missing');
      assert(content.getBoundingClientRect().left < entry.row.getBoundingClientRect().left - 100,
        'fixture did not reproduce the native displaced content pane');
      var controls = entry.row.querySelectorAll('.winv-preview-editor input,.winv-preview-editor button');
      assert(controls.length === 4, 'expected input, Clear, Save and Cancel');
      Array.prototype.forEach.call(controls, function (control) { visibleInRow(entry, control); });
      samples.push({ name: 'floating editor', rowHeight: entry.row.getBoundingClientRect().height,
        inputWidth: controls[0].getBoundingClientRect().width, visibleControls: controls.length });
      return idle(entry);
    });
  });

  test('duplicate originals have independent exact-ID set, edit and clear metadata', function (f) {
    var first = f.add('duplicate/one', 'Duplicate original'), second = f.add('duplicate/two', 'Duplicate original');
    return install().then(function () { return save(first, 'First'); }).then(function () {
      assert(!label(second), 'first label leaked to duplicate'); return save(second, 'Second');
    }).then(function () { return save(first, 'Edited'); }).then(function () {
      assert(label(first) === 'Edited' && label(second) === 'Second', 'editing affected the other ID');
      return openEditor(second);
    }).then(function () {
      second.row.querySelector('.winv-preview-clear').click(); return settle();
    }).then(function () {
      assert(!label(second) && label(first) === 'Edited', 'clear affected wrong ID');
      assert(f.storage.getItem(storageKey(first.item.id)) === 'Edited' && f.storage.length === 1, 'storage is not exact-ID metadata');
      assert(JSON.stringify(f.storage.values).indexOf(first.original) < 0, 'stored original clipboard text');
      originalIntact(first); originalIntact(second);
      first.item.secondaryShown(false); return settle();
    }).then(function () {
      first.row.click();
      assert(first.item.selected === 1 && second.item.selected === 0, 'native row selection lost original identity');
    });
  });

  test('only pinned text with available ID and bindings gets custom actions', function (f) {
    var entries = [f.add('unpinned', 'Unpinned', false), f.add('image', 'Image', true, 'image'),
      f.add('none', 'None', true, 'none'), f.add(undefined, 'No ID'), f.add('changed-binding')];
    delete entries[4].item.previewType;
    return install().then(function () {
      return Promise.all(entries.map(openMenu));
    }).then(function () {
      entries.forEach(function (entry) {
        assert(!entry.row.querySelector('.winv-preview-menu-actions,.winv-preview-label'), 'ineligible row got custom preview UI');
      });
      assert(entries[1].row.querySelector('.synthetic-image') && entries[2].row.querySelector('.clipboard-history-items-list-item-no-preview'),
        'non-text native content was masked');
    });
  });

  test('close/reopen restores metadata from storage to the same ID', function (f) {
    var first = f.add('persistent', 'Original'), other = f.add('other', 'Original');
    return install().then(function () { return save(first, 'Persistent label'); }).then(function () {
      script(scalingAssets.restore);
      assert(!window.__winvPanelTweaks, 'disable left cached labels installed');
      first.item.secondaryShown(false); other.item.secondaryShown(false);
      ko.removeNode(first.row); ko.removeNode(other.row);
      f.list.items([]); // Reload while no subscriptions are installed, not deletion.
      first = f.add('persistent', 'Original'); other = f.add('other', 'Original');
      return install();
    }).then(function () {
      assert(label(first) === 'Persistent label' && !label(other), 'close/reopen lost exact-ID persistence');
      originalIntact(first);
    });
  });

  test('native write failure keeps the editor draft and a retry persists it', function (f) {
    var entry = f.add('failed-save'), input;
    return install().then(function () { return openEditor(entry); }).then(function (field) {
      input = field; return type(input, 'Retry this draft');
    }).then(function () {
      f.failStore = true; entry.row.querySelector('.winv-preview-save').click(); return settle();
    }).then(function () {
      assert(entry.row.querySelector('input') === input && input.value === 'Retry this draft', 'failed save lost the editor/draft');
      assert(entry.row.querySelector('[role=alert]').textContent && !label(entry) && f.storage.length === 0, 'failed save looked successful');
      f.failStore = false; entry.row.querySelector('.winv-preview-save').click(); return settle();
    }).then(function () {
      assert(!entry.row.querySelector('input') && label(entry) === 'Retry this draft', 'retry did not close the saved editor');
      assert(f.storage.getItem(storageKey(entry.item.id)) === 'Retry this draft', 'retry did not reach native storage');
    });
  });

  test('without native label config, labels are off and the other tweaks still install', function (f) {
    var entry = f.add('foreign-page');
    assert(script(Object.assign({}, config, { foreignPage: true })) === 'installed', 'other tweaks did not install');
    return settle().then(function () { return openMenu(entry); }).then(function () {
      assert(window.__winvPanelTweaks && window.__winvPanelTweaks.pinnedPass, 'pinned view was not installed');
      assert(!editCell(entry) && !label(entry), 'labels appeared without native label config');
      assert(!(f.storeMessages || []).length && !document.querySelector('.winv-preview-store-frame'), 'page sent label messages without a token');
    });
  });

  test('saving a pending value again waits for its native acknowledgement', function (f) {
    var entry = f.add('pending-save');
    return install().then(function () { f.holdStoreOp = 'set'; return save(entry, 'Pending label'); }).then(function () {
      assert(f.heldStore.length === 1 && entry.row.querySelector('input'), 'write was not held pending');
      entry.row.querySelector('.winv-preview-cancel').click(); return settle();
    }).then(function () { return openEditor(entry); }).then(function () {
      entry.row.querySelector('.winv-preview-save').click(); return settle();
    }).then(function () {
      assert(entry.row.querySelector('input') && entry.row.querySelector('.winv-preview-save').disabled, 'optimistic value falsely counted as saved');
      f.holdStoreOp = null; f.failStore = true;
      window.__winvTestPreviewStoreMessage(f.heldStore.shift()); return settle();
    }).then(function () {
      assert(entry.row.querySelector('input') && entry.row.querySelector('[role=alert]').textContent && f.storage.length === 0, 'rejected shared write looked successful');
      f.failStore = false; entry.row.querySelector('.winv-preview-save').click(); return settle();
    }).then(function () { assert(!entry.row.querySelector('input') && label(entry) === 'Pending label', 'pending save could not be retried'); });
  });

  test('disable stops queued writes before the transport handler can be detached', function (f) {
    var entry = f.add('queued-disable'), documentBefore = document;
    return install().then(function () { return openEditor(entry); }).then(function (input) { return type(input, 'Pending draft'); }).then(function () {
      var before = f.storeMessages.length;
      entry.row.querySelector('.winv-preview-save').click();
      window.__winvPanelTweaks.previewStoreStop();
      script(scalingAssets.restore);
      return settle().then(function () {
        assert(f.storeMessages.length === before && !window.__winvPanelTweaks && document === documentBefore, 'disposed queue sent a late navigation');
        assert(!document.querySelector('.winv-preview-store-frame'), 'disable left the message frame behind');
      });
    });
  });

  test('native clear failure preserves the saved label and can be retried', function (f) {
    var entry = f.add('failed-clear'); f.storage.setItem(storageKey(entry.item.id), 'Keep until deleted');
    return install().then(function () { return openEditor(entry); }).then(function () {
      f.failStore = true; entry.row.querySelector('.winv-preview-clear').click(); return settle();
    }).then(function () {
      assert(entry.row.querySelector('input') && f.storage.getItem(storageKey(entry.item.id)) === 'Keep until deleted', 'failed Clear lost saved metadata');
      f.failStore = false; entry.row.querySelector('.winv-preview-clear').click(); return settle();
    }).then(function () { assert(!entry.row.querySelector('input') && !label(entry) && f.storage.length === 0, 'Clear retry did not persist removal'); });
  });

  test('missing native acknowledgement times out without losing the editor draft', function (f) {
    var entry = f.add('missing-ack');
    return install().then(function () { return openEditor(entry); }).then(function (input) { return type(input, 'Unsaved draft'); }).then(function () {
      f.dropStore = true; entry.row.querySelector('.winv-preview-save').click();
      return new Promise(function (resolve) { setTimeout(resolve, 2200); });
    }).then(function () {
      var input = entry.row.querySelector('input');
      assert(input && input.value === 'Unsaved draft' && entry.row.querySelector('[role=alert]').textContent, 'timeout lost the draft or hid failure');
      assert(!entry.row.querySelector('.winv-preview-save').disabled && f.storage.length === 0, 'timeout prevented retry or falsely persisted');
    });
  });

  test('an acknowledgement from another installation cannot finish this save', function (f) {
    var entry = f.add('stale-ack'), request;
    return install().then(function () { return openEditor(entry); }).then(function (input) { return type(input, 'Current draft'); }).then(function () {
      f.dropStore = true; entry.row.querySelector('.winv-preview-save').click(); return settle();
    }).then(function () {
      request = f.storeMessages[f.storeMessages.length - 1];
      window.__winvPanelTweaks.previewStoreResult({ session: 'older-installation', request: request.request, ok: true });
      return settle();
    }).then(function () {
      assert(entry.row.querySelector('input') && entry.row.querySelector('.winv-preview-save').disabled, 'stale acknowledgement finished the current save');
      f.storage.setItem(storageKey(entry.item.id), 'Current draft');
      window.__winvPanelTweaks.previewStoreResult({ session: request.session, request: request.request, ok: true });
      return settle();
    }).then(function () { assert(!entry.row.querySelector('input') && label(entry) === 'Current draft', 'matching acknowledgement did not finish'); });
  });

  test('unpinned rows without labels cause no repeated native writes', function (f) {
    f.add('never-labeled', 'Unpinned original', false);
    return install().then(function () {
      var writes = f.storeMessages.filter(function (request) { return request.op === 'set'; }).length;
      window.__winvPanelTweaks.pinnedPass(); return settle().then(function () {
        assert(writes === 0 && f.storeMessages.filter(function (request) { return request.op === 'set'; }).length === 0, 'unlabeled rows repeatedly wrote native storage');
      });
    });
  });

  test('unpin while editing closes the editor, clears storage and restores native preview', function (f) {
    var entry = f.add('unpin');
    return install().then(function () { return save(entry, 'Temporary'); }).then(function () { return openEditor(entry); }).then(function () {
      entry.item.isPinned(false); return settle();
    }).then(function () {
      assert(!label(entry) && !entry.row.querySelector('.winv-preview-editor,.winv-preview-menu-actions'), 'unpin left preview UI');
      assert(f.storage.length === 0, 'unpin left storage'); originalIntact(entry);
      entry.item.isPinned(true); return settle();
    }).then(function () { assert(!label(entry), 'repin revived deleted metadata'); return idle(entry); });
  });

  test('arrayChange deletion clears only the removed exact history ID', function (f) {
    var first = f.add('delete-one'), second = f.add('keep-two');
    return install().then(function () { return save(first, 'Delete'); }).then(function () { return save(second, 'Keep'); }).then(function () {
      f.list.items.remove(first.item); ko.removeNode(first.row); return settle();
    }).then(function () {
      assert(f.storage.getItem(storageKey(first.item.id)) === null && f.storage.getItem(storageKey(second.item.id)) === 'Keep',
        'exact deletion removed the wrong metadata');
      assert(label(second) === 'Keep', 'surviving duplicate lost label');
    });
  });

  test('final arrayChange deletion also clears metadata', function (f) {
    var entry = f.add('array-final');
    return install().then(function () { return save(entry, 'Final'); }).then(function () {
      f.list.items.remove(entry.item); ko.removeNode(entry.row); return settle();
    }).then(function () { assert(f.storage.length === 0, 'final array deletion left metadata'); });
  });

  test('emptying and refilling the same items array keeps labels', function (f) {
    var first = f.add('refill-a'), second = f.add('refill-b');
    return install().then(function () { return save(first, 'First'); }).then(function () { return save(second, 'Second'); }).then(function () {
      f.list.items([]); return settle();
    }).then(function () {
      assert(f.storage.length === 2, 'bulk-emptied array erased labels');
      f.list.items([first.item, second.item]); return settle();
    }).then(function () {
      assert(f.storage.length === 2 && label(first) === 'First' && label(second) === 'Second', 'refilled array lost labels');
    });
  });

  test('installed final-item list-to-message replacement clears authoritative empty history', function (f) {
    var entry = f.add('message-final'), deletions = 0;
    var sub = f.list.items.subscribe(function () { deletions++; }, null, 'arrayChange');
    return install().then(function () { return save(entry, 'Final'); }).then(function () {
      // Include metadata from a previous opening to prove authoritative empty
      // cleans persistent IDs that are not represented by the current DOM.
      f.storage.setItem(storageKey('previous-opening'), 'Old display metadata');
      f.storage.setItem('unrelated-setting', 'preserve');
      f.owner.updateViewListBinding(7, {}, [{ items: [], status: 2 }], [], {});
      return settle();
    }).then(function () {
      sub.dispose();
      assert(f.owner.viewLists()[0].messageViewModel.resultStatus === 2, 'installed binding did not create message view');
      assert(f.owner.viewLists()[0].config.header.template === 'category-header-template', 'installed factory did not replace the header template');
      assert(f.list.items()[0] === entry.item && deletions === 0, 'fixture accidentally tested items([]) instead of replacement');
      assert(f.storage.getItem(storageKey(entry.item.id)) === null && f.storage.getItem(storageKey('previous-opening')) === null,
        'authoritative empty history left preview storage');
      assert(f.storage.getItem('unrelated-setting') === 'preserve', 'deleted unrelated local storage');
      assert(!label(entry), 'old detached list kept a visible label'); originalIntact(entry);
    });
  });

  test('transient empty viewLists and full-list reloads preserve labels', function (f) {
    var entry = f.add('reload');
    return install().then(function () { return save(entry, 'Keep through reload'); }).then(function () {
      f.replace(null); return settle();
    }).then(function () {
      assert(f.storage.length === 1, 'transient viewLists([]) erased metadata');
      f.replace(makeList()); return settle();
    }).then(function () {
      assert(f.storage.length === 1, 'replacement empty list erased metadata');
      f.replace(makeList([entry.item])); return settle();
    }).then(function () { assert(label(entry) === 'Keep through reload', 'populated reload lost label'); });
  });

  test('disabled-history and unrelated message views do not imply deletion', function (f) {
    var entry = f.add('not-empty');
    return install().then(function () { return save(entry, 'Preserved'); }).then(function () {
      f.owner.updateViewListBinding(7, {}, [{ items: [], status: 1 }], [], {}); return settle();
    }).then(function () {
      assert(f.storage.length === 1, 'history-disabled message erased metadata');
      f.replace({ config: { datasource: 6, header: { template: 'category-header-template' } }, messageViewModel: { resultStatus: 2 } });
      return settle();
    }).then(function () { assert(f.storage.length === 1, 'unrelated message erased metadata'); });
  });

  test('missing expanded-view binding fails soft while normal editing works', function (f) {
    var entry = f.add('missing-owner');
    delete root.expandedViewModel;
    return install().then(function () { return save(entry, 'Live label'); }).then(function () {
      assert(label(entry) === 'Live label', 'missing owner broke normal label editing');
    });
  });

  test('disable restores native inline action count and floating menu geometry', function (f) {
    var entry = f.add('disable-count'), nativeWidth;
    entry.item.secondaryShown(true);
    nativeWidth = entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view').getBoundingClientRect().width;
    return install().then(function () {
      assert(entry.row.style.getPropertyValue('--secondary-view-item-count') === '3', 'custom action did not increase count');
      script(scalingAssets.restore); return settle();
    }).then(function () {
      assert(entry.row.style.getPropertyValue('--secondary-view-item-count') === '2', 'disable left +1 action count');
      assert(!entry.row.querySelector('.winv-preview-menu-actions'), 'disable left action group');
      var width = entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view').getBoundingClientRect().width;
      assert(Math.abs(width - nativeWidth) < 0.12, 'disable left wider secondary geometry');
    });
  });

  test('disable restores inherited count without adding an inline override', function (f) {
    var entry = f.add('inherited-count');
    entry.item.secondaryShown(true);
    entry.row.style.removeProperty('--secondary-view-item-count');
    f.host.style.setProperty('--secondary-view-item-count', '2');
    return install().then(function () {
      script(scalingAssets.restore); return settle();
    }).then(function () {
      assert(entry.row.style.getPropertyValue('--secondary-view-item-count') === '', 'disable left an inline override');
      assert(getComputedStyle(entry.row).getPropertyValue('--secondary-view-item-count').trim() === '2', 'inherited native count was lost');
    });
  });

  test('keyboard Enter on Cancel dismisses without saving typed changes', function (f) {
    var entry = f.add('keyboard-cancel');
    return install().then(function () { return save(entry, 'Original label'); }).then(function () { return openEditor(entry); }).then(function (input) {
      return type(input, 'Must not save');
    }).then(function () {
      var cancel = Array.prototype.filter.call(entry.row.querySelectorAll('.winv-preview-editor button'), function (button) { return button.textContent === 'Cancel'; })[0];
      return enter(cancel);
    }).then(function () {
      assert(label(entry) === 'Original label' && !entry.row.querySelector('.winv-preview-editor'), 'keyboard Cancel saved or left editor');
      assert(f.storage.getItem(storageKey(entry.item.id)) === 'Original label', 'Cancel changed stored label');
    });
  });

  test('keyboard Enter on Clear clears instead of saving typed text', function (f) {
    var entry = f.add('keyboard-clear');
    return install().then(function () { return save(entry, 'Clear me'); }).then(function () { return openEditor(entry); }).then(function (input) {
      return type(input, 'Must not save');
    }).then(function () { return enter(entry.row.querySelector('.winv-preview-clear')); }).then(function () {
      assert(!label(entry) && f.storage.length === 0 && !entry.row.querySelector('.winv-preview-editor'), 'keyboard Clear saved or left metadata');
      originalIntact(entry);
    });
  });

  test('saving an empty field removes the label', function (f) {
    var entry = f.add('keyboard-empty-clear');
    return install().then(function () { return save(entry, 'Clear me'); }).then(function () { return openEditor(entry); }).then(function (input) {
      return type(input, '');
    }).then(function () { return enter(entry.row.querySelector('.winv-preview-save')); }).then(function () {
      assert(!label(entry) && f.storage.length === 0 && !entry.row.querySelector('.winv-preview-editor'), 'empty Save left metadata or the editor');
      originalIntact(entry);
    });
  });

  test('keyboard Enter on Save explicitly activates the focused button from a host notification', function (f) {
    var entry = f.add('keyboard-save');
    return install().then(function () { return openEditor(entry); }).then(function (input) { return type(input, 'Keyboard save'); }).then(function () {
      return enter(entry.row.querySelector('.winv-preview-save'));
    }).then(function () { assert(label(entry) === 'Keyboard save', 'keyboard Save failed'); });
  });

  test('input Enter saves and Escape dismisses without modifying the original item', function (f) {
    var entry = f.add('input-keys');
    return install().then(function () { return openEditor(entry); }).then(function (input) {
      return type(input, 'Input save').then(function () { return enter(input); });
    }).then(function () {
      assert(label(entry) === 'Input save', 'input Enter did not save'); return openEditor(entry);
    }).then(function (input) {
      return type(input, 'Must not save').then(function () {
        f.native.press('Escape'); return settle();
      });
    }).then(function () {
      assert(label(entry) === 'Input save' && !entry.row.querySelector('.winv-preview-editor'), 'Escape changed the label'); originalIntact(entry);
    });
  });

  test('blocked legacy storage does not affect native persistence or empty cleanup', function (f) {
    var entry = f.add('no-storage');
    Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { throw new Error('Synthetic storage unavailable'); } });
    return install().then(function () { return save(entry, 'Native label'); }).then(function () {
      assert(label(entry) === 'Native label' && f.storage.getItem(storageKey(entry.item.id)) === 'Native label', 'blocked legacy storage broke native persistence');
      f.owner.updateViewListBinding(7, {}, [{ items: [], status: 2 }], [], {}); return settle();
    }).then(function () { assert(!label(entry) && f.storage.length === 0, 'empty history did not clear native metadata'); });
  });

  function installClipboardShortcuts() {
    assert(script(Object.assign({}, config, { clipboardSearch: true, quickPaste: true })) === 'installed',
      'clipboard shortcuts did not install');
    return settle();
  }

  test('clipboard search clears on the first Escape and closes only on the second', function (f) {
    var entry = f.add('search-escape', 'needle');
    return installClipboardShortcuts().then(function () {
      f.host.querySelector('.winv-search-input').focus();
      return settle();
    }).then(function () {
      f.native.type('needle');
      f.native.press('Escape');
      return settle();
    }).then(function () {
      assert(f.host.querySelector('.winv-search-input').value === '', 'Escape left a search filter');
      assert(f.native.stats.collapses === 0, 'first Escape closed the clipboard');
      f.native.type('needle');
      f.native.press('ArrowDown');
      assert(document.activeElement === entry.row, 'Down did not focus the matching row');
      f.native.press('Escape');
      return settle();
    }).then(function () {
      assert(f.host.querySelector('.winv-search-input').value === '', 'Escape from a row left the filter active');
      assert(f.native.stats.collapses === 0, 'Escape from filtered results closed the clipboard');
      f.native.press('Escape');
      assert(f.native.stats.collapses === 1, 'second Escape did not close the clipboard');
    });
  });

  test('clipboard search updates badges when native preview text arrives after filtering', function (f) {
    var entry = f.add('search-delayed', 'Loading');
    return installClipboardShortcuts().then(function () {
      f.host.querySelector('.winv-search-input').focus();
      return settle();
    }).then(function () {
      f.native.type('needle');
      return settle();
    }).then(function () {
      assert(entry.row.hasAttribute('data-winv-hidden'), 'nonmatching row was visible');
      entry.item.label('A needle');
      return settle();
    }).then(function () {
      assert(entry.row.getAttribute('data-winv-index') === '1', 'delayed match stayed hidden or unnumbered');
    });
  });

  test('clipboard search shortcut does not swallow the next native Escape request', function (f) {
    f.add('search-shortcut');
    return installClipboardShortcuts().then(function () {
      f.host.querySelector('.winv-search-input').focus();
      return settle();
    }).then(function () {
      f.native.shortcut(70, true, 8);
      return settle();
    }).then(function () {
      assert(document.activeElement === f.host.querySelector('.winv-search-input'), 'Ctrl+F did not focus search');
      assert(f.native.stats.collapses === 0, 'Ctrl+F closed the clipboard');
      f.native.press('Escape');
      assert(f.native.stats.collapses === 1, 'Ctrl+F swallowed a later Escape');
    });
  });

  test('clipboard search pastes once on Alt release and skips a row filtered out while Alt is held', function (f) {
    var first = f.add('first', 'Apple'), second = f.add('second', 'Banana');
    var third = f.add('third', 'Orange');
    return installClipboardShortcuts().then(function () {
      f.host.querySelector('.winv-search-input').focus();
      return settle();
    }).then(function () {
      [96, 98, 99, 99].forEach(function (digit) {
        f.native.shortcut(digit, true, 64);
        f.native.shortcut(digit, false, 64);
      });
      f.native.shortcut(18, false, 0);
      assert(first.item.selected + second.item.selected + third.item.selected === 0, 'Alt+0233 pasted a row');
      f.native.shortcut(49, true, 64);
      f.native.shortcut(49, false, 64);
      assert(first.item.selected === 0, 'pasted before Alt release');
      f.native.notify('DelegationTextBoxTextChanged', 'banana');
      f.native.shortcut(18, false, 0);
      assert(first.item.selected === 0 && second.item.selected === 0, 'filter redirected a pending paste');
      f.native.shortcut(97, true, 64);
      f.native.shortcut(97, false, 64);
      assert(second.item.selected === 0, 'numpad pasted before Alt release');
      f.native.shortcut(18, false, 0);
      f.native.shortcut(18, false, 0);
      assert(first.item.selected === 0 && second.item.selected === 1, 'filtered quick-paste selected the wrong row or count');
      assert(f.native.stats.collapses === 0, 'quick-paste requested an unhandled keyboard collapse');
      f.native.shortcut(49, true, 64);
      f.native.model.isViewPresentedToUsers(false);
      f.native.shortcut(18, false, 0);
      assert(second.item.selected === 1, 'quick-paste fired on a hidden panel');
    });
  });

  test('clipboard search cancels queued quick-paste when editing a label', function (f) {
    var entry = f.add('search-edit');
    return installClipboardShortcuts().then(function () {
      f.native.shortcut(49, true, 64);
      return openEditor(entry);
    }).then(function () {
      f.native.shortcut(18, false, 0);
      f.native.press('Escape');
      return settle();
    }).then(function () {
      f.native.shortcut(18, false, 0);
      assert(entry.item.selected === 0, 'a stale Alt release pasted after editing');
    });
  });

  function restored(f) {
    var d = f.native.model;
    assert(!d.htmlDelegationTarget && !d.isDelegationRequested() && !d.isSearchBoxVisible() && !d.isUserWorkingOnDelegationTextBox(),
      'editor left delegation target/request/availability/focus state behind');
    assert(!f.native.bridge.active && !f.native.bridge.box, 'native text box or delegation stayed open');
    assert(f.native.stats.collapses === 0, 'editor keyboard requested native collapse');
    if (f.resources) {
      var resources = f.resources();
      assert(resources.listeners === 0 && resources.frames === 0, 'teardown left movement listeners or animation frames');
    }
  }

  test('installed host notifications collapse ordinary typing without delegation and safely type with the editor', function (f) {
    var entry = f.add('native-typing');
    f.native.letter();
    assert(f.native.stats.collapses === 1, 'fixture failed to reproduce native UnhandledKeyboardInput collapse');
    f.native.stats.collapses = 0;
    f.native.model.startKeyNotification();
    return install().then(function () { return openEditor(entry); }).then(function (input) {
      assert(f.native.model.keyEventListeningState() === 2, 'editor did not enter HandlingForDelegationTextBox');
      assert(f.native.bridge.box && f.native.bridge.box.acceptsReturn === false && f.native.bridge.box.width > 0,
        'native delegation text box was not configured for the editor');
      assert(['transparent', 'rgba(0, 0, 0, 0)'].indexOf(getComputedStyle(input).color) >= 0,
        'styled input duplicates the native delegated text');
      return type(input, 'Text from native notifications');
    }).then(function () {
      f.native.press('Enter'); return settle();
    }).then(function () {
      assert(label(entry) === 'Text from native notifications', 'native text updates did not reach saved metadata');
      assert(f.native.events.some(function (event) { return event.key === 'Enter' && !event.trusted; }), 'host did not create untrusted keyboard events');
      restored(f); originalIntact(entry);
    });
  });

  test('host Tab and Shift+Tab wrap only within the editor without test-supplied focus or clicks', function (f) {
    var entry = f.add('native-tab');
    f.storage.setItem(storageKey(entry.item.id), 'Existing');
    return install().then(function () { return openEditor(entry); }).then(function (input) {
      var controls = Array.prototype.slice.call(entry.row.querySelectorAll('.winv-preview-editor input,.winv-preview-editor button'));
      assert(document.activeElement === input && controls.length === 4, 'unexpected initial editor focus');
      f.native.press('Tab', true);
      assert(document.activeElement === controls[3], 'Shift+Tab did not wrap to Cancel');
      f.native.press('Tab');
      assert(document.activeElement === input, 'Tab did not wrap back to input');
      for (var index = 1; index <= controls.length * 2; index++) {
        f.native.press('Tab');
        assert(document.activeElement === controls[index % controls.length], 'host Tab escaped or skipped a control');
      }
      assert(f.native.stats.documentKeys === 0 && f.native.stats.collapses === 0, 'editor keys escaped to document/native handling');
      f.native.press('Escape'); return settle();
    }).then(function () { restored(f); });
  });

  ['save', 'cancel', 'escape', 'unpin', 'delete', 'detach', 'disable', 'reinstall', 'hide', 'empty-history'].forEach(function (action) {
    test('native delegation restores after editor ' + action, function (f) {
      var entry = f.add('teardown-' + action);
      f.monitorResources();
      return install().then(function () { return openEditor(entry); }).then(function (input) {
        return type(input, 'Draft');
      }).then(function () {
        if (action === 'save') f.native.press('Enter');
        else if (action === 'cancel') {
          f.native.press('Tab', true); f.native.press('Enter');
        } else if (action === 'escape') f.native.press('Escape');
        else if (action === 'unpin') entry.item.isPinned(false);
        else if (action === 'delete') f.list.items.remove(entry.item);
        else if (action === 'detach') ko.removeNode(entry.row);
        else if (action === 'disable') script(scalingAssets.restore);
        else if (action === 'reinstall') script(config);
        else if (action === 'hide') f.native.model.isViewPresentedToUsers(false);
        else f.owner.updateViewListBinding(7, {}, [{ items: [], status: 2 }], [], {});
        return settle();
      }).then(function () {
        assert(!entry.row.querySelector('.winv-preview-editor'), 'teardown left editor DOM');
        restored(f); originalIntact(entry);
      });
    });
  });

  test('closing editor restores a previous native delegation target and its text', function (f) {
    var entry = f.add('restore-target'), previousInput = document.createElement('input');
    var previous = { htmlTextBox: previousInput, htmlTextBinding: ko.observable('Previous delegated text') };
    f.host.appendChild(previousInput);
    var d = f.native.model;
    d.isSearchBoxVisible(true);
    return d.startDelegationAsync(previous, 7).then(function () { return install(); }).then(function () {
      return openEditor(entry);
    }).then(function (input) { return type(input, 'Private draft'); }).then(function () {
      f.native.press('Escape'); return settle();
    }).then(function () {
      assert(d.htmlDelegationTarget === previous && d.isDelegationRequested() && d.isSearchBoxVisible(), 'previous delegation was not restored');
      assert(previous.htmlTextBinding() === 'Previous delegated text' && f.native.bridge.box.text === 'Previous delegated text',
        'editor changed the previous target text');
      return d.stopDelegationAsync(7);
    }).then(function () { d.isSearchBoxVisible(false); });
  });

  test('native composition suppresses editor commands until the composition ends', function (f) {
    var entry = f.add('composition');
    return install().then(function () { return openEditor(entry); }).then(function (input) {
      f.native.notify('DelegationTextBoxCompositionStarted', '');
      assert(f.native.model.keyEventListeningState() === 0, 'native composition did not suspend notification handling');
      f.native.press('Enter'); f.native.press('Escape');
      var composing = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      Object.defineProperty(composing, 'isComposing', { value: true });
      assert(input.dispatchEvent(composing), 'editor prevented the IME composition default');
      assert(entry.row.querySelector('.winv-preview-editor'), 'composition key dismissed or saved the editor');
      f.native.notify('DelegationTextBoxTextChanged', 'Synthetic IME text');
      f.native.notify('DelegationTextBoxCompositionEnded', '');
      f.native.press('Enter'); return settle();
    }).then(function () {
      assert(label(entry) === 'Synthetic IME text', 'composed text was lost'); restored(f);
    });
  });

  ['missing', 'rejecting'].forEach(function (mode) {
    test('unsupported ' + mode + ' delegation host fails soft and cleans up', function (f) {
      var entry = f.add('unsupported-' + mode);
      if (mode === 'missing') delete root.delegationModel;
      else f.native.model.startDelegationAsync = function () { return Promise.reject(new Error('Synthetic unsupported API')); };
      return install().then(function () { return openEditor(entry); }).then(function (input) {
        // Browser fallback only: supported-host typing scenarios above and all
        // existing preview tests use native key/text notifications instead.
        input.value = 'HTML fallback'; input.dispatchEvent(new Event('input', { bubbles: true }));
        entry.row.querySelector('.winv-preview-save').click(); return settle();
      }).then(function () {
        assert(label(entry) === 'HTML fallback', 'unsupported host broke ordinary HTML editing'); restored(f);
      });
    });
  });

  function spacer(parent, height) {
    var element = document.createElement('div'); element.style.height = height + 'px'; parent.appendChild(element);
    return element;
  }
  function alignedNativeBox(f, input) {
    var box = f.native.bridge.box, position = f.native.model.getTextBoxPositionAndSize();
    assert(box && f.native.model.htmlDelegationTarget.htmlTextBox === input, 'native box is not editing this input');
    ['left', 'top', 'width', 'height'].forEach(function (key) {
      assert(Math.abs(box[key] - position[key]) < 1, 'native box ' + key + ' is stale');
    });
    assert(box.foreground.a > 0.99, 'native text was configured from hidden HTML text');
    return box;
  }
  function preservedAfterMove(f, entry, oldInput, before, moved, source) {
    assert(Math.abs(moved - before) >= 10, source + ' did not actually move the HTML input');
    assert(!entry.row.querySelector('.winv-preview-editor') && f.native.bridge.box === null, source + ' left a stale native text box');
    assert(!oldInput.classList.contains('winv-native-text'), 'closing moved editor left HTML text hidden');
    assert(label(entry) === 'Saved label' && f.storage.getItem(storageKey(entry.item.id)) === 'Saved label', 'movement erased the saved label');
    restored(f); originalIntact(entry);
    samples.push({ name: 'native textbox movement', source: source, beforeTop: before, movedTop: moved, boxClosed: true });
  }

  ['ancestor', 'document'].forEach(function (kind) {
    test('true ' + kind + ' scrolling closes a moved native textbox and preserves saved metadata', function (f) {
      f.add('preceding-unpinned', 'Preceding unpinned row', false);
      var entry = f.add('scroll-' + kind), scroller = kind === 'ancestor' ? f.wrapScroll(240) : null;
      spacer(f.host, 1600); f.storage.setItem(storageKey(entry.item.id), 'Saved label'); f.monitorResources();
      var input, before, moved;
      return install().then(function () { return openEditor(entry); }).then(function (opened) {
        input = opened; return type(input, 'Unsaved draft');
      }).then(function () {
        var box = alignedNativeBox(f, input); before = input.getBoundingClientRect().top;
        if (scroller) scroller.scrollTop += 35;
        else window.scrollTo(0, window.pageYOffset + 35);
        moved = input.getBoundingClientRect().top;
        assert(Math.abs(box.top - moved) >= 10, 'fixture did not reproduce the stale native overlay position');
        return settle();
      }).then(function () { preservedAfterMove(f, entry, input, before, moved, kind + ' scroll'); });
    });
  });

  test('Pinned toggle with an unpinned preceding row closes the moved native textbox', function (f) {
    var preceding = f.add('preceding-unpinned', 'Preceding unpinned row', false), entry = f.add('filter-movement');
    f.storage.setItem(storageKey(entry.item.id), 'Saved label'); f.monitorResources();
    var input, before;
    assert(script(Object.assign({}, config, { pinnedButton: true })) === 'installed', 'Pinned fixture install failed');
    return settle().then(function () { return openEditor(entry); }).then(function (opened) {
      input = opened; return type(input, 'Unsaved filtered draft');
    }).then(function () {
      alignedNativeBox(f, input); before = entry.row.getBoundingClientRect().top;
      var toggle = f.host.querySelector('.winv-pinned-action button');
      assert(toggle, 'native header fixture has no Pinned toggle'); toggle.click(); return settle();
    }).then(function () {
      assert(getComputedStyle(preceding.row).display === 'none', 'Pinned toggle did not hide the preceding unpinned row');
      preservedAfterMove(f, entry, input, before, entry.row.getBoundingClientRect().top, 'Pinned filter');
      return openEditor(entry);
    }).then(function (reopened) {
      alignedNativeBox(f, reopened);
      assert(reopened.value === 'Saved label', 'reopening after movement did not restore saved label');
      return type(reopened, 'New stable draft');
    }).then(function () {
      f.native.press('Escape'); return settle();
    }).then(function () { restored(f); });
  });

  test('stable typing, focus changes and unrelated true scrolling keep native text aligned and opaque', function (f) {
    var entry = f.add('stable-rectangle'), unrelated = document.createElement('div');
    unrelated.style.height = '24px'; unrelated.style.overflow = 'auto'; spacer(unrelated, 300); f.host.appendChild(unrelated);
    f.storage.setItem(storageKey(entry.item.id), 'Saved label'); f.monitorResources();
    var input, box, before;
    return install().then(function () { return openEditor(entry); }).then(function (opened) {
      input = opened; box = alignedNativeBox(f, input); before = input.getBoundingClientRect().top;
      return type(input, 'Stable native draft');
    }).then(function () {
      f.native.press('Tab'); f.native.press('Tab', true); unrelated.scrollTop = 30;
      assert(unrelated.scrollTop === 30, 'unrelated fixture did not actually scroll'); return settle();
    }).then(function () {
      assert(entry.row.querySelector('.winv-preview-editor input') === input && input.value === 'Stable native draft', 'stable interaction dismissed or replaced the editor');
      assert(Math.abs(input.getBoundingClientRect().top - before) < 1 && f.native.bridge.box === box, 'stable interaction reconfigured or moved the native box');
      alignedNativeBox(f, input);
      assert(f.resources().listeners === 2 && f.resources().frames === 1, 'movement guards were duplicated or lost');
      f.native.press('Escape'); return settle();
    }).then(function () { restored(f); });
  });

  test('closing a moved editor restores a previous native target with opaque text and current geometry', function (f) {
    f.add('preceding-unpinned', 'Preceding unpinned row', false);
    var entry = f.add('move-restore'), scroller = f.wrapScroll(240), previousInput = document.createElement('input');
    previousInput.style.position = 'fixed'; previousInput.style.left = '600px'; previousInput.style.top = '10px';
    f.host.appendChild(previousInput); spacer(f.host, 1600); f.monitorResources();
    f.storage.setItem(storageKey(entry.item.id), 'Saved label');
    var previous = { htmlTextBox: previousInput, htmlTextBinding: ko.observable('Previous native text') }, d = f.native.model;
    d.isSearchBoxVisible(true);
    return d.startDelegationAsync(previous, 7).then(function () { return install(); }).then(function () { return openEditor(entry); }).then(function (input) {
      alignedNativeBox(f, input); scroller.scrollTop += 35; return settle();
    }).then(function () {
      assert(!entry.row.querySelector('.winv-preview-editor') && d.htmlDelegationTarget === previous && d.isDelegationRequested(), 'movement did not restore previous native delegation');
      alignedNativeBox(f, previousInput);
      assert(previous.htmlTextBinding() === 'Previous native text' && f.native.bridge.box.text === 'Previous native text', 'movement changed previous native text');
      assert(label(entry) === 'Saved label' && f.storage.getItem(storageKey(entry.item.id)) === 'Saved label', 'movement lost saved metadata');
      assert(f.resources().listeners === 0 && f.resources().frames === 0, 'movement left guards attached to the old editor');
      return d.stopDelegationAsync(7);
    }).then(function () { d.isSearchBoxVisible(false); });
  });

  function refreshedItem(entry, pinned, kind) {
    return Object.assign(new nativeDiff.Item(), entry.item, { id: entry.item.id, datasource: 7,
      isPinned: ko.observable(pinned), isPinUnpinInProgress: ko.observable(false),
      previewType: ko.observable(kind === undefined ? 2 : kind), label: ko.observable(entry.original) });
  }

  test('installed complete-list replacement clears deleted IDs while retaining surviving labels', function (f) {
    var removed = f.add('full-delete'), kept = f.add('full-keep'), added = f.add('full-add');
    f.list.items.remove(added.item); ko.removeNode(added.row);
    f.enableNativeTemplate(removed); f.monitorResources();
    f.storage.setItem(storageKey(removed.item.id), 'Remove label');
    f.storage.setItem(storageKey(kept.item.id), 'Keep label');
    f.storage.setItem('unrelated-setting', 'preserve');
    var notifications = 0, oldList = f.list;
    var subscription = oldList.items.subscribe(function () { notifications++; }, null, 'arrayChange');
    return install().then(function () { return openEditor(removed); }).then(function () {
      var result = { datasource: 7, items: [refreshedItem(kept, true), added.item] };
      assert(oldList.getDiff(result).status === 3, 'native diff did not require a complete-list replacement');
      f.owner.updateViewListBindingWithoutLayoutManager(7, [result], {}); return settle();
    }).then(function () {
      subscription.dispose();
      assert(f.owner.viewLists()[0] !== oldList && notifications === 0 && oldList.items()[0] === removed.item,
        'fixture did not replace viewLists without notifying the old items');
      assert(f.storage.getItem(storageKey(removed.item.id)) === null &&
        !window.__winvPanelTweaks.previewLabels['id:' + removed.item.id], 'complete replacement retained deleted metadata');
      assert(f.storage.getItem(storageKey(kept.item.id)) === 'Keep label' && label(kept) === 'Keep label',
        'complete replacement erased a retained label');
      assert(f.storage.getItem('unrelated-setting') === 'preserve', 'complete replacement removed unrelated storage');
      assert(!document.querySelector('.winv-preview-editor'), 'deleted editor survived complete replacement');
      restored(f);
    });
  });

  ['deferred', 'incremental', 'category', 'truncated', 'incomplete-binding'].forEach(function (mode) {
    test(mode + ' list snapshots preserve absent labels until a complete refresh', function (f) {
      var absent = f.add('partial-absent'), kept = f.add('partial-kept');
      f.enableNativeTemplate(absent);
      f.storage.setItem(storageKey(absent.item.id), 'Temporarily absent');
      f.storage.setItem(storageKey(kept.item.id), 'Retained');
      function complete() {
        var view = makeList([refreshedItem(kept, true)]); view.itemsToBind = view.items();
        view.isItemsBindingDeferred = ko.observable(false); view.isIncrementalLoading = ko.observable(false);
        return view;
      }
      return install().then(function () {
        var partial = complete();
        if (mode === 'deferred') partial.isItemsBindingDeferred(true);
        else if (mode === 'incremental') partial.isIncrementalLoading(true);
        else if (mode === 'category') partial.category = { id: 'synthetic-subset' };
        else if (mode === 'truncated') partial.totalCategoryItemCount = ko.observable(2);
        else partial.itemsToBind = [absent.item, kept.item];
        f.replace(partial); return settle();
      }).then(function () {
        assert(f.storage.getItem(storageKey(absent.item.id)) === 'Temporarily absent', mode + ' view erased absent metadata');
        assert(label(kept) === 'Retained', mode + ' view lost the visible retained label');
        f.replace(complete()); return settle();
      }).then(function () {
        assert(f.storage.getItem(storageKey(absent.item.id)) === null && label(kept) === 'Retained',
          'complete snapshot did not reconcile only the absent ID');
      });
    });
  });

  ['array', 'complete-list'].forEach(function (mode) {
    test(mode + ' replacement retains an editor through independent preview initialization', function (f) {
      var entry = f.add('initializing-' + mode), input, editor, focused, replacement, oldRow;
      f.enableNativeTemplate(entry); f.monitorResources();
      f.storage.setItem(storageKey(entry.item.id), 'Saved label');
      return install().then(function () { return openEditor(entry); }).then(function (opened) {
        input = opened; editor = entry.row.querySelector('.winv-preview-editor');
        return type(input, 'Draft through initialization');
      }).then(function () {
        f.native.press('Tab'); focused = document.activeElement; oldRow = entry.row;
        replacement = refreshedItem(entry, true, 0);
        assert(replacement.previewType !== entry.item.previewType, 'replacement reused the initialized preview observable');
        if (mode === 'array') f.list.items.splice(0, 1, replacement);
        else f.owner.updateViewListBindingWithoutLayoutManager(7, [{ datasource: 7, items: [replacement] }], {});
        return settle();
      }).then(function () {
        assert(entry.row !== oldRow && replacement.previewType() === 0, 'replacement did not render in the partial state');
        assert(entry.row.querySelector('.winv-preview-editor') === editor && input.value === 'Draft through initialization',
          'initializing replacement dismissed the editor or draft');
        assert(document.activeElement === focused && f.storage.getItem(storageKey(entry.item.id)) === 'Saved label',
          'initializing replacement lost focus or metadata');
        replacement.previewType(2); return settle();
      }).then(function () {
        assert(entry.row.querySelector('.winv-preview-editor input') === input && document.activeElement === focused,
          'initialization replaced the editor or focused control');
        assert(focused.classList.contains('winv-preview-clear'), 'Tab from the input did not reach Clear');
        alignedNativeBox(f, input); f.native.press('Tab'); f.native.press('Enter'); return settle();
      }).then(function () {
        assert(label(entry) === 'Draft through initialization' &&
          f.storage.getItem(storageKey(entry.item.id)) === 'Draft through initialization', 'retained draft could not be saved');
        restored(f);
      });
    });
  });

  ['no-preview', 'image', 'unpin', 'movement'].forEach(function (outcome) {
    test('initializing replacement validates eventual ' + outcome + ' and releases delegation', function (f) {
      var entry = f.add('initialization-' + outcome), replacement;
      f.enableNativeTemplate(entry); f.monitorResources();
      f.storage.setItem(storageKey(entry.item.id), 'Saved label');
      return install().then(function () { return openEditor(entry); }).then(function () {
        replacement = refreshedItem(entry, true, 0); f.list.items.splice(0, 1, replacement); return settle();
      }).then(function () {
        assert(entry.row.querySelector('.winv-preview-editor'), 'partial initialization already dismissed the editor');
        if (outcome === 'unpin') replacement.isPinned(false);
        else {
          if (outcome === 'movement') entry.row.style.marginTop = '40px';
          replacement.previewType(outcome === 'no-preview' ? 1 : outcome === 'image' ? 3 : 2);
        }
        return settle();
      }).then(function () {
        assert(!entry.row.querySelector('.winv-preview-editor'), 'final ' + outcome + ' left an invalid editor open');
        assert(f.storage.getItem(storageKey(entry.item.id)) === (outcome === 'movement' ? 'Saved label' : null),
          'final ' + outcome + ' applied the wrong metadata cleanup');
        restored(f);
      });
    });
  });
  test('installed retained-object replacement during failed unpin preserves saved label, editor and draft', function (f) {
    var entry = f.add('retained-refresh'), records = [], rejectUnpin, input, originalRow, focusedButton;
    f.enableNativeTemplate(entry);
    f.storage.setItem(storageKey(entry.item.id), 'Saved label');
    var subscription = f.list.items.subscribe(function (changes) { records = records.concat(changes); }, null, 'arrayChange');
    var pendingUnpin = new Promise(function (resolve, reject) { rejectUnpin = reject; });
    var failedUnpin = pendingUnpin.catch(function (error) { return error.message; });
    return install().then(function () { return openEditor(entry); }).then(function (opened) {
      input = opened; return type(input, 'Draft survives failed unpin');
    }).then(function () {
      // Same flag and retained-object refresh path used while the native unpin
      // request is pending. The synthetic request then fails without unpinning.
      entry.item.isPinUnpinInProgress(true);
      originalRow = entry.row;
      f.native.press('Tab'); focusedButton = document.activeElement;
      assert(focusedButton.classList.contains('winv-preview-clear'), 'native Tab did not focus Clear before replacement');
      var diff = f.list.getDiff({ datasource: 7, items: [refreshedItem(entry, true)] });
      assert(diff.status === 1 && diff.changedItemInfo.oldItem === entry.item, 'native getDiff did not detect pending-unpin change');
      f.list.applyDiff(diff);
      assert(entry.row.querySelector('.winv-preview-editor input') === input, 'native row replacement did not immediately retain the editor input');
      assert(document.activeElement === focusedButton, 'native row replacement changed the focused editor button');
      return settle();
    }).then(function () {
      assert(records.length === 2 && records[0].status === 'deleted' && records[1].status === 'added' &&
        records[0].value === entry.item && records[1].value === entry.item && f.list.items()[0] === entry.item,
        'installed notification did not exercise paired records for the same retained object');
      assert(!entry.item.isPinUnpinInProgress() && entry.item.isPinned(), 'native replaceWith did not retain pinned state');
      assert(entry.row !== originalRow && !document.documentElement.contains(originalRow), 'native Knockout template did not recreate the retained row');
      assert(label(entry) === 'Saved label' && f.storage.getItem(storageKey(entry.item.id)) === 'Saved label', 'replacement erased saved metadata');
      assert(entry.row.querySelector('.winv-preview-editor input') === input && input.value === 'Draft survives failed unpin', 'replacement dismissed the editor or draft');
      rejectUnpin(new Error('Synthetic unpin rejected')); return failedUnpin.then(settle);
    }).then(function () {
      subscription.dispose();
      assert(entry.item.isPinned() && label(entry) === 'Saved label' && entry.row.querySelector('.winv-preview-editor input') === input,
        'failed unpin lost the pinned label or editor');
      alignedNativeBox(f, input); originalIntact(entry);
      assert(document.activeElement === focusedButton, 'failed unpin changed the focused editor button');
      samples.push({ name: 'native retained replacement', records: records.map(function (record) { return record.status; }),
        sameObject: true, rowReplaced: true, editorNodeRetained: true, focusRetained: true, failedUnpinPreserved: true });
      f.native.press('Tab');
      assert(document.activeElement.classList.contains('winv-preview-save'), 'native Tab did not reach Save after replacement');
      f.native.press('Enter'); return settle();
    }).then(function () {
      assert(label(entry) === 'Draft survives failed unpin' && f.storage.getItem(storageKey(entry.item.id)) === 'Draft survives failed unpin',
        'editor reattached to the retained row could not save its draft');
      restored(f); originalIntact(entry);
    });
  });

  test('a different replacement object retaining the exact history ID preserves metadata and editor', function (f) {
    var entry = f.add('same-id-replacement'), input, originalRow;
    f.enableNativeTemplate(entry);
    f.storage.setItem(storageKey(entry.item.id), 'Saved label');
    return install().then(function () { return openEditor(entry); }).then(function (opened) {
      input = opened; return type(input, 'Retained exact-ID draft');
    }).then(function () {
      var replacement = refreshedItem(entry, true);
      originalRow = entry.row;
      f.list.items.splice(0, 1, replacement); return settle();
    }).then(function () {
      assert(f.list.items()[0] !== entry.item && f.list.items()[0].id === entry.item.id, 'fixture did not replace the object while retaining its ID');
      assert(entry.row !== originalRow, 'same-ID object replacement did not recreate its row');
      assert(label(entry) === 'Saved label' && f.storage.getItem(storageKey(entry.item.id)) === 'Saved label', 'same-ID replacement erased metadata');
      assert(entry.row.querySelector('.winv-preview-editor input') === input && input.value === 'Retained exact-ID draft', 'same-ID replacement dismissed the editor');
    });
  });

  test('installed applyDiff actual removal still clears only the removed ID and closes its editor', function (f) {
    var first = f.add('diff-delete'), second = f.add('diff-keep');
    f.storage.setItem(storageKey(first.item.id), 'Remove label'); f.storage.setItem(storageKey(second.item.id), 'Keep label'); f.monitorResources();
    return install().then(function () { return openEditor(first); }).then(function () {
      var diff = f.list.getDiff({ datasource: 7, items: [refreshedItem(second, true)] });
      assert(diff.status === 0 && diff.deletedItems[0] === first.item, 'native getDiff did not identify actual removal');
      f.list.applyDiff(diff); return settle();
    }).then(function () {
      assert(f.list.items().length === 1 && f.list.items()[0] === second.item, 'native applyDiff did not remove the exact object');
      assert(f.storage.getItem(storageKey(first.item.id)) === null && !label(first) && !first.row.querySelector('.winv-preview-editor'), 'actual removal left metadata or editor');
      assert(f.storage.getItem(storageKey(second.item.id)) === 'Keep label' && label(second) === 'Keep label', 'actual removal erased a surviving ID');
      restored(f);
    });
  });

  test('installed retained-object refresh that actually unpins still clears metadata and editor', function (f) {
    var entry = f.add('diff-unpin'); f.storage.setItem(storageKey(entry.item.id), 'Saved label'); f.monitorResources();
    return install().then(function () { return openEditor(entry); }).then(function () {
      entry.item.isPinUnpinInProgress(true);
      f.list.applyDiff(f.list.getDiff({ datasource: 7, items: [refreshedItem(entry, false)] })); return settle();
    }).then(function () {
      assert(f.list.items()[0] === entry.item && !entry.item.isPinned(), 'native replacement did not unpin retained item');
      assert(f.storage.length === 0 && !label(entry) && !entry.row.querySelector('.winv-preview-editor'), 'successful unpin preserved stale metadata or editor');
      restored(f);
    });
  });

  [2, 4].forEach(function (nativeCount) {
    [100, 200].forEach(function (itemScale) {
      test('native icon-only menu fills the card without separator tracks: actions=' + nativeCount + ' item=' + itemScale,
        function (f) {
          var entry = f.add('native-icons'), names = ['Paste as Text', 'Delete', 'Sync', 'Unpin'].slice(0, nativeCount);
          entry.item.nativeTextLabels(false); entry.item.nativeActions(names); entry.item.nativeCount(nativeCount);
          f.host.style.width = '410px';
          document.getElementById('viewmodel-css-variables').textContent = ':root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1}';
          var settings = Object.assign({}, config, { itemScale: itemScale });
          assert(script(settings) === 'installed', 'icon-only install failed');
          return settle().then(function () { return openMenu(entry); }).then(function () {
            var secondary = entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view');
            assert(secondary.querySelectorAll('.clipboard-history-items-list-item-action-textlabel').length === 0,
              'fixture accidentally supplied native text labels');
            Array.prototype.forEach.call(secondary.querySelectorAll('.clipboard-history-items-list-item-action-separator'), function (separator) {
              assert(getComputedStyle(separator).display === 'none', 'native separator still consumes a menu grid track');
            });
            var rowHeight = entry.row.getBoundingClientRect().height, allCells = secondary.querySelectorAll('.clipboard-history-items-list-item-action');
            var rows = {};
            Array.prototype.forEach.call(allCells, function (cell) { rows[Math.round(cell.getBoundingClientRect().top)] = true; });
            var rowCount = Object.keys(rows).length;
            Array.prototype.forEach.call(allCells, function (cell) {
              visibleInRow(entry, cell);
              assert(cell.getBoundingClientRect().height >= rowHeight / rowCount - 1, 'icon-only action collapsed to a thin strip at the top of the card');
            });
            visibleInRow(entry, secondary.querySelector('.winv-preview-edit-cell'));
            visibleInRow(entry, entry.row.querySelector('.native-more'));
            samples.push({ name: 'native icon-only menu', nativeActions: nativeCount, itemScale: itemScale,
              rowHeight: rowHeight, actionHeight: secondary.querySelector('.clipboard-history-items-list-item-action').getBoundingClientRect().height });
          });
        });
    });
  });

  [[50, 75, false, 180], [100, 100, false, 327], [150, 200, true, 540]].forEach(function (panel) {
    [50, 75, 100, 150, 200].forEach(function (itemScale) {
      [2, 3, 4].forEach(function (nativeCount) {
        test('all menu/editor controls hittable: panel=' + panel[0] + 'x' + panel[1] + ' item=' + itemScale + ' nativeActions=' + nativeCount,
          function (f) {
            var entry = f.add('matrix'), names = ['Paste as Text', 'Delete', 'Sync', 'Unpin'].slice(0, nativeCount);
            entry.item.nativeActions(names); entry.item.nativeCount(nativeCount);
            f.storage.setItem(storageKey(entry.item.id), 'Matrix label');
            f.host.style.width = panel[3] + 'px';
            var settings = scalingAssets.configs.filter(function (candidate) {
              return candidate.width === panel[0] && candidate.height === panel[1] && candidate.scaleContent === panel[2] && candidate.itemScale === itemScale;
            })[0].config;
            assert(script(settings) === 'installed', 'matrix install failed');
            var provider = root.viewDimensionsProvider;
            provider.onContainerViewSizeInfoUpdated({ totalViewWidth: 360 * panel[0] / 100, totalViewHeight: 400 * panel[1] / 100 - 32, collapsedViewHeight: 0 });
            document.getElementById('viewmodel-css-variables').textContent = ':root{--expanded-view-scale-ratio:' +
              provider.scalingInfo().expandedViewFactor + ';--debug-text-scale-factor:1}';
            return settle().then(function () { return openMenu(entry); }).then(function () {
              var secondary = entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view');
              Array.prototype.forEach.call(secondary.querySelectorAll('.clipboard-history-items-list-item-action-separator'), function (separator) {
                assert(getComputedStyle(separator).display === 'none', 'native separator still consumes a menu grid track');
              });
              var cells = secondary.querySelectorAll('.clipboard-history-items-list-item-action');
              assert(cells.length === nativeCount + 2, 'native actions or custom cells missing');
              // Like Windows, the open menu leaves the content strip with "..." to close it.
              visibleInRow(entry, entry.row.querySelector('.native-more'));
              Array.prototype.forEach.call(cells, function (cell) { visibleInRow(entry, cell); });
              Array.prototype.forEach.call(secondary.querySelectorAll('.clipboard-history-items-list-item-action-textlabel'), function (text) {
                visibleInRow(entry, text);
              });
              var custom = secondary.querySelectorAll('.winv-preview-menu-actions');
              assert(custom.length === 2, 'edit/reveal custom cells missing');
              Array.prototype.forEach.call(custom, function (control) { visibleInRow(entry, control); });
              cells[0].click();
              assert(entry.item.nativeActionsClicked === 1 && entry.item.selected === 0, 'native action hit pasted the row');
              custom[0].click(); return settle();
            }).then(function () {
              var controls = entry.row.querySelectorAll('.winv-preview-editor input,.winv-preview-editor button');
              assert(controls.length === 4, 'matrix editor controls missing');
              // EdgeHTML normalizes a single-line input's nowrap to pre.
              var inputStyle = getComputedStyle(controls[0]);
              assert(['nowrap', 'pre'].indexOf(inputStyle.whiteSpace) >= 0 && inputStyle.wordBreak === 'normal',
                'editor input inherited wrapped action text');
              Array.prototype.forEach.call(controls, function (control) { visibleInRow(entry, control); });
              samples.push({ name: 'menu matrix', panelWidth: panel[3], itemScale: itemScale, nativeActions: nativeCount,
                rowHeight: entry.row.getBoundingClientRect().height, visibleEditorControls: controls.length });
              originalIntact(entry);
            });
          });
      });
    });
  });

  function each(nodes, callback) { Array.prototype.forEach.call(nodes, callback); }
  function themeArtifacts() {
    return document.querySelectorAll('.winv-theme-all,.winv-theme-footer,#winv-theme-style,' +
      '.winv-theme-list,.winv-theme-header,.winv-theme-header-host,.winv-theme-header-plain,.winv-theme-narrow,.winv-theme-short,.category-header-action-content[title],.winv-theme-acting,.winv-theme-pin-cell,[data-winv-row],[data-winv-glyph],[data-winv-caption],[data-winv-named],[data-winv-place]').length +
      (document.body.classList.contains('winv-theme') || document.body.classList.contains('winv-theme-on') ? 1 : 0) +
      (document.body.style.getPropertyValue('--winv-theme-top') || document.body.style.getPropertyValue('--winv-theme-bottom') ? 1 : 0);
  }
  // What a theme test needs to know of each theme: its row and key hint
  // heights, row padding, palette and how its narrow rows step down. frameEdge is the
  // width of Terminal's frame, which does not follow the panel scale. grid marks the
  // themes that show cards in two columns, gap apart; image is the height of an
  // image row or card that is higher than the others. bracket is how far
  // before the title's inset the text box of All starts; in Neo Brutalism's block it
  // starts after it.
  var LOOKS = {
    Command: { name:'command', title:'caps|#eceef8|#262b3b|26|', row:48, hints:32, out:0, tab:0, pad:10, end:58, act:54, font:14, frame:60,
      light:'rgb(244, 245, 251)', dark:'rgb(21, 25, 38)', step180:'2', chipSize:100 },
    Compact: { name:'compact', title:'plain|#0c0f14|#4f5969|22|', row:26, hints:6, out:8, tab:0, pad:10, end:52, act:48, font:13, frame:24,
      light:'rgb(230, 239, 252)', dark:'rgb(230, 239, 252)', step180:'1', chipSize:150 },
    Terminal: { name:'terminal', title:'frame|#58f985|#58f985|22|', text:'C:\\> clipboard', cursor:'\u2588', other:'C:\\>', bracket:3, edge:3, frameEdge:9, row:38, hints:45, out:0, tab:0, pad:10, end:58, act:54, font:14, frame:46,
      light:'rgb(1, 15, 11)', dark:'rgb(1, 15, 11)', step180:'1', chipSize:100 },
    OLED: { name:'oled', title:'plain|#ffffff|#a3a3a3|26|', row:42, image:56, hints:8, out:8, tab:0, pad:18, end:66, act:62, font:15, frame:66,
      light:'rgb(0, 0, 0)', dark:'rgb(0, 0, 0)', step180:'2', chipSize:100 },
    Paper: { name:'paper', title:'plain|#2b2118|#6b5a4b|22|', grid:true, row:74, image:92, gap:8, edge:12, hints:8, out:0, tab:0, font:14,
      light:'rgb(248, 240, 231)', dark:'rgb(248, 240, 231)', step180:null },
    'Neo Brutalism': { name:'neo', title:'caps|#111111|#111111|22|', grid:true, row:76, image:106, gap:11, edge:14, hints:8, out:0, tab:0, bracket:-8, font:14,
      light:'rgb(253, 246, 234)', dark:'rgb(253, 246, 234)', step180:null }
  };
  var look = LOOKS.Command;
  // One scenario per theme; Command in the name stands for the theme.
  function eachTheme(name, callback, only) {
    Object.keys(LOOKS).filter(only || Boolean).forEach(function (key) {
      test(name.replace(/Command/g, key), function (f) { look = LOOKS[key]; return callback(f); });
    });
  }
  // The cases about one-line rows. The cards have the Grid cases instead.
  function eachList(name, callback) { eachTheme(name, callback, function (key) { return !LOOKS[key].grid; }); }
  // The long sweeps run in full for Command. The other themes, on its engine,
  // take the half that still pairs every value with every pair of other values;
  // WINV_TEST_FULL runs all of it.
  function sweep(combos) {
    if (look === LOOKS.Command || window.__winvTestFull) return combos;
    return combos.filter(function (c) { return c.parity % 2 === 0; });
  }
  function themed(settings) {
    return Object.assign({}, config, {theme:look.name, quickPaste:true, clipboardSearch:true, pinnedView:true, pinnedButton:true}, settings || {});
  }
  function contrast(a, b) {
    var l = [a, b].map(function (color) {
      var v = color.map(function (c) { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); });
      return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] + .05;
    });
    return Math.max(l[0], l[1]) / Math.min(l[0], l[1]);
  }
  // Windows' Clear all, as its header template builds it. Windows takes it away
  // when no clip could be cleared.
  function clearAll(f, action, label) {
    var node = f.host.querySelector('.category-header-container').appendChild(document.createElement('div'));
    node.className = 'category-header-action';
    node.innerHTML = '<button class="category-header-action-content js-exclude-default-focus js-exclude-up-down-focus" tabindex="0" data-custom-tabindex="3" aria-label="Clear all items except pinned items"><div class="category-header-action-content-text"></div></button>';
    node.firstChild.setAttribute(scalingAssets.nativeClickableAttribute, '0');
    node.firstChild.firstChild.textContent = label || 'Clear all';
    if (action) node.firstChild.addEventListener('click', action);
    return node;
  }
  function clearButton(f) { return f.host.querySelector('.category-header-action:not(.winv-pinned-action) .category-header-action-content'); }
  function rowBox(entry) { var r = entry.row.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(); }

  eachTheme('Command draws typed clips under a search bar and restores the native list', function (f) {
    document.getElementById('viewmodel-css-variables').textContent = ':root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1}';
    var a = f.add('theme-a','Hidden original'), b = f.add('theme-b','Second\n  line');
    var hex = f.add('theme-hex','#E97752',false), url = f.add('theme-url','github.com/jayll1303',false);
    var cmd = f.add('theme-cmd','git status',false), mail = f.add('theme-mail','me@example.com',false);
    var long = f.add('theme-long','// ==WindhawkMod==\n// @id              winv-panel-tweaks\n// @name Win+V Panel Tweaks',false);
    f.storage.setItem(storageKey(a.item.id), 'Work email');
    var list = a.row.parentNode, header = f.host.querySelector('.category-header-container');
    // Not at the clip size an earlier case left.
    script(scalingAssets.restore);
    clearAll(f);
    var nativeBox = rowBox(long);
    script(themed({lightTheme:true, animations:true}));
    return settle().then(function () {
      assert(list.classList.contains('winv-theme-list'),'Command is not a list');
      assert(a.row.getAttribute('data-winv-index') === '1' && !nativeTextShown(a),'mask or shortcut missing');
      assert(a.row.querySelector('.winv-preview-label').textContent.indexOf('Work email') >= 0,'label not shown');
      var kinds = [[a,'pin'],[b,'txt'],[hex,'hex'],[url,'url'],[cmd,'cmd'],[mail,'mail'],[long,'txt']];
      kinds.forEach(function (k) { assert(k[0].row.getAttribute('data-winv-row') === k[1],'wrong row type for ' + k[0].item.id); });
      // Command draws the color as a swatch. Compact's eyedropper has it, darkened
      // just enough (3:1) to show on the light panel.
      var swatch = hex.row.style.getPropertyValue('--winv-swatch').toLowerCase();
      // OLED's drop is an outline in the text's color.
      if (look === LOOKS.OLED) assert(getComputedStyle(hex.row.querySelector('.clipboard-history-items-list-item-content'), ':before').borderTopColor === 'rgb(255, 255, 255)','the drop is not white');
      else if (look !== LOOKS.Compact) assert(swatch === '#e97752','missing swatch');
      else {
        var rgb = [1,3,5].map(function (i) { return parseInt(swatch.substr(i,2),16); });
        var ratio = contrast(rgb, look.light.match(/\d+/g).map(Number));
        assert(ratio >= 3 && ratio < 4 && rgb[0] > rgb[1] && rgb[1] > rgb[2],'eyedropper color ' + swatch + ' at ' + ratio);
      }
      // Search and tabs sit above the rows instead of under them.
      assert(header.querySelector('.winv-search-wrap') &&
        header.querySelector('.winv-theme-all.winv-tab-on'),'missing header controls');
      each([header.querySelector('.winv-search-wrap'), header.querySelector('.winv-theme-all')], function (control) {
        assert(control.getBoundingClientRect().bottom <= a.row.getBoundingClientRect().top + 1,'header overlaps rows');
      });
      var height = a.row.getBoundingClientRect().height;
      [a, b, hex, url, cmd, mail, long].forEach(function (entry) {
        var row = entry.row.getBoundingClientRect();
        assert(Math.abs(row.height - height) < 1.5,'rows differ in height: ' + entry.item.id);
        each(entry.row.querySelectorAll('.clipboard-history-items-list-item-text,.winv-preview-label'), function (text) {
          if (getComputedStyle(text).display === 'none') return;
          var box = text.getBoundingClientRect();
          assert(box.top >= row.top - 1 && box.bottom <= row.bottom + 1,'text clipped by its row: ' + entry.item.id);
          assert(look.grid || getComputedStyle(text).whiteSpace === 'nowrap','row text wraps');
        });
      });
      assert(near(height, look.row, 1.5) && rowBox(long) !== nativeBox,'Command clips are ' + height + ' px high');
      assert(document.querySelector('.winv-theme-footer'),'missing key hints');
      assert(document.body.classList.contains('winv-theme-on'),'theme surface is off');
      script(scalingAssets.restore);
      assert(!themeArtifacts(),'theme survived disable');
      assert(!hex.row.style.getPropertyValue('--winv-swatch'),'swatch survived disable');
      assert(rowBox(long) === nativeBox,'native row did not come back: ' + rowBox(long) + ' instead of ' + nativeBox);
    });
  });

  test('Windows default and unknown themes keep the native panel exactly', function (f) {
    var entry = f.add('native-a','Native text'), other = f.add('native-b','Other', false);
    var list = entry.row.parentNode, header = f.host.querySelector('.category-header-container');
    var before;
    function snapshot() {
      var style = getComputedStyle(entry.row), text = getComputedStyle(entry.row.querySelector('.clipboard-history-items-list-item-text'));
      return [rowBox(entry), rowBox(other), style.backgroundColor, style.color, text.whiteSpace, text.fontSize,
        getComputedStyle(document.body).backgroundColor, header.children.length, list.className].join('|');
    }
    script(config);
    return settle().then(function () {
      before = snapshot();
      assert(!themeArtifacts(),'native install drew a theme');
      ['studio','shelf','glass','Command','Paper','OLED','',null,'<x>'].forEach(function (name) {
        script(Object.assign({}, config, {theme:name}));
        assert(!themeArtifacts(),'unknown theme drew a theme: ' + name);
        assert(snapshot() === before,'unknown theme changed the native panel: ' + name);
      });
      script(themed());
      return settle();
    }).then(function () {
      assert(themeArtifacts(),'Command did not install');
      script(config);
      return settle();
    }).then(function () {
      assert(!themeArtifacts(),'switching back left theme state');
      assert(snapshot() === before,'switching back did not restore the native panel');
    });
  });

  eachTheme('Command search on and off keeps the header usable and badges in filtered order', function (f) {
    var first = f.add('first', 'Apple', false), second = f.add('second', 'Banana', false), third = f.add('third', 'Cherry', false);
    var header = f.host.querySelector('.category-header-container');
    clearAll(f);
    script(themed({clipboardSearch:false}));
    return settle().then(function () {
      assert(!header.querySelector('.winv-search-wrap') && !header.classList.contains('winv-theme-search'),'search box without search');
      var clear = clearButton(f).getBoundingClientRect(), all = header.querySelector('.winv-theme-all').getBoundingClientRect();
      assert(Math.abs((clear.top + clear.bottom) / 2 - (all.top + all.bottom) / 2) < 4,'the tabs and Clear all are not on one row');
      assert([first, second, third].map(function (e) { return e.row.getAttribute('data-winv-index'); }).join() === '1,2,3','badges missing');
      f.native.shortcut(50, true, 64); f.native.shortcut(50, false, 64); f.native.shortcut(18, false, 0);
      assert(second.item.selected === 1 && first.item.selected === 0,'Alt+2 without search pasted the wrong row');
      script(themed());
      return settle();
    }).then(function () {
      assert(header.querySelector('.winv-search-wrap') && header.classList.contains('winv-theme-search'),'search box missing');
      f.host.querySelector('.winv-search-input').focus();
      return settle();
    }).then(function () {
      f.native.type('rr');
      return settle();
    }).then(function () {
      assert(first.row.hasAttribute('data-winv-hidden') && second.row.hasAttribute('data-winv-hidden'),'filter did not hide rows');
      assert(third.row.getAttribute('data-winv-index') === '1','badge did not follow the filter');
      assert(getComputedStyle(third.row, ':after').content.indexOf('Alt') >= 0,'Alt chip not drawn');
      f.native.shortcut(49, true, 64); f.native.shortcut(49, false, 64); f.native.shortcut(18, false, 0);
      assert(third.item.selected === 1 && first.item.selected === 0,'Alt+1 did not paste the first filtered row');
      f.native.press('Escape');
      return settle();
    }).then(function () {
      assert(f.native.stats.collapses === 0,'first Escape closed the panel');
      assert(first.row.getAttribute('data-winv-index') === '1','Escape did not clear the filter');
    });
  });

  eachTheme('Command keeps clip size, the Pinned view, quick-paste and label editing', function (f) {
    var loose = f.add('keep-loose', 'Unpinned clip', false), pinned = f.add('keep-pinned', 'Pinned clip');
    f.storage.setItem(storageKey(pinned.item.id), 'Saved label');
    var list = pinned.row.parentNode, small, big;
    script(themed({itemScale:100, clipboardSearch:false}));
    return settle().then(function () {
      small = pinned.row.getBoundingClientRect().height;
      script(themed({itemScale:150, clipboardSearch:false}));
      return settle();
    }).then(function () {
      big = pinned.row.getBoundingClientRect().height;
      assert(big > small * 1.3, 'clip size ignored by the theme: ' + small + ' -> ' + big);
      assert(loose.row.getAttribute('data-winv-index') === '1' && pinned.row.getAttribute('data-winv-index') === '2', 'wrong shortcut order');
      f.host.querySelector('.winv-pinned-action button').click();
      return settle();
    }).then(function () {
      assert(getComputedStyle(loose.row).display === 'none', 'Pinned tab did not filter');
      assert(!f.host.querySelector('.winv-theme-all.winv-tab-on'), 'All still marked');
      assert(pinned.row.getAttribute('data-winv-index') === '1', 'shortcut did not follow the filter');
      f.native.shortcut(49, true, 64); f.native.shortcut(49, false, 64); f.native.shortcut(18, false, 0);
      assert(pinned.item.selected === 1 && loose.item.selected === 0, 'Alt+1 in Pinned pasted the wrong row');
      return openEditor(pinned);
    }).then(function (input) {
      assert(input && input.value === 'Saved label', 'label editor did not open under the theme');
      assert(!nativeTextShown(pinned), 'editing showed the masked original');
      f.native.press('Escape'); return settle();
    }).then(function () {
      return pinned.item.hideSecondaryViewAsync().then(settle);
    }).then(function () {
      assert(!nativeTextShown(pinned) && pinned.row.querySelector('.winv-preview-label'), 'label no longer masks the original');
      f.host.querySelector('.winv-theme-all').click();
      return settle();
    }).then(function () {
      assert(getComputedStyle(loose.row).display !== 'none' && f.host.querySelector('.winv-theme-all.winv-tab-on'), 'All did not show every clip');
    });
  });

  eachTheme('Command opens a clip menu without moving the clips', function (f) {
    var a = f.add('menu-a', 'First clip', false), b = f.add('menu-b', 'Second clip', false), c = f.add('menu-c', 'Third clip', false);
    var list = a.row.parentNode, before;
    function boxes() { return [a, b, c].map(rowBox).join('|'); }
    function menuOf(e) { return e.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view'); }
    script(themed({clipboardSearch:false}));
    return settle().then(function () {
      before = boxes();
      return openMenu(b);
    }).then(function () {
      var menu = menuOf(b), box = menu.getBoundingClientRect();
      assert(boxes() === before, 'clips moved when the menu opened');
      assert(b.row.getAttribute('data-winv-index') === '2', 'shortcut number changed');
      assert(getComputedStyle(menu).position === 'fixed' && getComputedStyle(menu).visibility !== 'hidden', 'menu is not floating');
      assert(menu.getAttribute('data-winv-place') === 'pop' && box.height > box.width / 4, 'menu is not a popup');
      assert(box.left >= -1 && box.right <= window.innerWidth + 1 && box.top >= -1 && box.bottom <= window.innerHeight + 1, 'menu leaves the panel');
      var first = menu.querySelector('.clipboard-history-items-list-item-action');
      assert(first.getAttribute('data-winv-label') === 'Paste as Text', 'menu item has no text');
      // Arrow keys stay in the menu; Escape closes it and returns to the clip.
      first.focus(); f.native.press('ArrowDown');
      assert(menu.contains(document.activeElement) && document.activeElement !== first, 'arrow keys left the menu');
      f.native.press('Escape');
      return settle();
    }).then(function () {
      assert(!menuOf(b) && document.activeElement === b.row && b.item.hidden === 1, 'Escape did not close the menu');
      assert(f.native.stats.collapses === 0, 'Escape in the menu closed the panel');
      // Right-click opens a clip's menu; a click elsewhere closes it.
      c.row.dispatchEvent(new MouseEvent('contextmenu', {bubbles:true, cancelable:true, button:2}));
      return settle();
    }).then(function () {
      assert(menuOf(c), 'right-click did not open the menu');
      document.querySelector('.winv-theme-header').dispatchEvent(new MouseEvent('mousedown', {bubbles:true, cancelable:true}));
      return settle();
    }).then(function () {
      assert(!menuOf(c) && boxes() === before, 'outside click did not close the menu');
      return openMenu(c);
    }).then(function () {
      script(scalingAssets.restore);
      var menu = menuOf(c);
      assert(!menu || (!menu.hasAttribute('data-winv-place') && !menu.style.left && !menu.querySelector('.winv-theme-pin-cell')), 'disable left the menu themed');
      assert(!themeArtifacts(), 'theme survived disable with an open menu');
    });
  });

  eachList('Command fits visible items by its one-line rows and the key hints', function (f) {
    var entries = [f.add('fit-a','One', false), f.add('fit-b','Two', false), f.add('fit-c','Three', false)];
    var settings = themed({maxItems:3, minItems:5, clipboardSearch:false});
    script(settings);
    return settle().then(settle).then(function () {
      entries.forEach(function (e) { assert(!e.row.classList.contains('winv-text-card'), 'the default line limits shaped a Command row'); });
      var rows = entries.map(function (e) { return e.row.getBoundingClientRect(); });
      var step = rows[1].top - rows[0].top, footer = document.querySelector('.winv-theme-footer');
      assert(step > 0 && step < 50 && footer, 'unexpected Command rows');
      var heights = (f.storeMessages || []).filter(function (m) { return m.op === 'height'; });
      assert(heights.length, 'no fitted height was sent');
      var sent = heights[heights.length - 1].height;
      // The page adds Windows' title row, which stays above the page with a theme.
      var expected = Math.ceil(32 + rows[2].bottom + 2 * step + footer.offsetHeight + 4);
      assert(Math.abs(sent - expected) <= 1, 'fitted height ' + sent + ' does not cover rows and key hints (' + expected + ')');
      assert(sent < 32 + rows[2].bottom + 2 * 78 + footer.offsetHeight, 'missing items were sized as Windows cards');
    });
  });

  // Windows' own list wrappers: they center the list and size it from the panel width.
  function windowsWrappers(f) {
    var header = f.host.querySelector('.category-header-container'), list = f.host.querySelector('.clipboard-history-items-list');
    var lists = document.createElement('div'), group = document.createElement('div'), host = document.createElement('div');
    var item = document.createElement('div'), size = document.createElement('div');
    lists.className = 'expanded-view-content-lists'; host.className = 'category-header';
    item.className = 'expanded-view-content-lists-item'; size.className = 'expanded-view-content-lists-item-font-size-container';
    f.host.insertBefore(lists, header); lists.appendChild(group);
    group.appendChild(host); host.appendChild(header);
    group.appendChild(item); item.appendChild(size); size.appendChild(list);
    return { header: header, list: list };
  }
  function cssVariables(text) { document.getElementById('viewmodel-css-variables').textContent = ':root{' + text + '}'; }

  eachTheme('Command rows line up with the search field at any panel width and scale', function (f) {
    var entries = [f.add('edge-a','One'), f.add('edge-b','github.com/jayll1303', false), f.add('edge-c','git status', false)];
    var dom = windowsWrappers(f), failures = [];
    script(themed());
    return settle().then(function () {
      [280, 360, 540].forEach(function (width) {
        [1, 1.5].forEach(function (ratio) {
          f.host.style.width = width + 'px';
          cssVariables('--expanded-view-scale-ratio:' + ratio + ';--debug-text-scale-factor:1;--total-width-pixels:' + width + 'px');
          window.__winvPanelTweaks.runPassSync();
          var search = dom.header.querySelector('.winv-search-wrap').getBoundingClientRect();
          var tab = dom.header.querySelector('.winv-theme-all').getBoundingClientRect();
          var host = f.host.getBoundingClientRect(), inset = (look.edge || 16) * ratio + (look.frameEdge || 0);
          var boxes = entries.map(function (entry) { return entry.row.getBoundingClientRect(); });
          entries.forEach(function (entry, i) {
            // Cards share the width: the outer edges of the grid line up.
            var row = look.grid ? { left: Math.min.apply(null, boxes.map(function (b) { return b.left; })), right: Math.max.apply(null, boxes.map(function (b) { return b.right; })) } : boxes[i];
            if (Math.abs(row.left - search.left + look.out * ratio) > 1 || Math.abs(row.right - search.right - look.out * ratio) > 1 || Math.abs(tab.left - search.left - look.tab * ratio) > 1)
              failures.push(width + '@' + ratio + ' ' + entry.item.id + ' row ' + Math.round(row.left) + '-' + Math.round(row.right) +
                ' search ' + Math.round(search.left) + '-' + Math.round(search.right) + ' tab ' + Math.round(tab.left));
          });
          if (Math.abs(search.left - host.left - inset) > 1 || Math.abs(host.right - search.right - inset) > 1)
            failures.push(width + '@' + ratio + ' search is not inset by the scaled margin on both sides');
        });
      });
      cssVariables('--expanded-view-scale-ratio:1;--debug-text-scale-factor:1');
      assert(!failures.length, 'edges do not line up: ' + failures.join('; '));
    });
  });

  test('Command draws the concept details: tab underline, row bar, menu in the search field and typed marks', function (f) {
    var label = f.add('mark-label','Hidden original'), url = f.add('mark-url','github.com/jayll1303', false);
    var cmd = f.add('mark-cmd','git checkout -b feature/search', false), note = f.add('mark-note','Meet at 10 tomorrow', false);
    var pinnedText = f.add('mark-pinned','Pinned plain text', true);
    f.storage.setItem(storageKey(label.item.id), 'Work email');
    windowsWrappers(f);
    clearAll(f);
    script(themed());
    return settle().then(function () {
      var header = f.host.querySelector('.category-header-container');
      var css = document.getElementById('winv-theme-style').textContent;
      assert(css.indexOf('-calc(') < 0, 'a negated calc() is invalid CSS and is dropped');
      function pseudo(node, which) { return getComputedStyle(node, which); }
      // EdgeHTML reports a pseudo-element's scaled length as calc(3px).
      function px(value) { return parseFloat(String(value).replace(/^calc\(/, '')); }
      var all = header.querySelector('.winv-theme-all.winv-tab-on'), underline = pseudo(all, '::after');
      assert(underline.position === 'absolute' && px(underline.height) >= 2 && underline.backgroundColor !== 'transparent' &&
        underline.backgroundColor !== 'rgba(0, 0, 0, 0)', 'active tab has no accent underline: ' + [underline.content, underline.position, underline.height, underline.backgroundColor].join());
      var pinned = header.querySelector('.winv-pinned-action .category-header-action-content');
      assert(pseudo(pinned, '::before').content.indexOf('\uE718') >= 0, 'Pinned tab has no pin glyph');
      var search = header.querySelector('.winv-search-wrap'), field = search.getBoundingClientRect();
      assert(near(field.width, header.getBoundingClientRect().width), 'the search field does not take the width of the header');
      var rule = pseudo(search, '::after');
      assert(rule.position === 'absolute' && px(rule.height) >= 1 && px(rule.bottom) < 0, 'no rule under the search field');
      label.row.focus(); window.__winvPanelTweaks.runPassSync();
      var bar = pseudo(label.row, '::before'), row = label.row.getBoundingClientRect();
      assert(bar.display === 'block' && bar.position === 'absolute' && px(bar.width) >= 2 && px(bar.left) === 0, 'selected row has no accent bar');
      assert(pseudo(url.row, '::before').display === 'none', 'an unselected row shows the accent bar');
      assert(row.height > 0, 'row not laid out');
      [label, pinnedText].forEach(function (entry) {
        assert(entry.row.hasAttribute('data-winv-pinned'), 'pinned clip has no marker: ' + entry.item.id);
        var text = entry.row.querySelector('.winv-preview-label') || entry.row.querySelector('.clipboard-history-items-list-item-text');
        var mark = pseudo(entry.row.querySelector('.clipboard-history-items-list-item-content'), '::after');
        assert(mark.content.indexOf('\uE841') >= 0, 'marker is not a filled pin: ' + entry.item.id);
        var box = text.getBoundingClientRect(), content = entry.row.querySelector('.clipboard-history-items-list-item-content').getBoundingClientRect();
        assert(box.right < content.right - 60, 'marker does not follow the label: ' + entry.item.id);
      });
      assert(!url.row.hasAttribute('data-winv-pinned'), 'unpinned clip has a marker');
      function glyph(entry) { return entry.row.querySelector('.clipboard-history-items-list-item-content').getAttribute('data-winv-glyph'); }
      assert(glyph(label) === '\uE8EC', 'labeled clip has no tag icon');
      // EdgeHTML reports a pseudo-element's font family from its parent, so the rule is read instead.
      assert(glyph(cmd) === '</>' && /\[data-winv-row="cmd"\] \.clipboard-history-items-list-item-content:before\{font:[^}]*Consolas/.test(css), 'code clip has no code mark');
      assert(glyph(note) === '\uE8E4', 'text clip has no lines icon');
    });
  });

  eachList('Command key hints start below the last whole row when the panel opens', function (f) {
    var entries = [];
    for (var i = 0; i < 30; i++) entries.push(f.add('cut-' + i, 'Clip ' + i, false));
    script(themed({maxItems:0}));
    return settle().then(function () {
      window.scrollTo(0, window.pageYOffset + f.host.getBoundingClientRect().top - 40);
      window.__winvPanelTweaks.runPassSync();
      var footer = document.querySelector('.winv-theme-footer'), top = window.innerHeight - footer.offsetHeight;
      var rows = entries.map(function (e) { return e.row.getBoundingClientRect(); }), step = rows[1].top - rows[0].top;
      assert(rows[0].top < window.innerHeight - 200 && rows[rows.length - 1].bottom > window.innerHeight, 'rows do not run under the key hints');
      rows.forEach(function (row, n) {
        assert(row.top >= top - 0.5 || row.bottom <= top + 1, 'row ' + n + ' is cut by the key hints (' + Math.round(row.top) + '-' + Math.round(row.bottom) + ', hints at ' + Math.round(top) + ')');
      });
      assert(footer.offsetHeight >= look.hints && footer.offsetHeight < look.hints + step + 1, 'key hints grew past one row: ' + footer.offsetHeight);
      var list = entries[0].row.parentNode;
      assert(parseFloat(getComputedStyle(list).paddingBottom) >= footer.offsetHeight, 'the last row cannot scroll clear of the hints');
      window.scrollTo(0, 0);
      script(scalingAssets.restore);
      assert(!list.style.paddingBottom && !themeArtifacts(), 'key hint sizing survived disable');
    });
  });

  test('Compact draws the concept details: a rule under the tabs, type icons, plain Alt labels and nine rows', function (f) {
    var image = f.add('co-image','Image', false, 'image'), shot = f.add('co-shot','Image', false, 'image');
    var cmd = f.add('co-cmd','git status', false), hex = f.add('co-hex','#E97752', false), note = f.add('co-note','Meet at 10 tomorrow', false);
    var long = f.add('co-long','A long clip that keeps going well past the end of its one line row in the panel', false);
    var label = f.add('co-label','Hidden original'), last = [f.add('co-8','Eight', false), f.add('co-9','Nine', false)];
    f.storage.setItem(storageKey(label.item.id), 'Work email');
    window.NativeBridge_8 = { getClipboardItemsAsync: function () {
      return Promise.resolve([{ id: '{CO-IMAGE}', data: { availableFormats: { size: 1, 0: 'HTML Format' },
        getHtmlFormatAsync: function () { return Promise.resolve('<img src="https://images.example/lake-cabin.jpg">'); } } }]);
    } };
    look = LOOKS.Compact;
    windowsWrappers(f);
    script(themed());
    function pseudo(node, which) { return getComputedStyle(node, which); }
    function px(value) { return parseFloat(String(value).replace(/^calc\(/, '')); }
    function content(entry) { return entry.row.querySelector('.clipboard-history-items-list-item-content'); }
    function frame(entry) { return entry.row.querySelector('.clipboard-history-items-list-item-imageframe'); }
    return settle().then(settle).then(function () {
      var header = f.host.querySelector('.category-header-container'), host = header.parentNode;
      var css = document.getElementById('winv-theme-style').textContent;
      assert(css.indexOf('-calc(') < 0 && css.indexOf('undefined') < 0 && css.indexOf('NaN') < 0, 'the theme CSS holds an invalid length');
      assert(pseudo(header.querySelector('.winv-search-wrap'), '::after').display === 'none' && px(getComputedStyle(host).borderBottomWidth) > 0, 'the rule is not under the tabs');
      assert(searchInput(f).getAttribute('placeholder') === 'Search clipboard', 'wrong search placeholder');
      assert(pseudo(header.querySelector('.winv-pinned-action .category-header-action-content'), '::before').display === 'none', 'the Pinned tab has a pin');
      assert(!document.querySelector('.winv-theme-footer').children.length, 'Compact shows key hints');
      function glyph(entry) { return content(entry).getAttribute('data-winv-glyph'); }
      assert(glyph(cmd) === '>_' && glyph(hex) === '\uEF3C' && glyph(note) === '\uE90A' && glyph(long) === '\uF000' && glyph(label) === '\uE8EC', 'wrong type icons');
      // The clip's color, only as much darker as the selected row needs (3:1).
      var drop = pseudo(content(hex), '::before').color.match(/\d+/g).map(Number), selected = contrast(drop, [196, 220, 251]);
      assert(selected >= 3 && selected < 3.3 && Math.abs(drop[1] / drop[0] - 119 / 233) < .04 && Math.abs(drop[2] / drop[0] - 82 / 233) < .04, 'the eyedropper has not the clip color: ' + drop + ' at ' + selected);
      // A named image shows the type icon, an unnamed one itself in the same place.
      assert(content(image).getAttribute('data-winv-caption') === 'lake-cabin.jpg' && getComputedStyle(frame(image)).display === 'none' &&
        pseudo(content(image), '::before').display !== 'none', 'a named image has no type icon');
      var thumb = frame(shot).getBoundingClientRect(), row = shot.row.getBoundingClientRect();
      assert(thumb.width === 24 && thumb.height < row.height && pseudo(content(shot), '::before').display === 'none', 'an unnamed image does not show itself');
      var text = long.row.querySelector('.clipboard-history-items-list-item-text').getBoundingClientRect();
      assert(text.height <= 21 && text.right <= long.row.getBoundingClientRect().right - 40, 'a long clip runs under its Alt label');
      assert(last[1].row.getAttribute('data-winv-index') === '9' && px(pseudo(last[1].row, '::after').borderTopWidth) === 0, 'the ninth Alt label is missing or boxed');
      // Nine rows under the search field take less than Windows' 368 px page with its tabs.
      var used = last[1].row.getBoundingClientRect().bottom - host.getBoundingClientRect().top;
      assert(used <= 312, 'nine rows and the header take ' + used + ' px');
      label.row.focus(); window.__winvPanelTweaks.runPassSync();
      var bar = pseudo(label.row, '::before');
      assert(bar.display === 'block' && px(bar.width) === 4 && pseudo(note.row, '::before').display === 'none', 'the accent bar is not on the selected row only');
      script(Object.assign({}, config, {clipboardSearch:true}));
      return settle();
    }).then(function () {
      assert(searchInput(f).getAttribute('placeholder') === 'Search clipboard...', 'Windows default kept the Compact placeholder');
      delete window.NativeBridge_8;
    }, function (error) { delete window.NativeBridge_8; throw error; });
  });

  test('Terminal draws the concept details: one frame, type codes, bracketed tabs, plain Alt labels and an inverted row', function (f) {
    var label = f.add('te-label','Hidden original'), url = f.add('te-url','github.com/jayll1303', false);
    var cmd = f.add('te-cmd','git status', false), hex = f.add('te-hex','#E97752', false), note = f.add('te-note','Meet at 10 tomorrow', false);
    f.storage.setItem(storageKey(label.item.id), 'Work email');
    look = LOOKS.Terminal;
    windowsWrappers(f);
    script(themed());
    function pseudo(node, which) { return getComputedStyle(node, which); }
    function content(entry) { return entry.row.querySelector('.clipboard-history-items-list-item-content'); }
    return settle().then(function () {
      var header = f.host.querySelector('.category-header-container'), css = document.getElementById('winv-theme-style').textContent;
      assert(css.indexOf('-calc(') < 0 && css.indexOf('undefined') < 0 && css.indexOf('NaN') < 0, 'the theme CSS holds an invalid length');
      [[':before', '4px'], [':after', '8px']].forEach(function (line) {
        var frame = pseudo(document.body, line[0]);
        assert(frame.position === 'fixed' && frame.left === line[1] && frame.right === line[1] && frame.bottom === line[1] && frame.top === '0px' &&
          frame.pointerEvents === 'none', 'the frame line is not ' + line[1] + ' from the edges, or takes clicks');
      });
      assert([label, url, cmd, hex, note].map(function (e) { return content(e).getAttribute('data-winv-glyph'); }).join() === 'PIN,URL,CMD,HEX,TXT', 'wrong type codes');
      assert(searchInput(f).getAttribute('placeholder') === 'Search clipboard\u2588', 'wrong search placeholder');
      var all = header.querySelector('.winv-theme-all'), pinned = header.querySelector('.winv-pinned-action .category-header-action-content');
      assert(pseudo(all, '::before').content.indexOf('[') >= 0 && pseudo(all, '::before').visibility === 'visible' && pseudo(pinned, '::before').visibility === 'hidden', 'only the open tab stands in brackets');
      assert(document.querySelector('.winv-theme-footer').textContent === 'Enter PasteEsc Close', 'wrong key hints');
      assert(parseFloat(String(pseudo(url.row, '::after').borderTopWidth).replace(/^calc\(/, '')) === 0, 'the Alt label is boxed');
      url.row.focus(); window.__winvPanelTweaks.runPassSync();
      var on = getComputedStyle(url.row), off = getComputedStyle(note.row);
      assert(on.backgroundColor === 'rgb(88, 249, 133)' && getComputedStyle(content(url)).color === 'rgb(1, 15, 11)', 'the selected row is not inverted: ' + getComputedStyle(content(url)).color + ' on ' + on.backgroundColor);
      assert(off.backgroundColor !== on.backgroundColor, 'another row is inverted');
      assert(parseFloat(String(on.borderTopLeftRadius).replace(/^calc\(/, '')) === 0, 'the selected row is round: ' + on.borderTopLeftRadius);
      script(Object.assign({}, config, {clipboardSearch:true}));
      return settle();
    }).then(function () {
      assert(searchInput(f).getAttribute('placeholder') === 'Search clipboard...', 'Windows default kept the Terminal placeholder');
      assert(pseudo(document.body, ':before').content !== '""', 'Windows default kept the frame');
    });
  });

  test('switching native, Command, Compact, Terminal and back while the panel is open leaves each look as on its own', function (f) {
    var entries = [f.add('tri-a','git status', false), f.add('tri-b','Pinned original'), f.add('tri-c','Image', false, 'image')];
    f.storage.setItem(storageKey('tri-b'), 'Label');
    windowsWrappers(f);
    var seen = {}, chain = settle();
    var shared = {clipboardSearch:true, quickPaste:true, pinnedView:true, pinnedButton:true, minItems:1, maxItems:3};
    function snapshot() {
      return entries.map(function (e) {
        var c = getComputedStyle(e.row.querySelector('.clipboard-history-items-list-item-content'));
        return [rowBox(e), c.paddingLeft, c.paddingRight, e.row.getAttribute('data-winv-index')].join();
      }).join(';') + '|' + getComputedStyle(document.body).backgroundColor + '|' + lastHeight(f) + '|' + searchInput(f).getAttribute('placeholder');
    }
    ['', 'command', 'compact', 'terminal', 'command', '', 'terminal', 'compact', ''].forEach(function (name) {
      chain = chain.then(function () {
        script(Object.assign({}, config, shared, name ? {theme:name} : {}));
        return settle();
      }).then(settle).then(function () {
        var now = snapshot();
        if (seen[name]) assert(now === seen[name], (name || 'native') + ' changed after a switch: ' + now + ' instead of ' + seen[name]);
        seen[name] = now;
        assert(document.querySelectorAll('.winv-theme-footer').length === (name ? 1 : 0) && document.querySelectorAll('#winv-theme-style').length === (name ? 1 : 0), 'theme parts duplicated or left');
        if (!name) assert(!themeArtifacts(), 'native kept theme state');
      });
    });
    return chain.then(function () {
      assert(seen.command !== seen.compact && seen.compact !== seen[''] && seen.terminal !== seen.compact, 'the looks do not differ');
      altDigit(f, 1);
      assert(entries[0].item.selected === 1, 'Alt+1 failed after switching');
    });
  });

  // Windows' Up and Down focus the next row that shows anywhere in the list
  // and scroll only when it is outside the list. The fixture cannot run that
  // search, so the rows are focused as it does, with focus().
  eachTheme('Command keeps a row the arrow keys focus clear of the key hints and the header', function (f) {
    var entries = [];
    for (var i = 0; i < 60; i++) entries.push(f.add('arrow-' + i, 'Clip ' + i, false));
    var scroller = panelScroller(f, 360, window.innerHeight);
    script(themed({clipboardSearch:false, maxItems:0}));
    return settle().then(function () {
      var footer = document.querySelector('.winv-theme-footer'), hints = footer.getBoundingClientRect().top;
      // The first row Windows counts as shown although the key hints cover it.
      var under = entries.filter(function (e) {
        var r = e.row.getBoundingClientRect();
        return r.top < window.innerHeight - 1 && r.bottom > hints + 1;
      })[0];
      assert(under && entries.indexOf(under) > 0, 'no row runs under the key hints');
      var shown = under.row.getBoundingClientRect().top < window.innerHeight && scroller.getBoundingClientRect().bottom >= window.innerHeight;
      assert(shown, 'the covered row is outside the list, so Windows would scroll to it');
      under.row.focus();
      var r = under.row.getBoundingClientRect();
      assert(r.bottom <= hints + 1, 'Down left the focused row under the key hints (' + Math.round(r.bottom) + ' > ' + Math.round(hints) + ')');
      // Up to a row the sticky header covers.
      var host = document.querySelector('.winv-theme-header-host'), top = host.getBoundingClientRect().bottom;
      var covered = entries.filter(function (e) { var b = e.row.getBoundingClientRect(); return b.top < top - 1 && b.bottom > 0; }).pop();
      assert(covered, 'no row runs under the header');
      covered.row.focus();
      assert(covered.row.getBoundingClientRect().top >= host.getBoundingClientRect().bottom - 1, 'Up left the focused row under the header');
      scroller.scrollTop = 0;
    });
  });

  // Rows may start further out than the header (Compact). Whatever scrolls
  // behind the header or the key hints must stay hidden from edge to edge.
  eachTheme('Command header and key hints cover the rows behind them at any scroll position', function (f) {
    var entries = [], failures = [], checked = 0, selected = 0;
    for (var i = 0; i < 40; i++) entries.push(f.add('behind-' + i, 'Clip ' + i, i % 9 === 4));
    var scroller = panelScroller(f, 360, 420), chain = Promise.resolve();
    function checkCovers(where) {
      var host = document.querySelector('.winv-theme-header-host'), footer = document.querySelector('.winv-theme-footer');
      [host, footer].forEach(function (cover) {
        var c = cover.getBoundingClientRect(), top = Math.max(c.top, 0), bottom = Math.min(c.bottom, scroller.getBoundingClientRect().bottom, window.innerHeight);
        entries.forEach(function (e) {
          var r = e.row.getBoundingClientRect(), from = Math.max(r.top, top) + .5, to = Math.min(r.bottom, bottom) - .5;
          if (to <= from) return;
          if (e.row === document.activeElement) selected++;
          [r.left + 1, r.left + 5, r.left + r.width / 2, r.right - 5, r.right - 1].forEach(function (x) {
            [from, (from + to) / 2, to].forEach(function (y) {
              checked++;
              var hit = document.elementFromPoint(x, y);
              if (hit && e.row.contains(hit)) failures.push(where + ': ' + (cover === host ? 'header' : 'key hints') + ' leaves the row open at ' + Math.round(x - r.left) + ' of ' + Math.round(r.width));
            });
          });
        });
      });
    }
    [true, false].forEach(function (search) {
      [false, true].forEach(function (light) {
        chain = chain.then(function () {
          script(themed({clipboardSearch:search, lightTheme:light, maxItems:0}));
          return settle();
        }).then(function () {
          [[280, 1], [360, 1], [360, 1.25], [360, 1.5], [540, 1.8], [540, 2]].forEach(function (size) {
            scroller.style.width = f.host.style.width = size[0] + 'px';
            cssVariables('--expanded-view-scale-ratio:' + size[1] + ';--debug-text-scale-factor:1;--total-width-pixels:' + size[0] + 'px');
            window.__winvPanelTweaks.runPassSync();
            var where = [search ? 'search' : 'no search', light ? 'light' : 'dark', size.join('*')].join(' '), step = entries[1].row.getBoundingClientRect().height;
            assert(scroller.scrollWidth <= scroller.clientWidth, where + ': the list scrolls sideways');
            entries[6].row.focus();
            // The line above the header, where the list starts between two device
            // pixels, is hidden by a shadow, which hit tests do not see.
            var style = getComputedStyle(document.querySelector('.winv-theme-header-host'));
            assert(style.boxShadow.replace(/#(..)(..)(..)/, function (all, r, g, b) { return 'rgb(' + [r, g, b].map(function (h) { return parseInt(h, 16); }).join(', ') + ')'; }) === '0px -2px 0px ' + style.backgroundColor, where + ': a line of a row can show above the header: ' + style.boxShadow);
            // The selected row passes behind the header, then the last positions.
            var host = document.querySelector('.winv-theme-header-host').getBoundingClientRect();
            var start = scroller.scrollTop + entries[6].row.getBoundingClientRect().top - host.bottom;
            [.25, .5, .75, 1.1].forEach(function (part) { scroller.scrollTop = Math.round(start + step * part); checkCovers(where); });
            scroller.scrollTop = 1e6; checkCovers(where + ' end');
            scroller.scrollTop = 0; checkCovers(where + ' start');
          });
        });
      });
    });
    return chain.then(function () {
      assert(checked > 500 && selected > 20, 'no row ran behind the header or key hints: ' + checked + ', ' + selected);
      assert(!failures.length, failures.length + ' open spots; ' + failures.slice(0, 4).join('; '));
    });
  });

  // Windows' Page Up and Page Down focus a row and scroll afterwards, by a page
  // less 32 pixels, to where that row just fits the list without a header.
  eachTheme('Command keeps a row the page keys select clear of the key hints and the header', function (f) {
    var entries = [], covered = 0, chain = Promise.resolve();
    for (var i = 0; i < 60; i++) entries.push(f.add('page-' + i, 'Clip ' + i, false));
    var scroller = panelScroller(f, 360, 420);
    function page(forward) {
      var size = scroller.clientHeight, from = scroller.scrollTop, limit = scroller.scrollHeight - size;
      var to = Math.max(0, Math.min(limit, from + (forward ? 1 : -1) * (size - 32))), edge = scroller.getBoundingClientRect().top;
      var at = entries.map(function (e) { return e.row; }).indexOf(document.activeElement), found = null;
      if (to !== from && to > 0 && to < limit) for (var n = at + (forward ? 1 : -1); n >= 0 && n < entries.length && !found; n += forward ? 1 : -1) {
        var r = entries[n].row.getBoundingClientRect(), y = r.top - edge + from;
        if (to <= y && y + r.height <= to + size) found = entries[n].row;
      }
      found = found || entries[forward ? entries.length - 1 : 0].row;
      found.focus();
      scroller.scrollTop = to;
      var view = clear();
      if (found.getBoundingClientRect().top < view.top - 1 || found.getBoundingClientRect().bottom > view.bottom + 1) covered++;
      return found;
    }
    function clear() {
      return { top: document.querySelector('.winv-theme-header-host').getBoundingClientRect().bottom, bottom: document.querySelector('.winv-theme-footer').getBoundingClientRect().top };
    }
    [true, false].forEach(function (search) {
      chain = chain.then(function () {
        script(themed({clipboardSearch:search, maxItems:0}));
        scroller.scrollTop = 0;
        return settle();
      }).then(function () {
        entries[0].row.focus();
        return [true, true, true, false, false, false].reduce(function (last, forward, n) {
          return last.then(function () {
            var row = page(forward);
            return settle().then(function () {
              var r = row.getBoundingClientRect(), view = clear();
              assert(document.activeElement === row, 'the page key lost its row');
              assert(r.top >= view.top - 1 && r.bottom <= view.bottom + 1, (search ? 'search' : 'no search') + ', page ' + n + ': the selected row is at ' + Math.round(r.top) + '-' + Math.round(r.bottom) + ', not in ' + Math.round(view.top) + '-' + Math.round(view.bottom));
            });
          });
        }, Promise.resolve());
      });
    });
    return chain.then(function () { assert(covered, 'no page put its row behind the header or key hints'); });
  });

  // Quick paste numbers the first nine clips only, wherever the list is.
  eachTheme('Command shows Alt labels on the first nine clips and none further down', function (f) {
    var entries = [];
    for (var i = 0; i < 30; i++) entries.push(f.add('nine-' + i, 'Clip ' + i, false));
    var scroller = panelScroller(f, 360, 300);
    script(themed({clipboardSearch:false, maxItems:0}));
    return settle().then(function () {
      entries[20].row.focus();
      scroller.scrollTop = scroller.scrollHeight / 2;
      return settle();
    }).then(function () {
      assert(badges(entries) === '1,2,3,4,5,6,7,8,9' + new Array(22).join(',-'), 'wrong Alt labels: ' + badges(entries));
    });
  });

  eachTheme('Command keeps the scrollbar beside the rows and a tight tab bar without search', function (f) {
    var entries = [];
    for (var i = 0; i < 12; i++) entries.push(f.add('bar-' + i, 'Clip ' + i, false));
    var scroller = panelScroller(f, 360, window.innerHeight);
    var bar = document.createElement('div');
    bar.className = 'scrollbar';
    bar.style.height = scroller.clientHeight + 'px';
    scroller.appendChild(bar);
    var before = entries.map(rowBox).join(';');
    script(themed({clipboardSearch:false, maxItems:0}));
    return settle().then(function () {
      var host = document.querySelector('.winv-theme-header-host'), footer = document.querySelector('.winv-theme-footer');
      var b = bar.getBoundingClientRect(), h = host.getBoundingClientRect(), row = entries[0].row.getBoundingClientRect();
      assert(host.classList.contains('winv-theme-header-plain'), 'the header without search is not a tab bar');
      assert(b.top >= h.bottom - 1 && b.bottom <= footer.getBoundingClientRect().top + 1, 'the scrollbar runs beside the header or key hints');
      assert(b.right <= window.innerWidth && b.right >= window.innerWidth - 8 - (look.frameEdge || 0), 'the scrollbar is not inside the panel edge');
      assert(b.left >= row.right - 1 || b.left >= window.innerWidth - 16, 'the scrollbar sits over the rows');
      bar.parentNode.removeChild(bar);
      script(scalingAssets.restore);
      assert(!themeArtifacts(), 'the tab bar or scrollbar places survived disable');
      assert(entries.map(rowBox).join(';') === before, 'rows moved after disable');
    });
  });

  function lastHeight(f) {
    var heights = (f.storeMessages || []).filter(function (m) { return m.op === 'height'; });
    return heights.length ? heights[heights.length - 1].height : 0;
  }
  function altDigit(f, digit) {
    var code = 48 + digit;
    f.native.shortcut(code, true, 64); f.native.shortcut(code, false, 64); f.native.shortcut(18, false, 0);
  }
  function visibleRows(entries) {
    return entries.filter(function (e) { return getComputedStyle(e.row).display !== 'none'; });
  }
  function badges(entries) { return entries.map(function (e) { return e.row.getAttribute('data-winv-index') || '-'; }).join(); }
  function searchInput(f) { return f.host.querySelector('.winv-search-input'); }
  function typeSearch(f, text) {
    searchInput(f).focus();
    return settle().then(function () { f.native.type(text); return settle(); });
  }
  var ALL_TABS = ['recent', 'emoji', 'gif', 'kaomoji', 'symbol'];

  eachTheme('Command fits its rows with the hidden tab row, minimum visible items and a larger scale', function (f) {
    var nav = document.createElement('div');
    nav.className = 'expanded-view-navigation'; nav.style.height = '40px';
    nav.setAttribute('data-winv-hidden-row', ''); nav.hidden = true;
    f.host.parentNode.insertBefore(nav, f.host);
    var entries = [f.add('scale-a', 'One', false), f.add('scale-b', 'Two', false)];
    cssVariables('--expanded-view-scale-ratio:1.5;--debug-text-scale-factor:1');
    script(themed({hidden:ALL_TABS, hideTabRow:true, minItems:5, maxItems:6, itemScale:150}));
    return settle().then(settle).then(function () {
      assert(getComputedStyle(nav).display === 'none' && nav.getBoundingClientRect().height === 0, 'the hidden tab row came back under Command');
      var rows = entries.map(function (e) { return e.row.getBoundingClientRect(); }), step = rows[1].top - rows[0].top;
      // The theme's default density sets the row height, times the panel scale and the clip size.
      assert(Math.abs(step - (look.row * 1.5 + (look.gap || 0)) * 1.5) < 2, 'rows ignore the scale or the clip size: ' + step);
      var footer = document.querySelector('.winv-theme-footer');
      assert(Math.abs(footer.offsetHeight - ((look.hints - (look.frameEdge || 0)) * 1.5 + (look.frameEdge || 0))) < 2, 'key hints ignore the panel scale: ' + footer.offsetHeight);
      var expected = Math.ceil(32 + rows[1].bottom + 3 * step + footer.offsetHeight + 4), sent = lastHeight(f);
      assert(Math.abs(sent - expected) <= 1, 'fitted height ' + sent + ' does not reserve three scaled Command rows (' + expected + ')');
      script(themed({hidden:ALL_TABS, hideTabRow:true, minItems:5, maxItems:6, itemScale:100}));
      return settle();
    }).then(function () {
      var rows = entries.map(function (e) { return e.row.getBoundingClientRect(); }), step = rows[1].top - rows[0].top;
      assert(Math.abs(step - (look.row + (look.gap || 0)) * 1.5) < 2, 'a live clip size change did not resize the rows: ' + step);
      var footer = document.querySelector('.winv-theme-footer');
      var expected = Math.ceil(32 + rows[1].bottom + 3 * step + footer.offsetHeight + 4);
      assert(Math.abs(lastHeight(f) - expected) <= 1, 'fitted height did not follow the live clip size change');
    }).then(function () {
      cssVariables('--expanded-view-scale-ratio:1;--debug-text-scale-factor:1');
      nav.parentNode.removeChild(nav);
    }, function (error) {
      cssVariables('--expanded-view-scale-ratio:1;--debug-text-scale-factor:1');
      nav.parentNode.removeChild(nav);
      throw error;
    });
  });

  eachTheme('Command search inside the Pinned view numbers and pastes only matching pinned clips', function (f) {
    var loose = f.add('sp-loose', 'Alpha loose', false), first = f.add('sp-first', 'Alpha pinned');
    var other = f.add('sp-other', 'Beta pinned'), second = f.add('sp-second', 'Alpha second');
    var all = [loose, first, other, second];
    script(themed());
    return settle().then(function () {
      f.host.querySelector('.winv-pinned-action button').click();
      return settle();
    }).then(function () {
      assert(badges(all) === '-,1,2,3', 'Pinned numbering is wrong: ' + badges(all));
      return typeSearch(f, 'alpha');
    }).then(function () {
      assert(visibleRows(all).map(function (e) { return e.item.id; }).join() === 'sp-first,sp-second', 'search in Pinned shows the wrong clips');
      assert(badges(all) === '-,1,-,2', 'search in Pinned numbers the wrong clips: ' + badges(all));
      altDigit(f, 2);
      assert(second.item.selected === 1 && first.item.selected === 0 && loose.item.selected === 0, 'Alt+2 pasted the wrong clip');
      f.native.press('Escape');
      return settle();
    }).then(function () {
      assert(f.native.stats.collapses === 0, 'the first Escape closed the panel');
      assert(f.host.querySelector('.winv-pinned-on') && getComputedStyle(loose.row).display === 'none', 'Escape left the Pinned view');
      assert(badges(all) === '-,1,2,3', 'numbers did not come back after clearing the search: ' + badges(all));
      f.host.querySelector('.winv-theme-all').click();
      return settle();
    }).then(function () {
      assert(badges(all) === '1,2,3,4', 'All did not number every clip: ' + badges(all));
    });
  });

  eachTheme('Command search finds a labeled clip by its label and its original while the label keeps masking it', function (f) {
    var plain = f.add('ls-plain', 'Something else', false), labeled = f.add('ls-label', 'secret original token');
    f.storage.setItem(storageKey(labeled.item.id), 'Work email');
    script(themed());
    return settle().then(function () {
      return typeSearch(f, 'work');
    }).then(function () {
      assert(getComputedStyle(plain.row).display === 'none' && getComputedStyle(labeled.row).display !== 'none', 'the label did not match');
      assert(!nativeTextShown(labeled) && labeled.row.querySelector('.winv-preview-label'), 'searching by label showed the original');
      assert(labeled.row.getAttribute('data-winv-index') === '1', 'the labeled match is not number 1');
      f.native.press('Escape');
      return settle();
    }).then(function () {
      return typeSearch(f, 'token');
    }).then(function () {
      assert(getComputedStyle(plain.row).display === 'none' && getComputedStyle(labeled.row).display !== 'none', 'the masked original did not match');
      assert(!nativeTextShown(labeled), 'searching by the original showed it');
      altDigit(f, 1);
      assert(labeled.item.selected === 1 && plain.item.selected === 0, 'Alt+1 did not paste the labeled clip');
    });
  });

  eachTheme('switching between Windows default and Command while the panel is open keeps the settings and the view', function (f) {
    var loose = f.add('sw-loose', 'Apple loose', false), pinned = f.add('sw-pin', 'Apple pinned original');
    var other = f.add('sw-other', 'Banana pinned');
    var all = [loose, pinned, other];
    f.storage.setItem(storageKey(pinned.item.id), 'Apple label');
    var shared = {clipboardSearch:true, quickPaste:true, pinnedView:true, pinnedButton:true, itemScale:150, minItems:5, maxItems:3, hidden:['gif']};
    var nativeSettings = Object.assign({}, config, shared), commandSettings = themed(shared);
    var nativeBox, nativeHeight, nativeStyle;
    function viewKept(label) {
      assert(getComputedStyle(loose.row).display === 'none' && getComputedStyle(other.row).display === 'none' &&
        getComputedStyle(pinned.row).display !== 'none', label + ': the Pinned view or the search filter was lost');
      assert(pinned.row.getAttribute('data-winv-index') === '1', label + ': the shortcut number was lost');
      assert(!nativeTextShown(pinned) && pinned.row.querySelector('.winv-preview-label'), label + ': the label stopped masking the clip');
      assert(searchInput(f) && f.host.querySelectorAll('.winv-search-input').length === 1, label + ': search box missing or duplicated');
    }
    script(nativeSettings);
    return settle().then(function () {
      f.host.querySelector('.winv-pinned-action button').click();
      return settle();
    }).then(function () {
      return typeSearch(f, 'apple');
    }).then(function () {
      viewKept('Windows default');
      nativeBox = rowBox(pinned); nativeHeight = lastHeight(f);
      nativeStyle = document.getElementById('winv-panel-tweaks-item-scale-style').textContent;
      assert(nativeHeight > 0, 'Windows default sent no fitted height');
      script(commandSettings);
      return settle();
    }).then(function () {
      viewKept('Command');
      assert(document.body.classList.contains('winv-theme-on'), 'Command did not take over');
      assert(f.host.querySelector('.winv-pinned-on') && !f.host.querySelector('.winv-theme-all.winv-tab-on'), 'Command did not show the Pinned tab as active');
      var row = pinned.row.getBoundingClientRect(), footer = document.querySelector('.winv-theme-footer');
      // Four more rows, or two more lines of cards for five clips.
      var expected = Math.ceil(32 + row.bottom + (look.grid ? 2 * (row.height + look.gap) : 4 * row.height) + footer.offsetHeight + 4);
      assert(Math.abs(lastHeight(f) - expected) <= 1, 'Command did not refit: ' + lastHeight(f) + ' instead of ' + expected);
      altDigit(f, 1);
      assert(pinned.item.selected === 1 && loose.item.selected === 0, 'Alt+1 under Command pasted the wrong clip');
      script(nativeSettings);
      return settle();
    }).then(function () {
      viewKept('back to Windows default');
      assert(!themeArtifacts(), 'Windows default kept theme state');
      assert(rowBox(pinned) === nativeBox, 'the native row did not get its size back');
      assert(document.getElementById('winv-panel-tweaks-item-scale-style').textContent === nativeStyle, 'the clip size changed');
      assert(Math.abs(lastHeight(f) - nativeHeight) <= 1, 'the native fitted height did not come back: ' + lastHeight(f) + ' instead of ' + nativeHeight);
      script(commandSettings);
      return settle();
    }).then(function () {
      viewKept('Command again');
      ['.winv-theme-all', '.winv-theme-footer', '#winv-theme-style'].forEach(function (sel) {
        assert(document.querySelectorAll(sel).length === 1, 'switching twice duplicated ' + sel);
      });
      script(scalingAssets.restore);
      assert(!themeArtifacts() && badges(all) === '-,-,-', 'disable after switching left mod state');
    });
  });

  eachTheme('Command shows image and no-preview clips as numbered rows of the right height', function (f) {
    var image = f.add('ic-image', 'Image', false, 'image'), none = f.add('ic-none', 'Unused', false, 'none'), text = f.add('ic-text', 'Text', false);
    script(themed());
    return settle().then(function () {
      assert(image.row.getAttribute('data-winv-row') === 'img', 'image clip is not an image row');
      // Cards side by side are as high as the higher one.
      [[text, look.row], [image, look.image || look.row], [none, look.grid ? look.image : look.row]].forEach(function (one) {
        assert(near(one[0].row.getBoundingClientRect().height, one[1], 1.5), one[0].item.id + ' is ' + one[0].row.getBoundingClientRect().height + ' px high');
      });
      var row = image.row.getBoundingClientRect(), frame = image.row.querySelector('.clipboard-history-items-list-item-imageframe').getBoundingClientRect();
      assert(frame.width > 0 && frame.top >= row.top - 1 && frame.bottom <= row.bottom + 1, 'thumbnail does not fit its row');
      assert(image.row.getAttribute('data-winv-index') === '1' && none.row.getAttribute('data-winv-index') === '2', 'image and no-preview clips lost their numbers');
    });
  });

  eachTheme('Command clip menu pins, unpins and deletes through Windows actions without pasting', function (f) {
    var pinned = f.add('mp-pinned', 'Pinned clip'), loose = f.add('mp-loose', 'Loose clip', false), clicks = [];
    [pinned, loose].forEach(function (entry) {
      var li = document.createElement('li');
      li.className = 'clipboard-history-items-list-item-action';
      entry.row.querySelector('.clipboard-history-items-list-item-actions-primary-view').appendChild(li);
      ko.applyBindings({ id: entry.item.isPinned() ? 3 : 2 }, li);
      // Like the fixture's other Windows actions, an action click is not a row selection.
      li.addEventListener('click', function (event) { event.stopPropagation(); clicks.push(entry.item.id); entry.item.isPinned(!entry.item.isPinned()); });
    });
    function menuOf(e) { return e.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view'); }
    script(themed({clipboardSearch:false}));
    return settle().then(function () {
      return openMenu(loose);
    }).then(function () {
      var cell = menuOf(loose).querySelector('.winv-theme-pin-cell');
      assert(cell && cell.getAttribute('aria-label') === 'Pin', 'menu has no Pin for an unpinned clip');
      cell.click();
      return settle();
    }).then(function () {
      assert(clicks.join() === 'mp-loose' && loose.item.isPinned(), 'Pin did not use the Windows action');
      assert(loose.item.selected === 0 && pinned.item.selected === 0, 'Pin pasted a clip');
      assert(loose.item.hidden === 1 && loose.row.hasAttribute('data-winv-pinned'), 'Pin did not close the menu or mark the clip');
      return openMenu(pinned);
    }).then(function () {
      var menu = menuOf(pinned);
      assert(menu.querySelector('.winv-theme-pin-cell').getAttribute('aria-label') === 'Unpin', 'menu has no Unpin for a pinned clip');
      var remove = Array.prototype.filter.call(menu.querySelectorAll('.clipboard-history-items-list-item-action'), function (a) {
        return a.getAttribute('data-winv-label') === 'Delete';
      })[0];
      assert(remove, 'menu has no Delete');
      remove.click();
      assert(pinned.item.nativeActionsClicked === 1, 'Delete did not reach the Windows action');
      assert(pinned.item.selected === 0 && loose.item.selected === 0, 'a menu action pasted a clip');
    });
  });

  eachTheme('opening the panel under Command resets the search and honors the pinned shortcut', function (f) {
    var loose = f.add('po-loose', 'Loose clip', false), pinned = f.add('po-pin', 'Pinned clip');
    function open(pinnedOnly) { window.eval(scalingAssets.panelOpen + pinnedOnly + ',false)'); return settle(); }
    clearAll(f);
    script(themed());
    return settle().then(function () {
      return typeSearch(f, 'loose');
    }).then(function () {
      assert(getComputedStyle(pinned.row).display === 'none', 'search did not filter');
      return open(true);
    }).then(function () {
      assert(!clearButton(f).offsetWidth, 'opening Pinned left Clear all');
      assert(searchInput(f).value === '' && getComputedStyle(pinned.row).display !== 'none', 'opening the panel kept the old search');
      assert(f.host.querySelector('.winv-pinned-on') && getComputedStyle(loose.row).display === 'none', 'the pinned shortcut did not open Pinned');
      assert(pinned.row.getAttribute('data-winv-index') === '1', 'Pinned numbering is wrong after opening');
      assert(document.activeElement === searchInput(f), 'search was not focused on open');
      return open(false);
    }).then(function () {
      assert(f.host.querySelector('.winv-theme-all.winv-tab-on') && getComputedStyle(loose.row).display !== 'none', 'Win+V did not open All');
      assert(loose.row.getAttribute('data-winv-index') === '1', 'All numbering is wrong after opening');
    });
  });

  eachTheme('Command label editor opened from a filtered list takes typing and Escape before the search', function (f) {
    var plain = f.add('le-plain', 'Something else', false), labeled = f.add('le-label', 'secret original token');
    f.storage.setItem(storageKey(labeled.item.id), 'Work email');
    var editor;
    script(themed());
    return settle().then(function () {
      return typeSearch(f, 'work');
    }).then(function () {
      assert(getComputedStyle(plain.row).display === 'none', 'search did not filter');
      return openEditor(labeled);
    }).then(function (input) {
      editor = input;
      assert(editor.value === 'Work email', 'editor did not open with the label');
      f.native.type('z');
      return settle();
    }).then(function () {
      assert(/z$/.test(editor.value), 'typing did not reach the label editor: ' + editor.value);
      assert(searchInput(f).value === 'work' && getComputedStyle(plain.row).display === 'none', 'typing in the editor changed the search');
      altDigit(f, 1);
      assert(labeled.item.selected === 0, 'Alt+1 pasted while the label editor was open');
      f.native.press('Escape');
      return settle();
    }).then(function () {
      assert(!labeled.row.querySelector('.winv-preview-editor input'), 'Escape did not close the editor');
      assert(searchInput(f).value === 'work' && getComputedStyle(plain.row).display === 'none', 'Escape in the editor cleared the search');
      assert(f.native.stats.collapses === 0, 'Escape in the editor closed the panel');
      return labeled.item.hideSecondaryViewAsync().then(settle);
    }).then(function () {
      assert(!nativeTextShown(labeled) && labeled.row.querySelector('.winv-preview-label').textContent.indexOf('Work email') >= 0, 'the discarded draft changed the label');
    });
  });

  eachTheme('Command follows Windows light and dark mode, also when it changes between opens, and ignores saved theme options', function (f) {
    f.add('appearance', 'Text', false);
    function back() { return getComputedStyle(document.body).backgroundColor; }
    function open(light) { window.eval(scalingAssets.panelOpen + 'false,' + light + ')'); return settle(); }
    // An earlier build's saved choices: OLED, translucent, custom accent.
    script(themed({themeOptions:'2.4.2.3.3.3.4.ff0000', lightTheme:true}));
    return settle().then(function () {
      assert(back() === look.light, 'light mode did not use the light colors: ' + back());
      return open(false);
    }).then(function () {
      assert(back() === look.dark, 'the next open kept the light colors: ' + back());
      return open(true);
    }).then(function () {
      assert(back() === look.light, 'the next open kept the dark colors: ' + back());
      script(themed({lightTheme:false}));
      return settle();
    }).then(function () {
      assert(back() === look.dark, 'dark mode did not use the dark colors: ' + back());
      var css = document.getElementById('winv-theme-style').textContent;
      assert(css.indexOf('@media (-ms-high-contrast:active)') >= 0, 'high contrast colors are missing');
      assert(css.indexOf('winv-enter') < 0 && css.indexOf('winv-pop 140ms') < 0, 'the theme fades with animations turned off');
      script(themed({animations:true}));
      assert((document.getElementById('winv-theme-style').textContent.indexOf('winv-enter') >= 0) === (look === LOOKS.Command), 'only Command fades in');
    });
  });

  eachTheme('Command label menu shows the original, brings the label back, saves a new label and clears it', function (f) {
    var entry = f.add('cl-label', 'secret original token');
    f.storage.setItem(storageKey(entry.item.id), 'Saved preview');
    script(themed({clipboardSearch:false}));
    return settle().then(function () { return openMenu(entry); }).then(function () {
      assert(entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view').getAttribute('data-winv-place') === 'pop', 'the label menu is not the Command popup');
      revealCell(entry).click(); return settle();
    }).then(function () {
      assert(!entry.row.querySelector('.winv-preview-label') && nativeTextShown(entry), 'Show original did not show the original under Command');
      assert(entry.item.selected === 0 && f.storage.getItem(storageKey(entry.item.id)) === 'Saved preview', 'Show original pasted or changed the label');
      return openMenu(entry);
    }).then(function () {
      revealCell(entry).click(); return settle();
    }).then(function () {
      assert(entry.row.querySelector('.winv-preview-label') && !nativeTextShown(entry), 'the label did not come back under Command');
      return openEditor(entry);
    }).then(function (input) {
      input.value = 'New label';
      entry.row.querySelector('.winv-preview-editor .winv-preview-save').click();
      return settle().then(settle);
    }).then(function () {
      assert(f.storage.getItem(storageKey(entry.item.id)) === 'New label' && entry.row.querySelector('.winv-preview-label').textContent.indexOf('New label') >= 0,
        'Save did not store and show the new label under Command');
      return openEditor(entry);
    }).then(function () {
      entry.row.querySelector('.winv-preview-editor .winv-preview-clear').click();
      return settle().then(settle);
    }).then(function () {
      assert(f.storage.length === 0 && nativeTextShown(entry) && !entry.row.querySelector('.winv-preview-label'), 'Clear did not remove the label under Command');
      assert(entry.row.getAttribute('data-winv-row') !== 'pin', 'the cleared clip still shows the label mark');
      assert(entry.item.selected === 0, 'label editing pasted the clip');
    });
  });

  function rectOf(outer) {
    var b = outer.getBoundingClientRect ? outer.getBoundingClientRect() : outer;
    return { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
  }
  // Inside the bounds on both axes.
  function inside(inner, outer, label) {
    var a = inner.getBoundingClientRect(), b = rectOf(outer);
    assert(a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && a.left >= b.left - 1 && a.right <= b.right + 1,
      label + ' (' + [a.left, a.right, a.top, a.bottom].map(Math.round).join() + ' outside ' + [b.left, b.right, b.top, b.bottom].map(Math.round).join() + ')');
  }
  // Scrolled into view, inside the bounds, and the topmost element at its center.
  function reachable(control, bounds, label) {
    if (typeof control.focus === 'function') control.focus();
    inside(control, bounds, label + ' is out of reach');
    var r = control.getBoundingClientRect(), hit = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    assert(r.width > 0 && r.height > 0 && hit && (hit === control || control.contains(hit)),
      label + ' is covered at its center by ' + (hit ? hit.className || hit.tagName : 'nothing'));
  }
  function menuActions(menu) {
    return Array.prototype.filter.call(menu.querySelectorAll('.clipboard-history-items-list-item-action'), function (a) {
      return a.parentNode === menu && a.offsetWidth > 0;
    }).sort(function (x, y) { return x.getBoundingClientRect().top - y.getBoundingClientRect().top; });
  }
  function visibleButtons(container) {
    return Array.prototype.filter.call(container.querySelectorAll('button,input'), function (b) { return b.offsetWidth > 0 && b.offsetHeight > 0; });
  }
  function addPinAction(entry) {
    var li = document.createElement('li');
    li.className = 'clipboard-history-items-list-item-action';
    entry.row.querySelector('.clipboard-history-items-list-item-actions-primary-view').appendChild(li);
    ko.applyBindings({ id: entry.item.isPinned() ? 3 : 2 }, li);
    li.addEventListener('click', function (event) { event.stopPropagation(); });
  }
  // A panel at the top of the window whose list area is the scroller. Windows'
  // list area is no layer of its own, so popups lie over the key hints.
  function panelScroller(f, width, height) {
    windowsWrappers(f);
    var scroller = f.wrapScroll(height);
    scroller.classList.add('expanded-view-content');
    scroller.style.position = 'absolute'; scroller.style.top = '0'; scroller.style.left = '0'; scroller.style.zIndex = 'auto';
    scroller.style.width = width + 'px'; f.host.style.width = width + 'px';
    return scroller;
  }

  eachTheme('Command popups stay inside a panel fitted to one clip and scroll to every action', function (f) {
    var entry = f.add('small-label', 'secret original token');
    f.storage.setItem(storageKey(entry.item.id), 'Work email');
    // Windows' Unpin action, so the menu holds the same five entries as the panel.
    addPinAction(entry);
    // The panel fitted to one labeled clip: 150 px of list under the tabs.
    var scroller = panelScroller(f, 360, 150);
    clearAll(f);
    script(themed({clipboardSearch:false, minItems:1, maxItems:1}));
    function menuOf() { return entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view'); }
    return settle().then(function () { return openMenu(entry); }).then(function () {
      var menu = menuOf();
      inside(menu, scroller, 'the clip menu leaves the panel');
      assert(menu.scrollHeight > menu.clientHeight + 1, 'the clip menu fits, so the small panel was not reproduced');
      var items = menuActions(menu);
      items[0].focus();
      f.native.press('ArrowUp');
      var last = document.activeElement;
      assert(last.getAttribute('data-winv-label') === 'Delete', 'ArrowUp from the first action did not reach Delete');
      inside(last, menu, 'Delete is not scrolled into view');
      f.native.press('ArrowDown');
      inside(document.activeElement, menu, 'the first action is not scrolled back into view');
      items.forEach(function (item) { reachable(item, scroller, 'clip menu item ' + (item.getAttribute('data-winv-label') || item.getAttribute('aria-label'))); });
      f.native.press('Escape');
      return settle();
    }).then(function () {
      return openEditor(entry);
    }).then(function (input) {
      var menu = menuOf();
      inside(menu, scroller, 'the label editor leaves the panel');
      inside(input, menu, 'the label field is not in view');
      visibleButtons(menu.querySelector('.winv-preview-editor')).forEach(function (b) { reachable(b, scroller, 'editor control ' + (b.textContent || b.tagName)); });
      f.native.press('Escape');
      return settle();
    });
  });

  // The panel grows by the room an open label editor asks for.
  function giveRoom(entry, scroller) {
    var room = entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view').__winvRoom;
    if (room) scroller.style.height = scroller.offsetHeight + room - window.innerHeight + 'px';
    return settle().then(function () { window.dispatchEvent(new Event('resize')); return settle(); });
  }

  // Every popup over the extremes of the valid settings: the smallest (50%)
  // and default panel width, clip size 50% (minimum), 100, 150 and 200%
  // (maximum), a panel fitted to one clip and the default height, search on
  // and off, and the first and last clip of a scrolled list.
  eachTheme('Command popups keep every control reachable across panel widths, clip sizes, heights, search and list ends', function (f) {
    var entries = [];
    for (var i = 0; i < 8; i++) entries.push(f.add('sweep-' + i, 'Clip number ' + i + ' with some longer text', i === 0 || i === 7));
    f.storage.setItem(storageKey('sweep-0'), 'First label');
    f.storage.setItem(storageKey('sweep-7'), 'Last label');
    addPinAction(entries[0]); addPinAction(entries[7]);
    clearAll(f);
    var scroller = panelScroller(f, 360, 332), failures = [], notes = [], combos = [];
    [180, 360].forEach(function (width) {
      [50, 100, 150, 200].forEach(function (size) {
        ['one', 'default'].forEach(function (height) {
          [false, true].forEach(function (search) {
            ['first', 'last'].forEach(function (end) { combos.push({ parity: [width === 360, size / 50, height === 'one', search, end === 'last'].reduce(function (n, v) { return n + Number(v); }, 0), width: width, size: size, height: height, search: search, end: end }); });
          });
        });
      });
    });
    function menuOf(entry) { return entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view'); }
    function S() { return window.__winvPanelTweaks || {}; }
    function attempt(name, check) { try { check(); } catch (error) { failures.push(name + ': ' + error.message); } }
    function run(c) {
      var name = c.width + 'px ' + c.size + '% ' + c.height + (c.search ? ' search' : ' no-search') + ' ' + c.end;
      var entry = c.end === 'first' ? entries[0] : entries[7], view, height;
      function stage(label, next) {
        return function (value) {
          try { return Promise.resolve(next(value)).then(null, function (error) { failures.push(name + ' ' + label + ': ' + error.message); }); }
          catch (error) { failures.push(name + ' ' + label + ': ' + error.message); }
        };
      }
      if (S().themeMenu) S().themeMenu();
      scroller.style.height = '332px'; scroller.scrollTop = 0;
      f.host.style.width = c.width + 'px'; scroller.style.width = c.width + 'px';
      script(themed({clipboardSearch:c.search, itemScale:c.size, maxItems:c.height === 'one' ? 1 : 0}));
      return settle().then(function () {
        var top = scroller.getBoundingClientRect().top;
        // One visible clip: the list ends under the first clip.
        if (c.height === 'one') scroller.style.height = Math.ceil(entries[0].row.getBoundingClientRect().bottom - top + 2) + 'px';
        if (c.end === 'last') scroller.scrollTop = scroller.scrollHeight;
        window.__winvPanelTweaks.runPassSync();
        var s = scroller.getBoundingClientRect(), footer = document.querySelector('.winv-theme-footer');
        view = { left: s.left, right: s.right, top: s.top, bottom: Math.min(s.bottom, window.innerHeight - footer.offsetHeight) };
        // Rows, chips and the search field.
        var row = entry.row.getBoundingClientRect(), text = entry.row.querySelector('.winv-preview-label') || entry.row.querySelector('.clipboard-history-items-list-item-text');
        attempt(name + ' row', function () { inside(entry.row, { left: s.left, right: s.right, top: -1e6, bottom: 1e6 }, 'row is wider than the panel'); });
        var textWidth = text ? text.getBoundingClientRect().width : 0;
        if (textWidth < 24) notes.push(name + ': row text is ' + Math.round(textWidth) + ' px wide');
        if (row.height > view.bottom - view.top) notes.push(name + ': a row (' + Math.round(row.height) + ' px) is taller than the list area');
        var input = f.host.querySelector('.winv-search-input');
        if (c.search && input && input.getBoundingClientRect().width < 60) notes.push(name + ': search field is ' + Math.round(input.getBoundingClientRect().width) + ' px wide');
        // The Alt digit chip is drawn in the row's right padding.
        var content = entry.row.querySelector('.clipboard-history-items-list-item-content');
        if (content && content.getBoundingClientRect().right > s.right + 1) notes.push(name + ': the Alt digit chip area is cut off');
        height = scroller.style.height;
      }).then(stage('clip menu', function () { return openMenu(entry).then(function () {
        var menu = menuOf(entry);
        attempt(name + ' clip menu', function () {
          assert(menu, 'clip menu did not open');
          inside(menu, view, 'clip menu leaves the panel');
          menuActions(menu).forEach(function (item) { reachable(item, view, 'clip menu item ' + (item.getAttribute('data-winv-label') || item.getAttribute('aria-label'))); });
        });
        f.native.press('Escape');
        return settle().then(function () { return entry.item.hideSecondaryViewAsync(); }).then(settle);
      }); })).then(stage('label editor', function () { return openEditor(entry).then(function () { return giveRoom(entry, scroller); }).then(function () {
        var s = scroller.getBoundingClientRect();
        view.bottom = Math.min(s.bottom, window.innerHeight - baseHintHeight());
        var menu = menuOf(entry), editor = menu && menu.querySelector('.winv-preview-editor');
        attempt(name + ' label editor', function () {
          assert(editor, 'label editor did not open');
          inside(menu, view, 'label editor leaves the panel');
          visibleButtons(editor).forEach(function (b) { reachable(b, view, 'editor control ' + (b.textContent || b.tagName)); });
        });
        f.native.press('Escape');
        return settle().then(function () { return entry.item.hideSecondaryViewAsync(); }).then(settle);
      }); }));
    }
    var chain = settle();
    combos = sweep(combos);
    combos.forEach(function (c) { chain = chain.then(function () { return run(c); }); });
    return chain.then(function () {
      samples.push({ name: look.name + ' popup sweep', combos: combos.length, notes: notes });
      assert(!failures.length, failures.length + ' unreachable: ' + failures.join(' | '));
    });
  });

  // Room a clip's text gets: the text itself, or for an image the caption
  // between the thumbnail and the row end. A focused row's actions cover the end.
  function textRoom(entry, selected) {
    var content = entry.row.querySelector('.clipboard-history-items-list-item-content'), cs = getComputedStyle(content);
    var c = content.getBoundingClientRect(), frame = entry.row.querySelector('.clipboard-history-items-list-item-imageframe');
    var left, right;
    if (frame) {
      var fr = frame.getBoundingClientRect();
      left = fr.width ? fr.right + parseFloat(getComputedStyle(frame).marginRight) : c.left + parseFloat(cs.paddingLeft);
      right = c.right - parseFloat(cs.paddingRight);
    } else {
      var t = (entry.row.querySelector('.winv-preview-label') || entry.row.querySelector('.clipboard-history-items-list-item-text')).getBoundingClientRect();
      left = t.left; right = t.right;
    }
    var bar = entry.row.querySelector('.clipboard-history-items-list-item-actions-primary-view').getBoundingClientRect();
    if (selected && (!t || t.top < bar.bottom && t.bottom > bar.top)) right = Math.min(right, bar.left);
    return Math.max(0, right - left);
  }
  function fitEntries(f) {
    return [f.add('fit-pin', 'Pinned clip text that is long enough to fill any row width'),
      f.add('fit-text', 'Plain clip text that is long enough to fill any row width', false),
      f.add('fit-image', 'Image', false, 'image')];
  }
  // EdgeHTML reports the unscaled font size here, so the theme's text size is scaled by the clip size.
  function emOf(size) { return look.font * size / 100; }
  function fitOf(f) { return f.host.querySelector('.clipboard-history-items-list').getAttribute('data-winv-fit'); }

  // Readable means at least four times the font size, about eight characters
  // of Segoe UI. At 200% a pinned clip's text gets about three times its
  // font size, some six characters, with its pin mark still shown.
  eachTheme('Command keeps clip text readable in the narrowest panel at every clip size, selected or not', function (f) {
    var entries = fitEntries(f), widths = {}, failures = [], chain = settle();
    entries.forEach(addPinAction);
    windowsWrappers(f); f.host.style.width = '180px';
    [50, 100, 150, 200].forEach(function (size) {
      chain = chain.then(function () { script(themed({itemScale:size})); return settle(); }).then(function () {
        window.__winvPanelTweaks.runPassSync();
        var em = emOf(size), min = (size === 200 ? 3 : 4) * em;
        widths[size + '% step'] = fitOf(f) || '0';
        entries.forEach(function (e) {
          [false, true].forEach(function (selected) {
            if (selected) e.row.focus(); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
            if (selected && document.activeElement !== e.row) failures.push(size + '% ' + e.item.id + ' did not take focus');
            // The picture fills its card, so there is no caption to measure.
            var w = look.grid && e === entries[2] ? Infinity : textRoom(e, selected), key = size + '% ' + e.item.id + (selected ? ' selected' : '');
            widths[key] = Math.round(w) + ' px, ' + (w / em).toFixed(1) + ' em';
            if (w < (selected ? 2 * em : min) - 0.5) failures.push(key + ' text is ' + widths[key]);
            // The ... button and Pin stay on top inside the focused row.
            if (selected && look.grid) e.row.scrollIntoView();
            if (selected) Array.prototype.forEach.call(e.row.querySelectorAll('.clipboard-history-items-list-item-actions-primary-view>li'), function (a) {
              var r = a.getBoundingClientRect(), row = e.row.getBoundingClientRect(), hit = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
              if (!(r.width > 0 && r.left >= row.left - 1 && r.right <= row.right + 1 && hit && (hit === a || a.contains(hit)))) failures.push(key + ' has an action out of reach');
            });
          });
          if (e.row.getBoundingClientRect().right > f.host.getBoundingClientRect().right + 1) failures.push(size + '% ' + e.item.id + ' is wider than the panel');
        });
      });
    });
    return chain.then(function () {
      // Width and theme changes recalculate the step.
      f.host.style.width = '360px'; script(themed({itemScale:100})); return settle();
    }).then(function () {
      window.__winvPanelTweaks.runPassSync();
      if (fitOf(f) !== null) failures.push('the default width kept step ' + fitOf(f));
      f.host.style.width = '180px'; window.__winvPanelTweaks.runPassSync();
      // Command's image caption beside its actions needs the smaller thumbnail.
      if (fitOf(f) !== look.step180) failures.push('narrowing to 180 px at 100% gave step ' + fitOf(f));
      script(Object.assign({}, config, {itemScale:200})); return settle();
    }).then(function () {
      if (fitOf(f) !== null || f.host.querySelector('[data-winv-fit]')) failures.push('Windows default kept a narrow-row step');
      samples.push({ name: look.name + ' narrow row text at 180 px', widths: widths });
      assert(!failures.length, failures.join(' | '));
    });
  });

  eachList('Command shortens the Alt chips to their digit on narrow rows, clear of the text and the actions', function (f) {
    var entries = [f.add('alt-a', 'First clip text that runs on past the end of a narrow row', false),
      f.add('alt-b', 'Second clip text that runs on past the end of a narrow row', false), f.add('alt-c', 'Image', false, 'image')];
    entries.forEach(addPinAction);
    windowsWrappers(f); f.host.style.width = '180px';
    var cases = [100, 150, 200].map(function (size) { return { size: size }; }).concat({ size: 100, rtl: true }, { size: 200, rtl: true }), steps = [];
    return eachCase(cases, function (one, check) {
      document.body.dir = one.rtl ? 'rtl' : 'ltr';
      script(themed({itemScale:one.size}));
      return settle().then(function () {
        window.__winvPanelTweaks.runPassSync();
        var step = +fitOf(f), k = one.size / 100;
        steps.push(step);
        check(step >= (one.size >= look.chipSize ? 1 : 0), 'narrow rows kept the whole Alt chip');
        entries.forEach(function (e, i) {
          var chip = getComputedStyle(e.row, ':after'), content = e.row.querySelector('.clipboard-history-items-list-item-content');
          check(chip.display !== 'none' && String(chip.content).indexOf('Alt') < 0 === step >= 1, 'chip ' + (i + 1) + ' reads ' + chip.content + ' at step ' + step);
          if (step < 1 || one.rtl) return;
          // A digit is about eight units wide in every theme's font.
          var row = e.row.getBoundingClientRect(), edge = row.right - [0, 8, 4, 2][step] * k, digit = edge - 8 * k;
          check(content.getBoundingClientRect().right - parseFloat(getComputedStyle(content).paddingRight) <= digit + 1, 'the text of clip ' + (i + 1) + ' runs under its digit');
          var actions = e.row.querySelector('.clipboard-history-items-list-item-actions-primary-view').getBoundingClientRect();
          check(actions.right <= digit + 1, 'the actions of clip ' + (i + 1) + ' cover its digit');
        });
      });
    }).then(function () {
      document.body.dir = '';
      assert(Math.max.apply(null, steps) >= 1, 'no row was narrow: ' + steps);
      altDigit(f, 2);
      assert(entries[1].item.selected === 1 && entries[0].item.selected === 0, 'Alt+2 did not paste the second clip');
    }, function (error) { document.body.dir = ''; throw error; });
  });

  eachList('Command rows keep their look at the default panel width', function (f) {
    var entries = fitEntries(f), failures = [], chain = settle();
    windowsWrappers(f); f.host.style.width = '360px';
    // From 150% a focused image row's actions can leave its caption too
    // little room, depending on Windows' action glyphs.
    [50, 100].forEach(function (size) {
      chain = chain.then(function () { script(themed({itemScale:size})); return settle(); }).then(function () {
        window.__winvPanelTweaks.runPassSync();
        var k = size / 100, plain = entries[1], image = entries[2];
        if (fitOf(f) !== null) failures.push(size + '% stepped to ' + fitOf(f));
        var content = getComputedStyle(plain.row.querySelector('.clipboard-history-items-list-item-content'));
        if (Math.abs(parseFloat(content.paddingRight) - look.end * k) > 1 || Math.abs(parseFloat(content.paddingLeft) - look.pad * k) > 1)
          failures.push(size + '% padding is ' + content.paddingLeft + ' ' + content.paddingRight);
        if (getComputedStyle(plain.row, ':after').display === 'none') failures.push(size + '% hides the Alt chip');
        var frame = image.row.querySelector('.clipboard-history-items-list-item-imageframe').getBoundingClientRect();
        if (Math.abs(frame.width - look.frame * k) > 1) failures.push(size + '% thumbnail is ' + Math.round(frame.width) + ' px');
        var actions = plain.row.querySelector('.clipboard-history-items-list-item-actions-primary-view').getBoundingClientRect();
        if (Math.abs(plain.row.getBoundingClientRect().right - actions.right - look.act * k) > 1) failures.push(size + '% actions moved');
      });
    });
    return chain.then(function () { assert(!failures.length, failures.join(' | ')); });
  });

  // Scroll events, animation frames and the editor's position check all run
  // before each look at the editor.
  function afterFrames() {
    return settle().then(function () {
      return new Promise(function (resolve) {
        requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(resolve, 60); }); });
      });
    });
  }
  function editorOf(entry) { return entry.row.querySelector('.winv-preview-editor'); }
  function popupOf(entry) { return entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view'); }

  // Panel width 180 and 360 px, clip size 50-200%, a panel fitted to one clip,
  // 150 px and the default height, search on and off, first and last clip.
  // Each case types a draft, tabs through every button and back, scrolls the
  // popup and its buttons to both ends, then saves, cancels or clears.
  [180, 360].forEach(function (width) { eachTheme('Command keeps the label editor and its draft while Tab and scrolling move through its buttons at ' + width + ' px', function (f) {
    var entries = [], failures = [], combos = [], ids = ['ed-0', 'ed-7'];
    for (var i = 0; i < 8; i++) entries.push(f.add(i === 0 ? 'ed-0' : i === 7 ? 'ed-7' : 'ed-' + i, 'Clip number ' + i + ' with some longer text', i === 0 || i === 7));
    addPinAction(entries[0]); addPinAction(entries[7]);
    var scroller = panelScroller(f, 360, 332);
    [width].forEach(function (width) {
      [50, 100, 150, 200].forEach(function (size) {
        ['one', 150, 'default'].forEach(function (height) {
          [false, true].forEach(function (search) {
            ['first', 'last'].forEach(function (end) {
              combos.push({ parity: [width === 360, size / 50, height === 'one', search, end === 'last'].reduce(function (n, v) { return n + Number(v); }, 0), width: width, size: size, height: height, search: search, end: end, action: ['save', 'cancel', 'clear'][combos.length % 3] });
            });
          });
        });
      });
    });
    function run(c, index) {
      var name = c.width + 'px ' + c.size + '% ' + c.height + (c.search ? ' search ' : ' no-search ') + c.end + ' ' + c.action;
      var entry = c.end === 'first' ? entries[0] : entries[7], id = c.end === 'first' ? ids[0] : ids[1], draft = 'Draft ' + index;
      var problems = [];
      function check(step) {
        var editor = editorOf(entry), input = editor && editor.querySelector('input');
        if (!editor) problems.push(step + ': the editor closed');
        else if (input.value !== draft) problems.push(step + ': the draft is "' + input.value + '"');
        else {
          // The field, where the native text box is drawn, stays whole inside the popup.
          var r = input.getBoundingClientRect(), p = popupOf(entry).getBoundingClientRect();
          if (r.top < p.top - 1 || r.bottom > p.bottom + 1 || r.height < 4) problems.push(step + ': the field is out of view');
        }
        return !!editor;
      }
      ids.forEach(function (key) { f.storage.setItem(storageKey(key), 'Label of ' + key); });
      f.host.style.width = c.width + 'px'; scroller.style.width = c.width + 'px';
      scroller.style.height = '332px'; scroller.scrollTop = 0;
      script(themed({clipboardSearch:c.search, itemScale:c.size, maxItems:c.height === 'one' ? 1 : 0}));
      return settle().then(function () {
        if (c.height === 'one') scroller.style.height = Math.ceil(entries[0].row.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top + 2) + 'px';
        else if (c.height === 150) scroller.style.height = '150px';
        if (c.end === 'last') scroller.scrollTop = scroller.scrollHeight;
        window.__winvPanelTweaks.runPassSync();
        f.native.stats.collapses = 0;
        return afterFrames();
      }).then(function () { return openEditor(entry); }).then(function (input) {
        return giveRoom(entry, scroller).then(function () { return type(input, draft); });
      }).then(afterFrames).then(function () {
        if (!check('typing')) return;
        var steps = Promise.resolve();
        [1, 2, 3, 4].forEach(function (n) {
          steps = steps.then(function () {
            if (!editorOf(entry)) return;
            f.native.press('Tab');
            return afterFrames().then(function () { check('Tab ' + n + ' to ' + (document.activeElement && (document.activeElement.textContent || document.activeElement.tagName))); });
          });
        });
        return steps;
      }).then(function () {
        var scrolls = Promise.resolve();
        [['buttons', 'end'], ['buttons', 'start'], ['popup', 'end'], ['popup', 'start']].forEach(function (s) {
          scrolls = scrolls.then(function () {
            var popup = popupOf(entry), box = popup && (s[0] === 'popup' ? popup : popup.querySelector('.winv-preview-editor-buttons'));
            if (!box || !editorOf(entry)) return;
            box.scrollTop = s[1] === 'end' ? box.scrollHeight : 0;
            return afterFrames().then(function () { check('scrolling the ' + s[0] + ' to the ' + s[1]); });
          });
        });
        return scrolls;
      }).then(function () {
        var editor = editorOf(entry);
        if (!editor) return;
        // A wheel over the field never reaches the list behind the popup.
        var wheel = document.createEvent('Event');
        wheel.initEvent('wheel', true, true); wheel.deltaY = 120;
        editor.querySelector('input').dispatchEvent(wheel);
        if (!wheel.defaultPrevented) problems.push('a wheel over the field reached the list');
        var target = editor.querySelector('.winv-preview-' + c.action);
        if (!target) { problems.push('no ' + c.action + ' button'); return; }
        target.focus();
        return afterFrames().then(function () {
          if (!check('focusing ' + c.action)) return;
          var r = target.getBoundingClientRect(), hit = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
          if (!(hit && (hit === target || target.contains(hit)))) {
            var region = target.parentNode.getBoundingClientRect(), popup = popupOf(entry).getBoundingClientRect();
            problems.push(c.action + ' is covered by ' + (hit ? hit.className || hit.tagName : 'nothing') + ' at ' + [r.top, r.bottom].map(Math.round) +
              ' region ' + [region.top, region.bottom].map(Math.round) + ' popup ' + [popup.top, popup.bottom].map(Math.round) + ' view ' + Math.round(scroller.getBoundingClientRect().bottom));
          }
          target.click();
          return afterFrames();
        }).then(function () {
          var stored = f.storage.getItem(storageKey(id));
          var expected = c.action === 'save' ? draft : c.action === 'cancel' ? 'Label of ' + id : null;
          if (stored !== expected) problems.push(c.action + ' stored ' + JSON.stringify(stored));
          if (editorOf(entry)) problems.push(c.action + ' left the editor open');
        });
      }).then(null, function (error) { problems.push(error.message); }).then(function () {
        if (problems.length) failures.push(name + ': ' + problems.join('; '));
        f.native.press('Escape'); f.native.press('Escape');
        return settle().then(function () { return entry.item.hideSecondaryViewAsync(); }).then(settle);
      });
    }
    var chain = settle();
    combos = sweep(combos);
    combos.forEach(function (c, index) { chain = chain.then(function () { return run(c, index); }); });
    return chain.then(function () {
      assert(!failures.length, failures.length + ' of ' + combos.length + ' cases failed: ' + failures.slice(0, 8).join(' | '));
    });
  }); });

  eachTheme('Command still closes the label editor for Escape, a deleted clip, a hidden panel and a history without the clip', function (f) {
    var entry = f.add('close-a', 'First clip text'), other = f.add('close-b', 'Second clip text', false);
    f.storage.setItem(storageKey('close-a'), 'Saved');
    windowsWrappers(f);
    script(themed());
    function start() {
      f.native.stats.collapses = 0;
      return openEditor(entry).then(function (input) { return type(input, 'Unsaved'); }).then(afterFrames);
    }
    function closed(reason) {
      assert(!entry.row.querySelector('.winv-preview-editor') && !window.__winvPanelTweaks.previewEditor, reason + ' left the editor open');
      // A clip that leaves the history also loses its saved label.
      assert(f.storage.getItem(storageKey('close-a')) !== 'Unsaved', reason + ' saved the draft');
    }
    return settle().then(start).then(function () {
      f.native.press('Escape'); return afterFrames();
    }).then(function () {
      closed('Escape');
      return entry.item.hideSecondaryViewAsync().then(settle);
    }).then(start).then(function () {
      f.native.model.isViewPresentedToUsers(false); return afterFrames();
    }).then(function () {
      closed('hiding the panel');
      f.native.model.isViewPresentedToUsers(true);
      return entry.item.hideSecondaryViewAsync().then(settle);
    }).then(start).then(function () {
      f.list.items([other.item]); entry.row.parentNode.removeChild(entry.row);
      window.__winvPanelTweaks.runPassSync();
      return afterFrames();
    }).then(function () {
      closed('a history without the clip');
    });
  });

  eachTheme('Command keeps a menu where the wheel left it and reveals the item the next arrow key focuses', function (f) {
    var entry = f.add('wheel-label', 'secret original token');
    f.storage.setItem(storageKey(entry.item.id), 'Work email');
    addPinAction(entry);
    var scroller = panelScroller(f, 360, 150);
    script(themed({clipboardSearch:false, minItems:1, maxItems:1}));
    return settle().then(function () { return openMenu(entry); }).then(function () {
      var menu = popupOf(entry);
      assert(menu.scrollHeight > menu.clientHeight + 1, 'the menu fits, so it cannot scroll');
      menuActions(menu)[0].focus();
      f.native.press('ArrowUp');
      assert(document.activeElement.getAttribute('data-winv-label') === 'Delete', 'ArrowUp did not reach Delete');
      return afterFrames();
    }).then(function () {
      var menu = popupOf(entry);
      inside(document.activeElement, menu, 'Delete is not in view');
      // The wheel scrolls the menu back to the top; placement passes follow.
      menu.scrollTop = 0;
      return afterFrames().then(function () { window.__winvPanelTweaks.runPassSync(); return afterFrames(); }).then(function () {
        assert(menu.scrollTop === 0, 'the menu jumped back to the focused item (scrollTop ' + menu.scrollTop + ')');
        f.native.press('ArrowUp');
        return afterFrames();
      }).then(function () {
        inside(document.activeElement, menu, 'the item the arrow key focused is not in view');
        f.native.press('Escape');
        return settle();
      });
    });
  });

  eachTheme('Command does not read a clip deleted while the lookup is pending when the filter hides every row', function (f) {
    var image = f.add('pend-image', 'Image', false, 'image'), other = f.add('pend-text', 'Alpha text', false);
    var reads = [], answer;
    window.NativeBridge_8 = { getClipboardItemsAsync: function () {
      return new Promise(function (resolve) { answer = resolve; });
    } };
    script(themed());
    return settle().then(function () {
      assert(typeof answer === 'function', 'the history lookup did not start');
      return typeSearch(f, 'zzz');
    }).then(function () {
      assert(getComputedStyle(other.row).display === 'none' && getComputedStyle(image.row).display === 'none', 'the filter did not hide every row');
      f.list.items.remove(image.item); image.row.parentNode.removeChild(image.row);
      window.__winvPanelTweaks.runPassSync();
      answer([{ id: '{PEND-IMAGE}', data: { availableFormats: { size: 1, 0: 'HTML Format' },
        getHtmlFormatAsync: function () { reads.push('pend-image'); return Promise.resolve('<img src="https://images.example/gone.png">'); } } }]);
      return settle();
    }).then(function () {
      assert(!reads.length, 'a deleted clip was read: ' + reads.join());
      delete window.NativeBridge_8;
    }, function (error) { delete window.NativeBridge_8; throw error; });
  });

  eachTheme('Command reads clip details only for clips without a label and forgets clips that leave the history', function (f) {
    var image = f.add('meta-image', 'Image', false, 'image'), labeled = f.add('meta-label', 'secret original token');
    f.storage.setItem(storageKey(labeled.item.id), 'Work email');
    var reads = [], lists = 0, pending = [], errorsBefore = errors.length;
    function clip(id, html) {
      return { id: '{' + id.toUpperCase() + '}', data: { availableFormats: { size: 2, 0: 'Bitmap', 1: 'HTML Format' },
        getHtmlFormatAsync: function () {
          reads.push(id);
          return new Promise(function (resolve) { pending.push(function () { resolve(html); }); });
        } } };
    }
    window.NativeBridge_8 = { getClipboardItemsAsync: function () {
      lists++;
      return Promise.resolve([clip('meta-image', 'Version:0.9\r\n<img src="https://images.example/lake-cabin.jpg">'),
        clip('meta-label', 'Version:0.9\r\n<img src="https://images.example/secret.png">')]);
    } };
    function caption(entry) { return entry.row.querySelector('.clipboard-history-items-list-item-content').getAttribute('data-winv-caption'); }
    function release() { var go = pending; pending = []; go.forEach(function (resolve) { resolve(); }); return settle(); }
    script(themed({clipboardSearch:false}));
    return settle().then(function () {
      assert(lists === 1, 'the history was not read for the image');
      assert(reads.join() === 'meta-image', 'a labeled clip was read: ' + reads.join());
      // A result that arrives after the clip got a label is dropped.
      window.__winvPanelTweaks.previewLabels['id:meta-image'] = 'Masked now';
      return release();
    }).then(function () {
      assert(caption(image) !== 'lake-cabin.jpg', 'a result for a masked clip was used');
      delete window.__winvPanelTweaks.previewLabels['id:meta-image'];
      window.__winvPanelTweaks.runPassSync();
      return settle();
    }).then(function () {
      assert(lists === 2 && reads.join() === 'meta-image,meta-image', 'the unmasked image was not read again: ' + lists + ' ' + reads.join());
      return release();
    }).then(function () {
      assert(caption(image) === 'lake-cabin.jpg', 'the image name is not shown: ' + caption(image));
      // A clip that leaves the history is forgotten, so it is read again if it comes back.
      f.list.items.remove(image.item); image.row.parentNode.removeChild(image.row);
      window.__winvPanelTweaks.runPassSync();
      image = f.add('meta-image', 'Image', false, 'image');
      return settle();
    }).then(function () {
      assert(lists === 3, 'a clip that left the history was not forgotten');
      // A result that arrives after disable is dropped.
      script(scalingAssets.restore);
      return release();
    }).then(function () {
      assert(!caption(image) && errors.length === errorsBefore, 'a result after disable changed the page');
      assert(reads.indexOf('meta-label') < 0, 'a labeled clip was read');
      delete window.NativeBridge_8;
    }, function (error) { delete window.NativeBridge_8; throw error; });
  });

  test('Windows default sends no fitted height once item fitting is off, after the history emptied', function (f) {
    f.add('fit-off', 'Only clip', false);
    script(Object.assign({}, config, {maxItems:1, minItems:1}));
    function sent() { return (f.storeMessages || []).filter(function (m) { return m.op === 'height'; }).map(function (m) { return m.height; }); }
    return settle().then(settle).then(function () {
      assert(sent().length && sent()[sent().length - 1] > 0, 'no fitted height for one clip: ' + sent().join());
      // The last clip was deleted: Windows shows its empty history message.
      f.owner.updateViewListBinding(7, {}, [{ items: [], status: 2 }], [], {});
      return settle();
    }).then(function () {
      script(Object.assign({}, config, {maxItems:0}));
      return settle().then(settle);
    }).then(function () {
      var heights = sent();
      assert(heights[heights.length - 1] === 0, 'item fitting off kept the last fitted height: ' + heights.join());
    });
  });

  // Saving fails, then works: the editor, its draft and the field stay, and
  // Save can be pressed again in the shortest editors.
  eachTheme('Command keeps the label editor, its draft and a reachable Save when saving fails, and a retry saves', function (f) {
    var entries = [], failures = [], combos = [];
    for (var i = 0; i < 8; i++) entries.push(f.add('sf-' + i, 'Clip number ' + i + ' with some longer text', i === 0 || i === 7));
    addPinAction(entries[0]); addPinAction(entries[7]);
    var scroller = panelScroller(f, 360, 332);
    [[360, 150, 100], [180, 198, 100], [180, 198, 200], [360, 368, 200]].forEach(function (g) {
      ['first', 'last'].forEach(function (end) { combos.push({ width: g[0], height: g[1], size: g[2], end: end }); });
    });
    function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    function run(c, index) {
      var name = c.width + 'x' + c.height + ' ' + c.size + '% ' + c.end;
      var entry = c.end === 'first' ? entries[0] : entries[7], id = c.end === 'first' ? 'sf-0' : 'sf-7', draft = 'Retry ' + index;
      var problems = [], input, top;
      function intact(step) {
        var editor = editorOf(entry);
        if (!editor || !document.documentElement.contains(input)) { problems.push(step + ': the editor closed'); return false; }
        if (input.value !== draft) { problems.push(step + ': the draft is "' + input.value + '"'); return false; }
        if (Math.abs(input.getBoundingClientRect().top - top) >= 1) problems.push(step + ': the field moved');
        return true;
      }
      function press(step) {
        var save = editorOf(entry).querySelector('.winv-preview-save');
        save.focus();
        return afterFrames().then(function () {
          if (!intact(step + ' focus')) return false;
          var r = save.getBoundingClientRect(), region = save.parentNode;
          var hit = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
          if (region.clientHeight < save.offsetHeight) problems.push(step + ': the buttons area is ' + region.clientHeight + ' px');
          if (!(hit && (hit === save || save.contains(hit)))) { problems.push(step + ': Save is covered by ' + (hit ? hit.className || hit.tagName : 'nothing')); return false; }
          save.click();
          return true;
        });
      }
      ids().forEach(function (key) { f.storage.setItem(storageKey(key), 'Label of ' + key); });
      f.host.style.width = c.width + 'px'; scroller.style.width = c.width + 'px';
      scroller.style.height = '332px'; scroller.scrollTop = 0;
      script(themed({clipboardSearch:false, itemScale:c.size}));
      return settle().then(function () {
        scroller.style.height = c.height + 'px';
        if (c.end === 'last') scroller.scrollTop = scroller.scrollHeight;
        window.__winvPanelTweaks.runPassSync();
        f.native.stats.collapses = 0;
        return afterFrames();
      }).then(function () { return openEditor(entry); }).then(function (field) { input = field; return type(input, draft); }).then(afterFrames).then(function () {
        top = input.getBoundingClientRect().top;
        f.native.press('Tab');
        return afterFrames();
      }).then(function () {
        var region = editorOf(entry) && editorOf(entry).querySelector('.winv-preview-editor-buttons');
        if (region) region.scrollTop = region.scrollHeight;
        return afterFrames();
      }).then(function () {
        if (!intact('before saving')) return;
        f.failStore = true;
        return press('first Save').then(function (pressed) {
          if (!pressed) return;
          return wait(250).then(afterFrames).then(afterFrames).then(function () {
            if (!intact('after the failed save')) return;
            var error = editorOf(entry).querySelector('.winv-preview-save-error');
            if (!error || !error.textContent || error.getBoundingClientRect().height < 4) problems.push('the error is not shown');
            if (f.storage.getItem(storageKey(id)) !== 'Label of ' + id) problems.push('the failed save changed the label');
            f.failStore = false;
            return afterFrames().then(afterFrames).then(function () { return press('retry'); });
          }).then(function (pressed) {
            if (!pressed) return;
            return afterFrames().then(function () {
              var stored = f.storage.getItem(storageKey(id));
              if (stored !== draft) problems.push('the retry stored ' + JSON.stringify(stored));
              if (editorOf(entry)) problems.push('the retry left the editor open');
            });
          });
        });
      }).then(null, function (error) { problems.push(error.message); }).then(function () {
        f.failStore = false;
        if (problems.length) failures.push(name + ': ' + problems.join('; '));
        f.native.press('Escape'); f.native.press('Escape');
        return settle().then(function () { return entry.item.hideSecondaryViewAsync(); }).then(settle);
      });
    }
    function ids() { return ['sf-0', 'sf-7']; }
    var chain = settle();
    combos.forEach(function (c, index) { chain = chain.then(function () { return run(c, index); }); });
    return chain.then(function () {
      assert(!failures.length, failures.length + ' of ' + combos.length + ' cases failed: ' + failures.join(' | '));
    });
  });

  eachTheme('Command does not read a clip the filter hides and reads it once the filter clears', function (f) {
    var image = f.add('filt-image', 'Image', false, 'image'), other = f.add('filt-text', 'Alpha text', false);
    var reads = [], answer, pending = [];
    function caption() { return image.row.querySelector('.clipboard-history-items-list-item-content').getAttribute('data-winv-caption'); }
    window.NativeBridge_8 = { getClipboardItemsAsync: function () {
      return new Promise(function (resolve) { answer = function () {
        resolve([{ id: '{FILT-IMAGE}', data: { availableFormats: { size: 1, 0: 'HTML Format' },
          getHtmlFormatAsync: function () {
            reads.push('filt-image');
            return new Promise(function (done) { pending.push(function () { done('<img src="https://images.example/hidden-cabin.png">'); }); });
          } } }]);
      }; });
    } };
    function release() { var go = pending; pending = []; go.forEach(function (done) { done(); }); return settle(); }
    function clear() { searchInput(f).focus(); f.native.press('Escape'); return settle(); }
    script(themed());
    return settle().then(function () {
      assert(typeof answer === 'function', 'the history lookup did not start');
      return typeSearch(f, 'Alpha');
    }).then(function () {
      assert(getComputedStyle(image.row).display === 'none' && getComputedStyle(other.row).display !== 'none', 'the filter did not hide only the image');
      // The lookup returns while the filter hides the image.
      answer(); answer = null;
      return settle();
    }).then(function () {
      assert(!reads.length, 'a clip the filter hides was read: ' + reads.join());
      return clear();
    }).then(function () {
      assert(getComputedStyle(image.row).display !== 'none', 'the filter did not clear');
      if (answer) { answer(); answer = null; }
      return settle();
    }).then(function () {
      assert(reads.length === 1, 'the image was not read once the filter cleared: ' + reads.join());
      // A result that arrives after the filter hid the clip again is dropped.
      return typeSearch(f, 'Alpha');
    }).then(function () {
      return release();
    }).then(function () {
      assert(caption() !== 'hidden-cabin.png', 'a result for a clip the filter hides was used');
      return clear();
    }).then(function () {
      if (answer) { answer(); answer = null; }
      return settle();
    }).then(function () {
      assert(reads.length === 2, 'the image was not read again after the filter cleared: ' + reads.join());
      return release();
    }).then(function () {
      assert(caption() === 'hidden-cabin.png', 'the image name is not shown: ' + caption());
      delete window.NativeBridge_8;
    }, function (error) { delete window.NativeBridge_8; throw error; });
  });

  eachTheme('Command keeps Windows tabs, the hidden tabs and the hidden tab row', function (f) {
    f.add('tabs', 'Text');
    var nav = document.createElement('div'), gif = document.createElement('div'), emoji = document.createElement('div');
    nav.className = 'expanded-view-navigation';
    gif.id = 'navigation-menu-item-container-gif'; emoji.id = 'navigation-menu-item-container-emoji';
    gif.textContent = emoji.textContent = 'tab';
    nav.appendChild(emoji); nav.appendChild(gif); document.body.appendChild(nav);
    script(themed({hidden:['gif']}));
    return settle().then(function () {
      assert(document.body.classList.contains('winv-theme-on'),'theme is off');
      assert(getComputedStyle(nav).display !== 'none' && emoji.offsetWidth > 0,'theme hid the Windows tabs');
      assert(getComputedStyle(gif).display === 'none','hidden tab came back');
      assert(getComputedStyle(nav).color !== '' && document.body.classList.contains('winv-theme'),'tabs are not themed');
      // With every tab hidden, the row's own rule still removes it under a theme.
      nav.setAttribute('data-winv-hidden-row', ''); nav.hidden = true;
      script(themed({hidden:['recent','emoji','gif','kaomoji','symbol'], hideTabRow:true}));
      return settle();
    }).then(function () {
      assert(getComputedStyle(nav).display === 'none','theme showed the hidden tab row');
      assert(document.body.classList.contains('winv-theme-on'),'theme is off with the tab row hidden');
      nav.parentNode.removeChild(nav);
    }, function (error) { nav.parentNode.removeChild(nav); throw error; });
  });

  eachTheme('Command title names the view that shows, and starts where the tabs and rows do', function (f) {
    f.add('ti-a', 'First', false); f.add('ti-b', 'Second', false);
    var other = document.createElement('div');
    other.className = 'expanded-view-content';
    other.innerHTML = '<ul><li class="expanded-view-list-item">emoji</li></ul>';
    windowsWrappers(f); clearAll(f);
    document.getElementById('viewmodel-css-variables').textContent = ':root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1}';
    function title() { return f.storeMessages.filter(function (m) { return m.op === 'paint'; }).pop().id; }
    script(themed({clipboardSearch:false}));
    return settle().then(function () {
      assert(title() === look.title + (look.text || 'Clipboard') + (look.cursor || '') + '|Win+V', 'wrong title: ' + title());
      var header = f.host.querySelector('.category-header-container'), box = f.host.getBoundingClientRect();
      var inset = Number(look.title.split('|')[3]), all = header.querySelector('.winv-theme-all');
      var left = all.getBoundingClientRect().left + parseFloat(getComputedStyle(all).paddingLeft) - box.left;
      // Terminal's brackets stand outside the line its texts share.
      assert(Math.abs(left + (look.bracket || 0) - inset) < 1.5, 'All starts at ' + left + ' instead of ' + inset);
      f.host.style.display = 'none'; document.body.appendChild(other);
      window.__winvPanelTweaks.runPassSync();
      return settle();
    }).then(function () {
      assert(title() === look.title + (look.other || 'Emoji and more') + '|Win+.', 'wrong title over another tab: ' + title());
      document.body.removeChild(other); f.host.style.display = '';
      window.__winvPanelTweaks.runPassSync();
      return settle();
    }).then(function () {
      assert(title() === look.title + (look.text || 'Clipboard') + (look.cursor || '') + '|Win+V', 'the title did not come back');
    });
  });

  // Windows empties the clipboard's list and builds it again on every open
  // (viewLists([]), then the fetched history), as new objects and elements.
  function reopening(f) {
    var items = f.list.items().slice(), frames = [], watching = 0;
    f.enableNativeTemplate({ markup: f.entries()[0].markup });
    return {
      empty: function () { f.replace(null); },
      fill: function () {
        var next = Object.assign({}, f.list, { items: ko.observableArray(items.slice()) });
        f.replace(next);
      },
      raw: function () {
        return Array.prototype.filter.call(f.host.querySelectorAll('.clipboard-history-items-list-item'), function (row) {
          if (getComputedStyle(row).display === 'none') return false;
          return !row.hasAttribute('data-winv-row') || !row.parentNode.classList.contains('winv-theme-list') || !document.body.classList.contains('winv-theme-on');
        }).length;
      },
      // Counts native rows in every frame, before the page paints it.
      watch: function () {
        var api = this;
        (function frame() { frames.push(api.raw()); watching = requestAnimationFrame(frame); })();
      },
      painted: function () { cancelAnimationFrame(watching); return { frames: frames.length, raw: frames.filter(Boolean).length }; }
    };
  }
  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function themeShown() { return document.body.classList.contains('winv-theme-on') && !!document.querySelector('.winv-theme-footer'); }
  // What the mod runs in the page each time the panel opens.
  function openPanel(pinned) { window.eval(scalingAssets.panelOpen + !!pinned + ',false)'); }
  function complete(f, count) {
    return Array.prototype.filter.call(f.host.querySelectorAll('.winv-theme-list > li[data-winv-row]'), function (row) {
      return getComputedStyle(row).display !== 'none' && row.hasAttribute('data-winv-index');
    }).length === count;
  }
  eachTheme('Command styles the list Windows rebuilds on each open before the page can paint it', function (f) {
    for (var i = 0; i < 4; i++) f.add('re-' + i, 'Clip ' + i, false);
    var open = reopening(f), rounds = 0;
    script(themed());
    function round() {
      open.empty();
      return settle().then(function () {
        assert(document.body.classList.contains('winv-theme-on') && document.querySelector('.winv-theme-footer'),
          'the theme left the panel while Windows reloads the list');
        open.fill();
        assert(open.raw() === 4, 'the fixture did not build native rows');
        // Mutation observers run before the next task, so before any paint.
        return Promise.resolve().then(function () {}).then(function () {
          assert(open.raw() === 0, open.raw() + ' native rows could be painted');
          return settle();
        });
      }).then(function () {
        assert(open.raw() === 0 && f.host.querySelectorAll('li[data-winv-index]').length === 4, 'the rows are not complete');
        if (++rounds < 3) return round();
      });
    }
    return settle().then(round).then(function () {
      // Another view's empty list is not the clipboard's.
      var S = window.__winvPanelTweaks, tab = S.otherTab;
      S.otherTab = function () { return true; };
      open.empty();
      return settle().then(function () {
        S.otherTab = tab;
        assert(!document.body.classList.contains('winv-theme-on') && !document.querySelector('.winv-theme-footer'),
          'the theme stayed on over another view');
      });
    });
  });

  test('A theme keeps the details of clips that are still there when Windows rebuilds the list, and forgets the rest', function (f) {
    f.add('kept', 'Image', false, 'image'); f.add('gone', 'Image', false, 'image');
    var lists = 0, open = reopening(f), first = f.list.items()[0];
    function clip(id) {
      return { id: id, data: { availableFormats: { size: 1, 0: 'HTML Format' }, getHtmlFormatAsync: function () {
        return Promise.resolve('<img src="https://images.example/' + id + '.png">');
      } } };
    }
    window.NativeBridge_8 = { getClipboardItemsAsync: function () { lists++; return Promise.resolve([clip('kept'), clip('gone')]); } };
    function captions() {
      return Array.prototype.map.call(f.host.querySelectorAll('.clipboard-history-items-list-item-content'), function (c) { return c.getAttribute('data-winv-caption'); }).join();
    }
    script(themed({clipboardSearch:false}));
    return settle().then(settle).then(function () {
      assert(captions() === 'kept.png,gone.png', 'the details were not read: ' + captions());
      lists = 0; open.empty();
      return settle();
    }).then(function () {
      open.fill();
      return Promise.resolve().then(function () {}).then(function () {
        assert(captions() === 'kept.png,gone.png', 'the details came late after a reload: ' + captions());
        return settle();
      });
    }).then(function () {
      assert(lists === 0, 'the details were read again');
      f.replace(null);
      return settle();
    }).then(function () {
      f.replace(Object.assign({}, f.list, { items: ko.observableArray([first]) }));
      return settle();
    }).then(function () { open.empty(); return settle(); }).then(function () { open.fill(); return settle().then(settle); }).then(function () {
      assert(lists === 1 && captions() === 'kept.png,gone.png', 'a clip that left the history was not forgotten: ' + lists + ' ' + captions());
      delete window.NativeBridge_8;
    }, function (error) { delete window.NativeBridge_8; throw error; });
  });

  eachTheme('Command keeps working when a row it cannot read never gets styled', function (f) {
    f.add('odd-a', 'Clip', false);
    script(themed());
    return settle().then(function () {
      var S = window.__winvPanelTweaks, observed = 0, list = f.host.querySelector('.clipboard-history-items-list');
      var watch = new MutationObserver(function () { observed++; });
      watch.observe(document.body, { childList: true, subtree: true, attributes: true });
      var odd = document.createElement('li');
      odd.className = 'expanded-view-list-item clipboard-history-items-list-item';
      odd.setAttribute('ux-test-class', 'expanded-view-list-item');
      list.appendChild(odd);
      return settle().then(settle).then(function () {
        watch.disconnect(); list.removeChild(odd);
        assert(S === window.__winvPanelTweaks && observed < 12, 'an unreadable row kept the page busy: ' + observed);
      });
    });
  });

  eachTheme('Command paints no native row in any frame of a slow, quick, interrupted or Pinned opening', function (f) {
    for (var i = 0; i < 4; i++) f.add('fr-' + i, 'Clip ' + i, i === 1);
    var open = reopening(f);
    script(themed());
    return settle().then(function () {
      open.watch();
      openPanel(); open.empty();
      return wait(400);
    }).then(function () {
      assert(themeShown(), 'the theme left while a slow list loads');
      open.fill();
      return settle();
    }).then(function () {
      assert(complete(f, 4), 'a slow opening is not complete');
      // Closed and opened again before the first list is there.
      openPanel(); open.empty(); openPanel(); open.empty(); open.fill(); open.empty();
      return turn();
    }).then(function () {
      open.fill(); openPanel(); open.empty(); open.fill();
      return settle();
    }).then(function () {
      assert(complete(f, 4) && document.querySelectorAll('.winv-theme-footer').length === 1, 'quick reopening is not complete');
      openPanel(true); open.empty();
      return turn();
    }).then(function () { open.fill(); return settle(); }).then(function () {
      assert(complete(f, 1), 'a Pinned opening is not complete');
      openPanel(); open.empty(); open.fill();
      return settle();
    }).then(function () {
      var seen = open.painted();
      assert(complete(f, 4), 'the Pinned view stayed on');
      assert(seen.frames > 20 && !seen.raw, seen.raw + ' of ' + seen.frames + ' frames show native rows');
    });
  });

  eachTheme('Command gives the panel back when the history is empty or never loads, and takes it again with the next list', function (f) {
    f.add('nl-a', 'One', false); f.add('nl-b', 'Two', true);
    var open = reopening(f), shown = ko.observable(true);
    f.owner.parentViewModel.isLastShowHideEventShow = shown;
    script(themed());
    return settle().then(function () {
      f.replace({ id: 'message', items: ko.observableArray([]), config: { datasource: 7, header: { template: ko.observable('category-header-template') } },
        messageViewModel: { resultStatus: 2 } });
      return settle();
    }).then(function () {
      assert(!themeShown() && !document.querySelector('.winv-theme-footer'), 'key hints stay over an empty history');
      open.fill();
      return settle();
    }).then(function () {
      assert(themeShown() && complete(f, 2), 'the theme did not come back after an empty history');
      // Reading the history fails: Windows leaves its lists empty.
      openPanel(); open.empty();
      return wait(2500);
    }).then(function () {
      assert(themeShown(), 'a slow list lost the theme too early');
      return wait(900);
    }).then(function () {
      assert(!document.body.classList.contains('winv-theme-on') && !document.querySelector('.winv-theme-footer'), 'key hints stay when the list never comes');
      assert(document.body.classList.contains('winv-theme'), 'the panel lost its colors');
      openPanel(); open.empty(); open.fill();
      return Promise.resolve().then(function () {}).then(function () {
        assert(open.raw() === 0, 'native rows show after a failed opening');
        return settle();
      });
    }).then(function () {
      assert(themeShown() && complete(f, 2), 'the next opening is not complete');
    });
  });

  eachTheme('Command waits with a panel that closes while the list loads, and is ready at the next opening', function (f) {
    f.add('cl-a', 'One', false); f.add('cl-b', 'Two', false);
    var open = reopening(f), shown = ko.observable(true);
    f.owner.parentViewModel.isLastShowHideEventShow = shown;
    script(themed());
    return settle().then(function () {
      openPanel(); open.empty();
      return settle();
    }).then(function () {
      shown(false);
      return wait(3200);
    }).then(function () {
      assert(themeShown(), 'the closed panel lost the theme');
      shown(true); openPanel(); open.empty();
      return settle();
    }).then(function () {
      assert(themeShown(), 'the theme is off when the panel opens again');
      open.fill();
      return settle();
    }).then(function () {
      assert(complete(f, 2), 'the next opening is not complete');
      // The list can also come while the panel is closed.
      openPanel(); open.empty(); shown(false); open.fill();
      return settle();
    }).then(function () {
      assert(themeShown() && complete(f, 2), 'a list that came after closing was not drawn');
    });
  });

  eachTheme('Command can be changed or unloaded while the list loads, without leaving anything behind', function (f) {
    f.add('un-a', 'One', false); f.add('un-b', 'Two', true);
    var open = reopening(f), mine = look, others = Object.keys(LOOKS).map(function (key) { return LOOKS[key]; });
    var next = others[(others.indexOf(mine) + 1) % others.length];
    function back() { return getComputedStyle(document.body).backgroundColor; }
    script(themed());
    return settle().then(function () {
      // With the list there, and while the next one loads.
      look = next; script(themed()); look = mine;
      return settle();
    }).then(function () {
      assert(back() === next.dark && complete(f, 2), 'the theme did not change while the panel is open');
      open.empty();
      return turn();
    }).then(function () {
      script(themed());
      return settle();
    }).then(function () {
      assert(back() === mine.dark && document.querySelectorAll('#winv-theme-style').length === 1, 'the theme did not change while the list loads');
      open.fill();
      return Promise.resolve().then(function () {}).then(function () {
        assert(open.raw() === 0, 'native rows show after a theme change');
        return settle();
      });
    }).then(function () {
      assert(themeShown() && complete(f, 2), 'the list is not complete after a theme change');
      openPanel(); open.empty();
      return turn();
    }).then(function () {
      script(scalingAssets.restore);
      assert(!themeArtifacts() && !window.__winvPanelTweaks, 'unloading while the list loads left theme state');
      open.fill();
      return wait(3200);
    }).then(function () {
      assert(!themeArtifacts() && !f.host.querySelector('[data-winv-index],[data-winv-row]') && !window.__winvPanelTweaks, 'something ran after the unload');
      // The other way round: to Windows default while the list loads.
      script(themed());
      return settle();
    }).then(function () {
      open.empty();
      return turn();
    }).then(function () {
      script(themed({theme:undefined})); open.fill();
      return settle();
    }).then(function () {
      assert(!themeArtifacts() && f.host.querySelectorAll('li[data-winv-index]').length === 2, 'Windows default is not native after a change while loading');
    });
  });

  eachTheme('Command leaves the panel to Emoji and comes back, with the tabs in one place', function (f) {
    f.add('em-a', 'One', false); f.add('em-b', 'Two', false);
    document.getElementById('viewmodel-css-variables').textContent = ':root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1}';
    var open = reopening(f), nav = root.navigationMenuViewModel, saved = nav.navigationMenuItems;
    function item(id, on) { return { id: ko.observable(id), isSelected: ko.observable(on), shouldBeHidden: ko.observable(false) }; }
    var emoji = item('emoji', false), clips = item('clipboard', true);
    nav.navigationMenuItems = ko.observableArray([emoji, clips]);
    var top = document.createElement('div');
    top.className = 'expanded-view-top-container';
    top.innerHTML = '<div class="expanded-view-navigation"><div class="navigation-menu-item"><span class="navigation-menu-item-text">x</span></div></div>';
    f.host.insertBefore(top, f.host.firstChild);
    var icon = top.querySelector('.navigation-menu-item-text');
    function place() { return Math.round((icon.getBoundingClientRect().top - top.getBoundingClientRect().top) * 10) / 10; }
    var nativeHeight = top.getBoundingClientRect().height, tabs;
    function select(which) { emoji.isSelected(which === emoji); clips.isSelected(which === clips); }
    script(themed());
    return settle().then(function () {
      assert(themeShown(), 'the theme is off');
      tabs = place();
      // Windows empties the lists, then fills Emoji's.
      select(emoji); open.empty();
      return settle();
    }).then(function () {
      assert(!themeShown() && !document.querySelector('.winv-theme-footer'), 'key hints stay on Emoji');
      assert(place() === tabs, 'the tabs move on Emoji: ' + place() + ' instead of ' + tabs);
      assert(Math.abs(top.getBoundingClientRect().height - nativeHeight) < 1, 'Emoji starts at another height: ' + top.getBoundingClientRect().height + ' instead of ' + nativeHeight);
      select(clips); open.empty(); open.fill();
      return Promise.resolve().then(function () {}).then(function () {
        assert(open.raw() === 0, 'native rows show on the way back');
        return settle();
      });
    }).then(function () {
      assert(themeShown() && complete(f, 2) && place() === tabs, 'the list is not complete after Emoji');
    }).then(function () { nav.navigationMenuItems = saved; }, function (error) { nav.navigationMenuItems = saved; throw error; });
  });

  // Compact is light in both of Windows' modes. Windows' own content takes its
  // colors from variables on the page's root; every one is a marker here, so
  // any part that still followed Windows' dark mode would show it.
  var MARK = 'rgb(1, 2, 3)';
  function windowsColorNames() {
    var names = {}, css = document.querySelector('style').textContent, found, find = /var\((--[\w-]+)/g;
    while ((found = find.exec(css))) if (/color|background|border|hover|pressed|-rest|placeholder|separator|text-on/.test(found[1]) && !/size/.test(found[1])) names[found[1]] = true;
    return Object.keys(names);
  }
  function windowsDark(names) {
    var style = document.head.insertBefore(document.createElement('style'), document.head.firstChild.nextSibling);
    style.textContent = ':root{' + names.map(function (name) { return name + ':' + MARK; }).join(';') + '}';
    return style;
  }
  function windowsValue(name) { return getComputedStyle(document.body).getPropertyValue(name).replace(/^\s+|\s+$/g, ''); }
  function rgba(color) {
    var parts = /rgba?\(([^)]+)\)/.exec(color);
    if (color === 'transparent' || !parts) return [0, 0, 0, 0];
    parts = parts[1].split(',').map(parseFloat);
    return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
  }
  function behind(node) {
    var layers = [], color = [255, 255, 255];
    for (; node && node.nodeType === 1; node = node.parentNode) {
      var back = rgba(getComputedStyle(node).backgroundColor);
      layers.push(back); if (back[3] === 1) break;
    }
    layers.reverse().forEach(function (layer) { color = color.map(function (value, i) { return layer[i] * layer[3] + value * (1 - layer[3]); }); });
    return color;
  }
  // The parts of Windows' other tabs, with its own classes.
  var OTHER_TABS = '<div class="expanded-view-top-container"><div class="expanded-view-navigation">' +
      '<div class="navigation-menu-item"><span class="navigation-menu-item-text">a</span></div>' +
      '<div class="navigation-menu-item navigation-menu-item-selected"><span class="navigation-menu-item-text navigation-menu-item-text-selected">b</span>' +
      '<div class="navigation-menu-item-selected-container"><div class="navigation-menu-item-selected-highlight" data-fill></div></div></div></div>' +
      '<div class="search-box-container" data-fill><input class="search-box-input" value="cat"></div></div>' +
    '<div class="category-header-container"><span class="category-header-text">Symbols</span><button class="category-header-action-content">More</button></div>' +
    '<ul class="symbol-items-grid"><li class="expanded-view-list-item symbol-items-grid-item" tabindex="0" data-fill>+</li></ul>' +
    '<ul class="kaomoji-items-grid"><li class="expanded-view-list-item kaomoji-items-grid-item" tabindex="0" data-fill>:-)</li></ul>' +
    '<div class="expanded-view-messageview"><span class="expanded-view-messageview-titletext">Nothing here</span>' +
      '<span class="expanded-view-messageview-bodytext">Copy something</span><span class="expanded-view-messageview-linkText">Learn more</span>' +
      '<button class="expanded-view-messageview-actiontext">Turn on</button></div>' +
    '<div class="tooltip-view" data-fill><span>Tip</span></div>' +
    '<div class="flyout-action-menu-action-list" data-fill><span>Tone</span></div>';
  test('Compact makes every part Windows draws light while Windows is dark, and gives the colors back', function (f) {
    look = LOOKS.Compact;
    f.add('ld-a', 'One', false); f.add('ld-b', 'Two', true);
    var names = windowsColorNames(), dark = windowsDark(names), failures = [];
    var other = f.host.appendChild(document.createElement('div'));
    other.innerHTML = OTHER_TABS;
    function left() { return names.filter(function (name) { return windowsValue(name) === MARK; }); }
    function done(error) { dark.parentNode.removeChild(dark); if (other.parentNode) other.parentNode.removeChild(other); if (error) throw error; }
    script(themed({lightTheme:false}));
    return settle().then(function () {
      assert(names.length > 40, 'Windows\' color variables were not found: ' + names.length);
      assert(!left().length, 'still Windows\' dark colors: ' + left().join(', '));
      assert(getComputedStyle(document.body).backgroundColor === look.light, 'the panel is not light');
      each(other.querySelectorAll('*'), function (node) {
        var css = getComputedStyle(node), text = node.tagName === 'INPUT' ? node.value : node.children.length ? '' : node.textContent, back = behind(node);
        ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor'].forEach(function (key) {
          if (css[key] === MARK) failures.push(node.className + ' ' + key + ' follows Windows');
        });
        if (text && contrast(rgba(css.color), back) < 4.5) failures.push(node.className + ' text ' + css.color + ' on ' + back + ' is ' + contrast(rgba(css.color), back).toFixed(2));
        if (node.hasAttribute('data-fill') && !node.classList.contains('navigation-menu-item-selected-highlight') &&
          Math.min.apply(null, back) < 180) failures.push(node.className + ' is dark: ' + back);
        if (node.classList.contains('navigation-menu-item-selected-highlight') && contrast(back, rgba(look.light)) < 3) failures.push('the selected mark is hard to see');
      });
      assert(!failures.length, failures.join('; '));
      // Another theme keeps Windows' colors for what it does not draw itself.
      script(themed({theme:'command'}));
      return settle();
    }).then(function () {
      assert(windowsValue('--default-button-rest') === MARK && windowsValue('--search-box-background') === MARK, 'Command kept Compact\'s light colors');
      script(themed({theme:'compact'}));
      return settle();
    }).then(function () {
      assert(!left().length, 'Compact did not take the colors again');
      script(themed({theme:undefined}));
      return settle();
    }).then(function () {
      assert(left().length === names.length, 'Windows default did not get its colors back');
      script(themed({theme:'compact'}));
      return settle();
    }).then(function () {
      script(scalingAssets.restore);
      assert(left().length === names.length && !themeArtifacts(), 'unloading did not give Windows its colors back');
    }).then(function () { done(); }, done);
  });

  test('Compact looks the same with Windows dark and light, also where Windows draws the text', function (f) {
    look = LOOKS.Compact;
    var entry = f.add('sm-a', 'One'), dark = windowsDark(windowsColorNames()), seen = {};
    f.storage.setItem(storageKey(entry.item.id), 'Work email');
    f.add('sm-b', '#E97752', false); f.add('sm-c', 'git status', false);
    clearAll(f);
    function colorsOf(light) {
      f.storeMessages = [];
      script(themed({lightTheme:light}));
      var out = [], input, menu;
      function note(node, pseudo) {
        // Windows writes in text fields itself, once it is ready; see below.
        if (node.tagName === 'INPUT') return;
        var css = getComputedStyle(node, pseudo);
        out.push([node.className || node.tagName, pseudo || '', css.color, css.backgroundColor, css.borderTopColor, css.borderBottomColor, css.boxShadow].join(' '));
      }
      function all(root) { note(root); each(root.querySelectorAll('*'), function (node) { note(node); note(node, ':before'); note(node, ':after'); }); }
      return settle().then(function () {
        entry.row.focus();
        all(document.querySelector('.winv-theme-header-host')); all(entry.row.parentNode); all(document.querySelector('.winv-theme-footer'));
        return typeSearch(f, 'e');
      }).then(function () {
        var box = f.native.bridge.box;
        assert(box && box.foreground.a > .99 && contrast([box.foreground.r, box.foreground.g, box.foreground.b], behind(searchInput(f))) >= 4.5,
          'Windows writes the search in ' + JSON.stringify(box && box.foreground));
        window.__winvPanelTweaks.pinnedOnly = false; openPanel();
        return settle();
      }).then(function () { return openEditor(entry); }).then(function (opened) {
        input = opened; menu = entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view');
        var box = f.native.bridge.box;
        assert(box && Math.min(box.background.r, box.background.g, box.background.b, box.backgroundWithEmptyText.r) > 200 &&
          contrast([box.foreground.r, box.foreground.g, box.foreground.b], [box.background.r, box.background.g, box.background.b]) >= 4.5,
          'Windows writes the label in ' + JSON.stringify(box));
        all(menu);
        var paint = f.storeMessages.filter(function (m) { return m.op === 'paint'; })[0];
        assert(paint && paint.label === '#e6effc' && /^plain\|#0c0f14\|#4f5969\|/.test(paint.id), 'the title row is not light: ' + JSON.stringify(paint));
        f.native.press('Escape');
        return settle();
      }).then(function () { return entry.item.hideSecondaryViewAsync(); }).then(settle).then(function () { return out; });
    }
    return colorsOf(false).then(function (out) {
      seen = out;
      assert(out.length > 60 && !out.some(function (line) { return line.indexOf(MARK) >= 0; }), 'a part follows Windows\' dark mode: ' + out.filter(function (line) { return line.indexOf(MARK) >= 0; })[0]);
      return colorsOf(true);
    }).then(function (out) {
      var different = out.filter(function (line, i) { return line !== seen[i]; });
      assert(out.length === seen.length && !different.length, 'light and dark differ: ' + different[0]);
    }).then(function () { dark.parentNode.removeChild(dark); }, function (error) { dark.parentNode.removeChild(dark); throw error; });
  });

  test('Compact shows no dark frame while Windows, dark, opens, changes tabs and closes', function (f) {
    look = LOOKS.Compact;
    for (var i = 0; i < 4; i++) f.add('fr-' + i, 'Clip ' + i, false);
    var open = reopening(f), dark = windowsDark(windowsColorNames()), colors = {}, watching = 0, frames = 0;
    (function frame() {
      if (window.__winvPanelTweaks) { colors[getComputedStyle(document.body).backgroundColor + ' ' + windowsValue('--default-button-rest')] = true; frames++; }
      watching = requestAnimationFrame(frame);
    })();
    f.storeMessages = [];
    function end(error) { cancelAnimationFrame(watching); dark.parentNode.removeChild(dark); if (error) throw error; }
    script(themed({lightTheme:false}));
    return settle().then(function () {
      openPanel(); open.empty();
      return wait(120);
    }).then(function () {
      open.fill();
      return wait(120);
    }).then(function () {
      // Closed: the lists leave the page.
      open.empty();
      return wait(120);
    }).then(function () {
      openPanel(true); open.fill();
      return wait(120);
    }).then(function () {
      assert(frames > 5 && Object.keys(colors).length === 1 && Object.keys(colors)[0].indexOf(look.light) === 0, 'the panel showed ' + Object.keys(colors).join(', ') + ' in ' + frames + ' frames');
      assert(f.storeMessages.filter(function (m) { return m.op === 'paint'; }).every(function (m) { return m.label === '#e6effc'; }), 'the title row was painted in another color');
    }).then(function () { end(); }, end);
  });

  eachTheme('Command leaves the colors to Windows when high contrast is turned on, and takes them back', function (f) {
    f.add('hs-a', 'One', false);
    var match = window.matchMedia, on = false, dark = windowsDark(['--default-button-rest', '--foreground-primary-rest-color']);
    window.matchMedia = function (query) { return query.indexOf('high-contrast') >= 0 ? { matches: on } : match.call(window, query); };
    function paints() { return f.storeMessages.filter(function (m) { return m.op === 'paint'; }); }
    function end(error) { window.matchMedia = match; dark.parentNode.removeChild(dark); if (error) throw error; }
    f.storeMessages = [];
    script(themed());
    return settle().then(function () {
      assert(paints().length === 1, 'the title row was not painted once');
      on = true; openPanel();
      return settle();
    }).then(function () {
      var last = paints().pop();
      assert(paints().length === 2 && !last.label && !last.id, 'the title row kept the theme\'s colors in high contrast');
      if (look === LOOKS.Compact) assert(windowsValue('--default-button-rest') === MARK && windowsValue('--foreground-primary-rest-color') === MARK, 'Compact replaces Windows\' high contrast colors');
      openPanel();
      return settle();
    }).then(function () {
      assert(paints().length === 2, 'high contrast was reported again');
      on = false; openPanel();
      return settle();
    }).then(function () {
      assert(paints().length === 3 && paints().pop().label && getComputedStyle(document.body).backgroundColor === look.dark, 'the theme did not come back after high contrast');
    }).then(function () { end(); }, end);
  });

  // Windows' high contrast can't be turned on for one page, so its rules are
  // applied as if it were.
  eachTheme('Command uses Windows colors in high contrast and stands still without animations', function (f) {
    var entry = f.add('hc-a', 'One', false), other = f.add('hc-b', 'Two', false), match = window.matchMedia;
    function system(color) {
      var probe = document.body.appendChild(document.createElement('i'));
      probe.style.color = color; var value = getComputedStyle(probe).color;
      document.body.removeChild(probe); return value;
    }
    function moving() {
      return Array.prototype.filter.call(document.querySelectorAll('.winv-theme-list,.winv-theme-list *,.winv-theme-header *,.winv-theme-footer'), function (node) {
        return getComputedStyle(node).animationName !== 'none';
      }).length;
    }
    f.storeMessages = [];
    window.matchMedia = function (query) { return query.indexOf('high-contrast') >= 0 ? { matches: true } : match.call(window, query); };
    function restoreMatch() { window.matchMedia = match; }
    script(themed({animations:false}));
    return settle().then(function () {
      assert(!moving(), 'something is animated with animations off');
      assert(!f.storeMessages.some(function (m) { return m.op === 'paint'; }), 'the title row was painted in high contrast');
      var style = document.getElementById('winv-theme-style');
      style.textContent = style.textContent.replace(/@media \(-ms-high-contrast:active\)/g, '@media all');
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      [document.body, entry.row, f.host.querySelector('.winv-theme-header'), document.querySelector('.winv-theme-footer')].forEach(function (node) {
        var css = getComputedStyle(node);
        assert(css.backgroundColor === system('Window') && css.color === system('WindowText'), (node.className || node.tagName) + ' is ' + css.color + ' on ' + css.backgroundColor);
      });
      other.row.focus();
      var css = getComputedStyle(other.row);
      assert(css.backgroundColor === system('Highlight') && css.color === system('HighlightText'), 'the selected row is ' + css.color + ' on ' + css.backgroundColor);
      if (look.name === 'terminal') assert(getComputedStyle(document.body, ':before').display === 'none', 'the frame shows in high contrast');
      restoreMatch();
      script(themed({animations:true}));
      return settle();
    }).then(function () {
      assert(!!moving() === (look === LOOKS.Command), 'only Command fades its list in');
    }).then(restoreMatch, function (error) { restoreMatch(); throw error; });
  });

  test('Windows default draws a rebuilt list from its timer only, as before, and sends no colors', function (f) {
    f.add('nd-a', 'One', false); f.add('nd-b', 'Two', true);
    var open = reopening(f);
    script(themed({theme:undefined}));
    return settle().then(function () {
      var S = window.__winvPanelTweaks;
      openPanel(); open.empty();
      return settle().then(function () {
        open.fill();
        return Promise.resolve().then(function () {}).then(function () {
          assert(!f.host.querySelector('[data-winv-index]'), 'Windows default ran a pass before the timer');
          return settle();
        });
      }).then(function () {
        assert(f.host.querySelectorAll('li[data-winv-index]').length === 2 && S === window.__winvPanelTweaks, 'the native list is not complete');
        assert(!themeArtifacts() && !(f.storeMessages || []).some(function (m) { return m.op === 'paint'; }), 'Windows default went through the theme');
      });
    });
  });

  // Clear all beside the tabs: whole, in the row and in the same place however
  // little room there is, and the tabs where they are without it.
  eachTheme('Command shows Clear all at the end of the tabs, shortened before it touches them', function (f) {
    var entries = [f.add('fit-a', 'One', false), f.add('fit-b', 'Two', true)], header = f.host.querySelector('.category-header-container'), cases = [], seen = {};
    var node = clearAll(f), button = node.firstChild, scroller = panelScroller(f, 360, 400);
    var long = 'Alle Elemente der Zwischenablage l\u00f6schen';
    [[180, 1], [240, 1], [360, 1], [360, 2], [540, 1.5]].forEach(function (size, i) {
      function add(search, pinned, dir, text) { cases.push({ width: size[0], ratio: size[1], search: search, pinned: pinned, dir: dir, text: text }); }
      [true, false].forEach(function (search) { [true, false].forEach(function (pinned) { add(search, pinned, '', 'Clear all'); }); });
      add(i % 2 === 0, true, 'rtl', 'Clear all'); add(i % 2 === 1, false, 'rtl', long); add(i % 2 === 1, true, '', long);
    });
    cases.push({ width: 360, ratio: 1, search: true, pinned: true, dir: '', text: 'Clear all', size: 200 }, { width: 180, ratio: 1, search: false, pinned: true, dir: '', text: 'Clear all', size: 200 });
    function boxes(nodes) { return nodes.filter(function (n) { return n && n.offsetWidth; }).map(function (n) { var b = n.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round).join(); }).join(' '); }
    return eachCase(cases, function (one, check) {
      document.body.dir = one.dir;
      scroller.style.width = f.host.style.width = one.width + 'px';
      cssVariables('--expanded-view-scale-ratio:' + one.ratio + ';--debug-text-scale-factor:1;--total-width-pixels:' + one.width + 'px');
      button.firstChild.textContent = one.text;
      script(themed({ clipboardSearch: one.search, pinnedButton: one.pinned, itemScale: one.size || 100 }));
      return settle().then(function () {
        var tabs = [header.querySelector('.winv-theme-all'), header.querySelector('.winv-pinned-action button'), header.querySelector('.category-header-text')].filter(function (n) { return n && n.offsetWidth; });
        var b = button.getBoundingClientRect(), h = header.getBoundingClientRect(), last = tabs[tabs.length - 1].getBoundingClientRect(), rtl = !!one.dir;
        var short = header.classList.contains('winv-theme-short'), words = button.firstChild.getBoundingClientRect();
        check(tabs.length === (one.pinned ? 2 : 1), 'shows ' + tabs.length + ' tabs');
        check(rtl ? b.right <= last.left + .5 && near(b.left, h.left) : b.left >= last.right - .5 && near(b.right, h.right), 'stands from ' + b.left + ' to ' + b.right + ' beside a tab from ' + last.left + ' to ' + last.right);
        check(Math.abs((b.top + b.bottom) / 2 - (last.top + last.bottom) / 2) < 2 * one.ratio + 1, 'is off the line of the tabs');
        check(b.width >= 14 * one.ratio && b.height >= 16 * one.ratio, 'is only ' + b.width + ' by ' + b.height + ' px');
        check(short || words.left >= b.left - .5 && words.right <= b.right + .5 && button.firstChild.scrollWidth <= button.firstChild.clientWidth + 1, 'cuts its text without the icon');
        check(!short || getComputedStyle(button, ':after').content.indexOf('\uE74D') >= 0 && button.title === one.text && getComputedStyle(button.firstChild).visibility === 'hidden', 'has no icon for the text it hides');
        check(short || !button.title, 'has a tooltip that repeats it');
        check(button.getAttribute('aria-label') === 'Clear all items except pinned items' && button.textContent === one.text, 'lost its name or text');
        var hit = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2);
        check(hit && button.contains(hit), 'is covered');
        if (one.search) check(near(header.querySelector('.winv-search-wrap').getBoundingClientRect().width, h.width), 'the search field is not as wide as the header');
        check(header.scrollWidth <= header.clientWidth + 1, 'makes the header scroll');
        if (one.text === 'Clear all') seen[one.width / one.ratio + (one.pinned ? '' : ' alone')] = short;
        // Windows takes the button away; nothing else moves.
        var before = boxes(tabs.concat(header, entries.map(function (e) { return e.row; })));
        header.removeChild(node); window.__winvPanelTweaks.runPassSync();
        check(boxes(tabs.concat(header, entries.map(function (e) { return e.row; }))) === before, 'moves the panel as it goes: ' + before);
        header.appendChild(node); window.__winvPanelTweaks.runPassSync();
        window.__winvPanelTweaks.pinnedOnly = true; window.__winvPanelTweaks.runPassSync();
        check(!button.offsetWidth, 'shows in the Pinned view');
        // Pinned is not as wide in every state.
        check(near(header.getBoundingClientRect().height, h.height), 'the Pinned view has another header height');
        window.__winvPanelTweaks.pinnedOnly = false; window.__winvPanelTweaks.runPassSync();
        check(boxes(tabs) === before.split(' ').slice(0, tabs.length).join(' ') && button.offsetWidth, 'All did not come back as it was');
      });
    }).then(function () {
      assert(!seen[360] && !seen['360 alone'] && !seen[240], 'the text gave way in a panel with room for it: ' + JSON.stringify(seen));
      script(scalingAssets.restore);
      assert(!themeArtifacts() && getComputedStyle(node).display !== 'none', 'disable left a trace on Clear all');
      document.body.dir = '';
    }, function (error) { document.body.dir = ''; throw error; });
  });

  // The settings contract. A theme changes how the panel looks; every other
  // setting keeps the meaning it has with Windows default. These scenarios run
  // for Windows default and for every theme the script defines, so a new theme
  // has to pass them too. Expected values come from what a setting promises,
  // never from a theme's own sizes.
  var CONTRACT_LOOKS = (function () {
    var source = scalingAssets.script, start = source.indexOf('var presets = {');
    var block = source.substring(start, source.indexOf('var preset = presets[name]', start)), names = [], found, entry = /\n {8}(\w+): \{\r?\n/g;
    while ((found = entry.exec(block))) names.push(found[1]);
    if (start < 0 || !names.length) throw new Error('the script defines no themes');
    return [''].concat(names);
  })();
  function contract(name, callback) {
    CONTRACT_LOOKS.forEach(function (theme) {
      test('Setting contract, ' + (theme || 'Windows default') + ': ' + name, function (f) {
        return callback(f, function (settings) {
          return Object.assign({}, config, {quickPaste:true, clipboardSearch:false, pinnedView:true, pinnedButton:true}, theme ? {theme:theme} : {}, settings || {});
        }, theme);
      });
    });
  }
  // Runs the cases one after another and reports every broken one.
  function eachCase(cases, callback) {
    var failures = [];
    return cases.reduce(function (chain, one) {
      return chain.then(function () { return callback(one, function (ok, message) { if (!ok) failures.push(JSON.stringify(one) + ' ' + message); }); });
    }, settle()).then(function () { assert(!failures.length, failures.length + ' broken: ' + failures.join(' | ')); });
  }
  function manyLines(count) {
    var lines = [];
    for (var i = 0; i < count; i++) lines.push('Line ' + (i + 1));
    return lines.join('\n');
  }
  function heightOf(entry) { return entry.row.getBoundingClientRect().height; }
  function near(value, expected, tolerance) { return Math.abs(value - expected) <= (tolerance || 1); }
  function baseHintHeight() {
    var footer = document.querySelector('.winv-theme-footer');
    if (!footer) return 0;
    var height = footer.style.height; footer.style.height = '';
    var base = footer.offsetHeight; footer.style.height = height;
    return base;
  }
  // The page at the height the panel was asked for: the list area, the
  // window's height and the bottom of the page all follow it, as in the panel.
  function pageOf(f, width) {
    var scroller = panelScroller(f, width || 360, 300), real = window.innerHeight, own = Object.getOwnPropertyDescriptor(window, 'innerHeight');
    // Key hints stand at the bottom of the page, not of the test window.
    function placeHints() {
      var footer = document.querySelector('.winv-theme-footer');
      if (footer) footer.style.setProperty('bottom', (real - page.real) + 'px', 'important');
    }
    var page = {
      scroller: scroller,
      // At a fractional display scale the page ends on a whole device pixel and
      // innerHeight is rounded.
      size: function (height) {
        page.asked = height;
        page.real = Math.floor(height * (page.ratio || 1)) / (page.ratio || 1);
        scroller.style.height = page.real + 'px';
        Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: Math.round(page.real) });
        placeHints();
        window.dispatchEvent(new Event('resize'));
        return settle();
      },
      // Follows the asked height until it stands still, as the panel does.
      fit: function (rounds) {
        return settle().then(settle).then(function () {
          var height = lastHeight(f) - 32;
          placeHints();
          window.__winvPanelTweaks.runPassSync();
          if (page.asked === height) return settle();
          assert(rounds !== 0, 'the asked height does not settle: ' + (f.storeMessages || []).filter(function (m) { return m.op === 'height'; }).slice(-6).map(function (m) { return m.height + ' ' + m.label; }).join(' / '));
          return page.size(height).then(function () { return page.fit((rounds || 5) - 1); });
        });
      },
      whole: function (entries) {
        var footer = document.querySelector('.winv-theme-footer'), end = scroller.getBoundingClientRect().bottom;
        if (footer) end = Math.min(end, footer.getBoundingClientRect().top);
        return visibleRows(entries).filter(function (e) { return e.row.getBoundingClientRect().bottom <= end + 1; }).length;
      },
      restore: function () { if (own) Object.defineProperty(window, 'innerHeight', own); else delete window.innerHeight; }
    };
    return page;
  }
  function withPage(f, callback) {
    var page = pageOf(f);
    return page.size(300).then(function () { return callback(page); }).then(page.restore, function (error) { page.restore(); throw error; });
  }
  // How many clips stand side by side: one, but for a theme's grid.
  function columnsOf(entries) { return +entries[0].row.parentNode.getAttribute('data-winv-columns') || 1; }
  // How many more lines of clips the minimum reserves.
  function missingLines(entries, minimum) {
    var columns = columnsOf(entries);
    return Math.max(0, Math.ceil(minimum / columns) - Math.ceil(entries.length / columns));
  }
  // Clips side by side are as high as the highest of them.
  function besides(entries, heights) {
    var tops = entries.map(function (e) { return Math.round(e.row.getBoundingClientRect().top); });
    return heights.map(function (h, i) { return Math.max.apply(null, heights.filter(function (_, n) { return tops[n] === tops[i]; })); });
  }
  // Whole clips the asked height shows, and the room it keeps below the last.
  function fitted(f, entries) {
    var limit = lastHeight(f) - 32 - baseHintHeight(), rows = visibleRows(entries).map(function (e) { return e.row.getBoundingClientRect(); });
    var count = rows.filter(function (r) { return r.bottom <= limit + 1; }).length;
    return { count: count, spare: rows.length ? limit - rows[rows.length - 1].bottom : limit, step: rows.reduce(function (step, r) { return step || Math.max(0, Math.round((r.top - rows[0].top) * 100) / 100); }, 0) };
  }

  // Clear all is Windows' own button in every look.
  contract('Clear all answers to the mouse and the keyboard, and is away in the Pinned view and when Windows takes it', function (f, set, theme) {
    var loose = f.add('ca-loose', 'Loose clip', false), kept = f.add('ca-kept', 'Kept clip', true), cleared = 0;
    var node = clearAll(f, function () { cleared++; }), button = node.firstChild, header = node.parentNode;
    return eachCase([{ search: false }, { search: true }], function (one, check) {
      script(set({ clipboardSearch: one.search }));
      cleared = 0;
      return settle().then(function () {
        var b = button.getBoundingClientRect(), hit = document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2);
        check(hit && button.contains(hit) && b.width > 14, 'cannot be clicked');
        check(nativeAcceptsFocus(button), 'cannot take the focus');
        var stops = f.native.model.keyboardEventHandler.getSortedTabStopElements().filter(function (n) { return header.contains(n); });
        check(stops.indexOf(button) === stops.indexOf(header.querySelector('.winv-pinned-action button')) + 1, 'does not follow Pinned with Tab');
        hit.click();
        check(cleared === 1, 'one click cleared ' + cleared + ' times');
        ['Enter', ' '].forEach(function (key, i) {
          button.focus();
          var event = new KeyboardEvent('keydown', { key: key, bubbles: true, cancelable: true });
          button.dispatchEvent(event);
          if (!event.defaultPrevented) button.click();
          check(cleared === 2 + i, (key === ' ' ? 'Space' : key) + ' cleared ' + (cleared - 1 - i) + ' times');
        });
        return settle();
      }).then(function () {
        check(document.activeElement === button, 'the focus went to ' + (document.activeElement.className || document.activeElement.tagName));
        // The clips go, and Windows takes its button away.
        f.list.items.remove(loose.item); loose.row.parentNode.removeChild(loose.row); header.removeChild(node);
        return settle();
      }).then(function () {
        check(!document.activeElement || document.activeElement === document.body, 'the focus went to ' + document.activeElement.className);
        check(kept.row.offsetHeight > 0 && !header.contains(button), 'the pinned clip went');
        header.appendChild(node); f.list.items.unshift(loose.item); kept.row.parentNode.insertBefore(loose.row, kept.row);
        return settle();
      }).then(function () {
        check(button.offsetWidth > 14, 'did not come back');
        header.querySelector('.winv-pinned-action button').click();
        return settle();
      }).then(function () {
        check(!button.offsetWidth && kept.row.offsetHeight > 0, 'shows in the Pinned view');
        (header.querySelector('.winv-theme-all') || header.querySelector('.winv-pinned-action button')).click();
        return settle();
      }).then(function () { check(button.offsetWidth > 14, 'did not come back with All'); });
    }).then(function () {
      f.list.items([]); [loose, kept].forEach(function (e) { e.row.parentNode.removeChild(e.row); }); header.removeChild(node);
      return settle();
    }).then(function () { assert(!clearButton(f), 'an empty history has a Clear all'); });
  });

  contract('item limits count whole clips and 0 keeps the height Windows gives the panel', function (f, set) {
    var entries = [], cases = [];
    for (var i = 0; i < 12; i++) entries.push(f.add('n-' + i, i === 4 ? 'Image' : 'Clip ' + i, i < 2, i === 4 ? 'image' : i === 6 ? 'none' : 'text'));
    // A saved maximum below the minimum arrives as the minimum (see LoadSettings).
    [[1,1],[1,2],[1,5],[1,9],[1,20],[3,5],[5,5],[12,20],[15,20]].forEach(function (items) {
      [100, 150].forEach(function (size) { cases.push({ items: items, size: size }); });
    });
    [1.25, 1.5, 1.75].forEach(function (ratio) { [100, 110, 130, 150].forEach(function (size) { cases.push({ items: [1, 5], size: size, ratio: ratio, search: true }); }); });
    cases.push({ items: [1, 5], size: 100, tabs: true }, { items: [1, 1], size: 100, search: true }, { items: [1, 5], size: 200, search: true });
    return withPage(f, function (page) {
      return eachCase(cases, function (one, check) {
        page.ratio = one.ratio;
        script(set({ minItems: one.items[0], maxItems: one.items[1], itemScale: one.size, clipboardSearch: !!one.search,
          hidden: one.tabs ? ALL_TABS : [], hideTabRow: !!one.tabs }));
        return page.fit().then(function () {
          var fit = fitted(f, entries), want = Math.min(12, one.items[1]), missing = missingLines(entries, one.items[0]);
          check(fit.count === want, 'asks for a height that shows ' + fit.count + ' clips instead of ' + want);
          check(page.whole(entries) === want, 'shows ' + page.whole(entries) + ' whole clips instead of ' + want);
          if (missing) check(fit.spare >= missing * fit.step - 1 && fit.spare < (missing + 1) * fit.step, 'keeps ' + fit.spare + ' px for ' + missing + ' missing clips of ' + fit.step);
        });
      }).then(function () {
        script(set({ minItems: 5, maxItems: 0 })); return settle();
      }).then(function () { assert(lastHeight(f) === 0, 'a maximum of 0 asked for a height of ' + lastHeight(f)); });
    });
  });

  contract('text line limits reserve the minimum and wrap up to the maximum', function (f, set, theme) {
    // Every type of clip that shows text, short and long; a label is text too.
    var texts = [manyLines(1), manyLines(2), manyLines(4), manyLines(12), new Array(60).join('Wrapped words '), 'https://example.com/' + new Array(40).join('path/'),
      'git status\ngit log\ngit diff\ngit add .', 'git commit -m "' + new Array(30).join('wrapped words ') + '"', '/srv/' + new Array(30).join('sample/'), '#E97752'];
    var clips = texts.map(function (text, i) { return f.add('lines-' + i, text, false); });
    var labels = ['Work email', new Array(12).join('A long label ')].map(function (text, i) {
      var entry = f.add('masked-' + i, manyLines(6)); f.storage.setItem(storageKey(entry.item.id), text); return entry;
    });
    var image = f.add('image', 'Image', false, 'image'), file = f.add('file', 'File', false, 'none');
    var one = {}, still = {}, cases = [];
    function textOf(entry) { return entry.row.querySelector('.winv-preview-label') || entry.row.querySelector('.clipboard-history-items-list-item-text'); }
    [[1,1],[1,3],[2,2],[2,5],[3,3],[3,4],[3,8],[1,2],[5,5],[4,9]].forEach(function (lines) {
      [100, 150].forEach(function (size) { cases.push({ lines: lines, size: size }); });
    });
    function measure(size) {
      script(set({ itemScale: size, minLines: 1, maxLines: 1 }));
      return settle().then(function () { one[size] = heightOf(clips[0]); still[size] = [heightOf(image), heightOf(file)]; });
    }
    return settle().then(function () { return measure(100); }).then(function () { return measure(150); }).then(function () {
      return eachCase(cases, function (c, check) {
        script(set({ itemScale: c.size, minLines: c.lines[0], maxLines: c.lines[1] }));
        return settle().then(function () {
          var all = clips.concat(labels), line = 20 * c.size / 100;
          // What a text would take without a maximum.
          var full = all.map(function (e) { return Math.max(1, Math.round(textOf(e).scrollHeight / line)); });
          function shown(n) { return Math.min(c.lines[1], Math.max(c.lines[0], n)); }
          var wants = besides(all, full.map(function (n) { return one[c.size] + (shown(n) - 1) * line; }));
          all.forEach(function (entry, i) {
            var name = entry.item.id + ' of ' + full[i] + ' lines', text = textOf(entry), row = entry.row.getBoundingClientRect(), box = text.getBoundingClientRect();
            check(near(heightOf(entry), wants[i], 1.5), name + ' is ' + heightOf(entry) + ' px high instead of ' + wants[i]);
            check(box.height >= Math.min(full[i], c.lines[1]) * line - 1, name + ' shows ' + box.height + ' px of text');
            check(near(box.height / line, Math.round(box.height / line), .06), name + ' cuts a line in half');
            check(box.top >= row.top - 1 && box.bottom <= row.bottom + 1 && box.right <= row.right + 1, name + ' runs out of its row');
          });
          check(full[1] === Math.max(2, theme ? 0 : c.lines[0]) && full[3] === 12 && full[4] > 9 && full[5] > 3 && full[11] > 1, 'the clips have ' + full.join() + ' lines');
          check(!nativeTextShown(labels[0]) && !nativeTextShown(labels[1]), 'the text a label masks shows');
          check(near(heightOf(image), still[c.size][0]) && near(heightOf(file), still[c.size][1]), 'the limits changed an image or file clip');
        });
      });
    }).then(function () {
      // Automatic limits are Windows' three-line card, or a theme's own row.
      script(set({ minLines: 0, maxLines: 0 })); return settle();
    }).then(function () {
      clips.concat(labels).forEach(function (entry) {
        assert(near(heightOf(entry), one[100] + (theme ? 0 : 40)), 'automatic limits give a row of ' + heightOf(entry) + ' px');
      });
    });
  });

  contract('item limits count whole clips of any number of text lines', function (f, set) {
    var entries = [1, 1, 3, 9, 1, 2, 7].map(function (n, i) { return f.add('mix-' + i, manyLines(n), false); }), cases = [];
    entries.push(f.add('mix-image', 'Image', false, 'image'));
    [[1,1],[1,3],[2,5],[3,3],[5,5]].forEach(function (lines) {
      [[1,1],[1,3],[1,4],[2,8],[10,12]].forEach(function (items) {
        [100, 150].forEach(function (size) { cases.push({ lines: lines, items: items, size: size }); });
      });
    });
    return withPage(f, function (page) {
      return eachCase(cases, function (one, check) {
        script(set({ minLines: one.lines[0], maxLines: one.lines[1], minItems: one.items[0], maxItems: one.items[1], itemScale: one.size }));
        return page.fit().then(function () {
          var fit = fitted(f, entries), want = Math.min(entries.length, one.items[1]), missing = missingLines(entries, one.items[0]);
          check(fit.count === want && page.whole(entries) === want, 'asks for ' + fit.count + ' and shows ' + page.whole(entries) + ' whole clips instead of ' + want);
          // A missing clip is as high as one with the minimum number of lines.
          if (missing) check(fit.spare >= missing * fit.step - 1 && fit.spare < (missing + 1) * fit.step, 'keeps ' + fit.spare + ' px for ' + missing + ' missing clips of ' + fit.step);
        });
      });
    });
  });

  contract('the clip size and the panel scale size the clips, never their width or the header', function (f, set) {
    // In a grid the image does not stand beside the text it is compared with.
    var clip = f.add('size-text', 'One line', false), beside = f.add('size-beside', 'Beside', false), image = f.add('size-image', 'Image', false, 'image');
    var header = f.host.querySelector('.category-header-container'), base, cases = [];
    [1, 1.5, 2].forEach(function (scale) { [50, 80, 100, 150, 200].forEach(function (size) { cases.push({ scale: scale, size: size }); }); });
    // "Scale content with the panel" off keeps the page's scale at 1 in a wider panel.
    cases.push({ scale: 1, size: 100, width: 180 }, { scale: 1, size: 100, width: 720 });
    function measure() {
      var text = clip.row.querySelector('.clipboard-history-items-list-item-text').getBoundingClientRect();
      return { row: heightOf(clip), image: heightOf(image), width: clip.row.getBoundingClientRect().width, header: header.getBoundingClientRect().height, text: text.height };
    }
    function apply(one) {
      cssVariables('--expanded-view-scale-ratio:' + one.scale + ';--debug-text-scale-factor:1');
      f.host.style.width = (one.width || 360) + 'px';
      script(set({ itemScale: one.size, minLines: one.lines || 3, maxLines: one.lines || 3 }));
      return settle();
    }
    return apply({ scale: 1, size: 100 }).then(function () {
      base = measure();
      return eachCase(cases, function (one, check) {
        var plain;
        return apply({ scale: one.scale, size: 100, width: one.width }).then(function () { plain = measure(); return apply(one); }).then(function () {
          var now = measure(), k = one.scale * one.size / 100;
          check(near(now.row, base.row * k, 1.5) && near(now.image, base.image * k, 1.5), 'rows are ' + now.row + ' and ' + now.image + ' px high, not ' + k + ' times ' + base.row + ' and ' + base.image);
          check(near(now.text, base.text * k, 1.5), 'text is ' + now.text + ' px high, not ' + k + ' times ' + base.text);
          check(near(now.width, plain.width) && near(now.header, plain.header), 'the clip size changed the width of the clips or the header');
        });
      });
    });
  });

  contract('quick-paste marks the first nine visible clips at every width and clip size', function (f, set) {
    var entries = [], cases = [];
    for (var i = 0; i < 11; i++) entries.push(f.add('q-' + i, 'Clip number ' + i, i === 0, i === 3 ? 'image' : 'text'));
    windowsWrappers(f);
    [180, 250, 360, 720].forEach(function (width) { [50, 100, 150, 200].forEach(function (size) { cases.push({ width: width, size: size }); }); });
    function mark(entry) {
      var s = getComputedStyle(entry.row, ':after');
      return s.display !== 'none' && s.visibility !== 'hidden' && s.content && s.content !== 'none' && s.content !== 'normal';
    }
    return eachCase(cases, function (one, check) {
      f.host.style.width = one.width + 'px';
      script(set({ itemScale: one.size }));
      return settle().then(function () { window.__winvPanelTweaks.runPassSync(); }).then(function () {
        [false, true].forEach(function (focused) {
          if (focused) entries[1].row.focus();
          var marked = entries.map(function (e) { return mark(e) ? 1 : 0; }).join('');
          check(badges(entries) === '1,2,3,4,5,6,7,8,9,-,-' && marked === '11111111100', 'marks clips ' + marked + ' with ' + badges(entries));
        });
      });
    }).then(function () {
      altDigit(f, 9);
      assert(entries[8].item.selected === 1, 'Alt+9 did not paste the ninth clip');
      script(set({ quickPaste: false })); return settle();
    }).then(function () {
      assert(badges(entries) === '-,-,-,-,-,-,-,-,-,-,-' && !entries.some(mark), 'quick-paste is off and the marks stayed');
      altDigit(f, 2);
      assert(entries[1].item.selected === 0, 'quick-paste is off and Alt+2 pasted a clip');
    });
  });

  contract('the Pinned button, the shortcut and the search box do what their settings say', function (f, set) {
    var entries = [f.add('p-a', 'Alpha pinned'), f.add('p-b', 'Beta', false), f.add('p-c', 'Alphabet', false), f.add('p-d', 'Gamma pinned')];
    var header = f.host.querySelector('.category-header-container');
    function button() { return header.querySelector('.winv-pinned-action .category-header-action-content'); }
    function shown() { return entries.map(function (e) { return getComputedStyle(e.row).display === 'none' ? 0 : 1; }).join(''); }
    script(set({ pinnedButton: false, maxItems: 9 }));
    return settle().then(function () {
      assert(!button() && header.textContent.indexOf('Pinned') < 0, 'the Pinned button is off and still shows');
      openPanel(true); return settle();
    }).then(function () {
      assert(shown() === '1001', 'the shortcut does not open the pinned clips without the button: ' + shown());
      assert(fitted(f, entries).count === 2 && lastHeight(f) > 0, 'the height does not follow the pinned clips');
      openPanel(false); return settle();
    }).then(function () {
      assert(shown() === '1111', 'Win+V does not open with every clip');
      assert(!searchInput(f), 'the search box is off and still shows');
      script(set({ clipboardSearch: true, maxItems: 9 })); return settle();
    }).then(function () {
      assert(button() && button().offsetWidth > 0, 'the Pinned button is on and does not show');
      button().click(); return settle();
    }).then(function () {
      assert(shown() === '1001', 'the Pinned button shows ' + shown());
      openPanel(false); return settle();
    }).then(function () {
      assert(shown() === '1111' && document.activeElement === searchInput(f), 'opening does not focus the search box');
      f.native.type('alpha'); return settle();
    }).then(function () {
      assert(shown() === '1010' && badges(entries) === '1,-,2,-', 'search shows ' + shown() + ' marked ' + badges(entries));
      assert(fitted(f, entries).count === 2, 'the height does not follow the search');
      f.native.press('Enter'); return settle();
    }).then(function () {
      assert(entries[0].item.selected === 1, 'Enter did not paste the first match');
      searchInput(f).focus(); return settle();
    }).then(function () { f.native.press('ArrowDown'); return settle(); }).then(function () {
      assert(document.activeElement === entries[0].row, 'Down did not focus the first result');
      f.native.press('Escape'); return settle();
    }).then(function () { assert(shown() === '1111' && searchInput(f).value === '', 'Escape did not clear the search'); });
  });

  contract('each hidden tab is hidden alone and the tab row only with all five', function (f, set) {
    f.add('tabs', 'Text');
    var nav = document.createElement('div'), tabs = {};
    nav.className = 'expanded-view-navigation';
    ALL_TABS.concat('clipboard').forEach(function (id) {
      var tab = nav.appendChild(document.createElement('div'));
      tab.id = 'navigation-menu-item-container-' + id; tab.textContent = 'tab'; tabs[id] = tab;
    });
    document.body.appendChild(nav);
    var cases = ALL_TABS.map(function (id) { return { hidden: [id] }; });
    cases.push({ hidden: [] }, { hidden: ALL_TABS });
    return eachCase(cases, function (one, check) {
      var all = one.hidden.length === 5;
      script(set({ hidden: one.hidden, hideTabRow: all }));
      if (all) { nav.setAttribute('data-winv-hidden-row', ''); nav.hidden = true; }
      return settle().then(function () {
        if (all) { check(getComputedStyle(nav).display === 'none', 'the tab row shows'); return; }
        Object.keys(tabs).forEach(function (id) {
          check((getComputedStyle(tabs[id]).display === 'none') === (one.hidden.indexOf(id) >= 0), 'the ' + id + ' tab is wrong');
        });
      });
    }).then(function () { document.body.removeChild(nav); }, function (error) { document.body.removeChild(nav); throw error; });
  });

  contract('settings changed while the panel is open give the same panel as a fresh start', function (f, set) {
    var entries = [1, 6, 2, 1, 3].map(function (n, i) { return f.add('live-' + i, manyLines(n), i === 1); });
    entries.push(f.add('live-image', 'Image', false, 'image'));
    var states = [{}, {maxItems:4}, {maxItems:1}, {minLines:1, maxLines:5, maxItems:3}, {minLines:4, maxLines:4, itemScale:150, minItems:8, maxItems:9},
      {itemScale:60, clipboardSearch:true}, {quickPaste:false, pinnedButton:false, minLines:2, maxLines:2}, {}].map(set);
    function snapshot() {
      return JSON.stringify({ rows: entries.map(function (e) { var r = e.row.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }),
        asked: lastHeight(f), marks: badges(entries), search: !!searchInput(f), pinned: !!f.host.querySelector('.winv-pinned-action') });
    }
    return eachCase(states, function (state, check) {
      var live;
      script(state);
      return settle().then(settle).then(function () {
        live = snapshot();
        script(scalingAssets.restore); script(state); return settle();
      }).then(settle).then(function () { check(snapshot() === live, 'gives ' + live + ' instead of ' + snapshot()); });
    });
  });

  contract('the label editor gets its room only while it is open in a panel of one clip', function (f, set) {
    var entries = [f.add('room-a', 'First'), f.add('room-b', 'Second', false), f.add('room-c', 'Third', false)];
    return withPage(f, function (page) {
      var asked, cases = [];
      [50, 100, 150, 200].forEach(function (size) { [false, true].forEach(function (search) { cases.push({ size: size, search: search }); }); });
      return eachCase(cases, function (one, check) {
        script(set({ maxItems: 1, itemScale: one.size, clipboardSearch: one.search }));
        return page.fit().then(function () {
          asked = lastHeight(f);
          check(fitted(f, entries).count === 1 && page.whole(entries) === 1, 'the panel shows ' + page.whole(entries) + ' whole clips');
          return openEditor(entries[0]);
        }).then(function (input) {
          var draft = input;
          return page.fit().then(function () {
            check(entries[0].row.querySelector('.winv-preview-editor input') === draft, 'the editor closed when the panel made room');
            var save = entries[0].row.querySelector('.winv-preview-save');
            if (!save) return;
            [draft, save].forEach(function (control) {
              try { reachable(control, page.scroller, control.className); }
              catch (error) { check(false, error.message + ' in a page of ' + window.innerHeight); }
            });
            entries[0].row.querySelector('.winv-preview-editor .winv-preview-save').focus();
            f.native.press('Escape');
            return page.fit();
          });
        }).then(function () {
          check(!entries[0].row.querySelector('.winv-preview-editor'), 'Escape did not close the editor');
          entries[0].item.hideSecondaryViewAsync();
          return page.fit();
        }).then(function () { check(lastHeight(f) === asked, 'the panel kept ' + lastHeight(f) + ' instead of going back to ' + asked); });
      });
    });
  });

  // Everything assistive technology can read of a row and its controls: names,
  // descriptions, titles, tooltips, and text that is shown.
  function readable(root) {
    var found = [], names = ['aria-label', 'aria-describedby', 'aria-labelledby', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'title', 'alt', 'data-tooltip'];
    [root].concat(Array.prototype.slice.call(root.querySelectorAll('*'))).forEach(function (node) {
      Array.prototype.forEach.call(node.attributes, function (a) { if (a.name !== 'data-bind') found.push(a.name + '=' + a.value); });
      names.forEach(function (name) {
        if (/by$/.test(name) && node.getAttribute(name)) node.getAttribute(name).split(' ').forEach(function (id) {
          var other = document.getElementById(id); if (other) found.push(name + '>' + other.textContent);
        });
      });
      if (node.offsetWidth) Array.prototype.forEach.call(node.childNodes, function (n) { if (n.nodeType === 3) found.push(n.nodeValue); });
    });
    return found.join('\n');
  }
  contract('a masked clip gives its text to no screen reader, tooltip or announcement', function (f, set) {
    var secret = 'PRIVATE-EXAMPLE', entry = f.add('name-a', secret), plain = f.add('name-b', 'Ordinary clip', false), other = f.add('name-c', secret + ' two');
    var prototype = Object.getPrototypeOf(entry.item), before = prototype.getAriaLabel, heard = [];
    windowsWrappers(f); addPinAction(entry);
    f.storage.setItem(storageKey('name-a'), 'Safe'); f.storage.setItem(storageKey('name-c'), 'Second');
    function name(e) { return e.row.getAttribute('aria-label'); }
    // Windows announces the name of what takes focus (its onFocusIn).
    function announce(e) { heard.push(e.target.getAttribute && e.target.getAttribute('aria-label')); }
    // What a screen reader is told of a row, change by change.
    var seen = new MutationObserver(function (records) { records.forEach(function (r) { heard.push(r.target.getAttribute('aria-label')); }); });
    function hidden(e, label, where) {
      assert(name(e) === label + ', Pinned', where + ': the name is "' + name(e) + '"');
      assert(readable(e.row).indexOf(secret) < 0, where + ': the row still gives ' + readable(e.row).split('\n').filter(function (t) { return t.indexOf(secret) >= 0; }).join(' | '));
      assert(!nativeTextShown(e), where + ': the text shows');
    }
    assert(name(entry) === secret + ', Pinned' && name(plain) === 'Ordinary clip', 'the fixture does not name rows as Windows does');
    script(set());
    return settle().then(function () {
      hidden(entry, 'Safe', 'after opening'); hidden(other, 'Second', 'after opening');
      assert(name(plain) === 'Ordinary clip' && entry.item.label() === secret, 'a clip without a label lost its name, or the clip was changed');
      document.addEventListener('focusin', announce, true);
      seen.observe(f.host, { attributes: true, attributeFilter: ['aria-label'], subtree: true });
      // Windows sets the row's attributes again: other clips came or went, or this one is being removed.
      entry.item.setSize(7);
      assert(name(entry) === 'Safe, Pinned', 'a refresh named the row "' + name(entry) + '"');
      return Promise.resolve();
    }).then(function () {
      // Before anything is painted or timed.
      hidden(entry, 'Safe', 'right after a refresh');
      entry.item.isItemBeingRemovedFromList(true);
      assert(name(entry).indexOf(secret) < 0, 'removing named the row "' + name(entry) + '"');
      entry.item.isItemBeingRemovedFromList(false);
      // Set by something else than Windows' own method.
      entry.row.setAttribute('aria-label', secret + ' again');
      return Promise.resolve();
    }).then(function () {
      assert(name(entry) === 'Safe, Pinned', 'a name set from outside stayed: ' + name(entry));
      heard = [];
      entry.row.focus(); entry.item.setSize(8);
      return openMenu(entry);
    }).then(function () {
      hidden(entry, 'Safe', 'with its menu open');
      revealCell(entry).click(); return settle();
    }).then(function () {
      assert(heard.length && heard.join().indexOf(secret + ', Pinned') >= 0, 'the original was not announced when it was asked for');
      assert(heard.slice(0, heard.indexOf(secret + ', Pinned')).join().indexOf(secret) < 0, 'announced while masked: ' + heard.join(' | '));
      assert(name(entry) === secret + ', Pinned' && nativeTextShown(entry), 'Show original left the name "' + name(entry) + '"');
      entry.item.setSize(9);
      assert(name(entry) === secret + ', Pinned', 'a refresh masked the shown original');
      return openMenu(entry);
    }).then(function () { revealCell(entry).click(); return settle(); }).then(function () {
      hidden(entry, 'Safe', 'after hiding the original again');
      return save(entry, 'Renamed');
    }).then(function () {
      hidden(entry, 'Renamed', 'after a new label');
      script(set({ maxLines: 5 })); return settle();
    }).then(function () {
      hidden(entry, 'Renamed', 'after a settings change');
      return openEditor(entry);
    }).then(function () {
      hidden(entry, 'Renamed', 'with its editor open');
      entry.row.querySelector('.winv-preview-clear').click(); return settle();
    }).then(function () {
      assert(name(entry) === secret + ', Pinned', 'removing the label left the name "' + name(entry) + '"');
      hidden(other, 'Second', 'beside a clip without a label');
      other.item.isPinned(false); return settle();
    }).then(function () {
      assert(name(other) === secret + ' two', 'unpinning left the name "' + name(other) + '"');
      return save(entry, 'Safe');
    }).then(function () {
      hidden(entry, 'Safe', 'before unloading');
      script(scalingAssets.restore);
      assert(name(entry) === secret + ', Pinned' && !entry.row.__winvRowName, 'unloading left the name "' + name(entry) + '"');
      assert(prototype.getAriaLabel === before, 'unloading left Windows\' method wrapped');
      entry.item.setSize(10);
      assert(name(entry) === secret + ', Pinned', 'Windows no longer names the row');
    }).then(done, function (error) { done(); throw error; });
    function done() { seen.disconnect(); document.removeEventListener('focusin', announce, true); }
  });
  contract('a history Windows draws again names a masked clip by its label at once', function (f, set) {
    var secret = 'PRIVATE-EXAMPLE', entry = f.add('again-a', secret), heard = [];
    f.enableNativeTemplate(entry);
    // Labels may look like a format string, a tag or a part of the text.
    var labels = ['Safe', 'PRIVATE', '{0} $1 <b>', 'Pinned'];
    f.storage.setItem(storageKey('again-a'), labels[0]);
    script(set());
    return settle().then(function () {
      return eachCase(labels, function (text, check) {
        f.storage.setItem(storageKey('again-a'), text); script(set());
        return settle().then(function () {
          f.list.items([refreshedItem(entry, true)]);
          return Promise.resolve();
        }).then(function () {
          heard.push(entry.row.getAttribute('aria-label'));
          check(entry.row.getAttribute('aria-label') === text + ', Pinned', 'the new row is named "' + entry.row.getAttribute('aria-label') + '"');
          check(!nativeTextShown(entry), 'the new row shows the text');
          return settle();
        }).then(function () { check(entry.row.getAttribute('aria-label') === text + ', Pinned', 'later the row is named "' + entry.row.getAttribute('aria-label') + '"'); });
      });
    }).then(function () { assert(heard.length === labels.length, 'cases were skipped'); });
  });
  // Every aria-label as it is written, before any observer or timer runs, and
  // the text every frame shows. Nothing may hold the text while it is on.
  function recordNames(f, secret) {
    var set = Element.prototype.setAttribute, remove = Element.prototype.removeAttribute, frame = 0, log = { on: true, writes: 0, frames: 0, bad: [] };
    Element.prototype.setAttribute = function (name, value) {
      if (String(name).toLowerCase() === 'aria-label') {
        log.writes++;
        if (log.on && String(value).indexOf(secret) >= 0) log.bad.push((log.step || '') + ': named "' + value + '"');
      }
      return set.apply(this, arguments);
    };
    // This attribute is what hides a labeled clip's text.
    Element.prototype.removeAttribute = function (name) {
      if (log.on && name === 'data-winv-labeled' && this.hasAttribute(name)) log.bad.push((log.step || '') + ': the text is no longer hidden');
      return remove.apply(this, arguments);
    };
    function look() {
      frame = requestAnimationFrame(look); log.frames++;
      if (log.on) each(f.host.querySelectorAll('.clipboard-history-items-list-item-text'), function (text) {
        if (text.textContent.indexOf(secret) >= 0 && text.offsetWidth) log.bad.push((log.step || '') + ': a frame shows the text');
      });
    }
    frame = requestAnimationFrame(look);
    log.stop = function () { Element.prototype.setAttribute = set; Element.prototype.removeAttribute = remove; cancelAnimationFrame(frame); };
    log.check = function () { assert(!log.bad.length, log.bad.length + ' leaks: ' + log.bad.slice(0, 6).join(' | ')); };
    return log;
  }
  function recorded(f, secret, callback) {
    var log = recordNames(f, secret);
    return Promise.resolve().then(function () { return callback(log); }).then(log.stop, function (error) { log.stop(); throw error; });
  }
  // Three clips, two of them labeled, in Windows' own list template.
  function maskedHistory(f, secret) {
    var entries = [f.add('gap-a', secret), f.add('gap-b', secret + ' two'), f.add('gap-c', 'Ordinary', false)];
    f.storage.setItem(storageKey('gap-a'), 'Safe'); f.storage.setItem(storageKey('gap-b'), 'Second');
    f.enableNativeTemplate(entries[0]);
    return entries;
  }
  function freshItems(entries) { return entries.map(function (e, i) { return refreshedItem(e, i < 2); }); }
  function names(f) { return Array.prototype.map.call(f.host.querySelectorAll('li[ux-test-class]'), function (li) { return li.getAttribute('aria-label'); }).join('; '); }
  var MASKED = 'Safe, Pinned; Second, Pinned; Ordinary', NEXT_THEMES = ['command', '', 'compact', 'terminal'];
  contract('no name with the text of a labeled clip is ever written while settings, theme and list change', function (f, set, theme) {
    var secret = 'PRIVATE-EXAMPLE', entries = maskedHistory(f, secret), prototype = Object.getPrototypeOf(entries[0].item), before = prototype.getAriaLabel;
    // The panel is loaded before Windows has a history to show.
    var first = f.list; f.replace(null);
    function refresh() { f.owner.viewLists().forEach(function (view) { view.items().forEach(function (item) { item.setSize(item.setSize() + 1); }); }); }
    function rebuild() { f.list.items([]); f.list.items(freshItems(entries)); }
    // Items of another class, as after a change in Windows' code.
    var other = { getAriaLabel: function () { return ko.unwrap(this.label) + (this.isPinned() ? ', Pinned' : ''); } };
    function foreign() {
      f.list.items(freshItems(entries).map(function (item) { return Object.assign(Object.create(other), item); }));
    }
    function renew() { var list = makeList(freshItems(entries)); list.itemsToBind = list.items().slice(); f.replace(list); f.list = list; }
    // Windows draws a refreshed clip before it knows what kind of clip it is.
    function partial() {
      var items = entries.map(function (e, i) { return refreshedItem(e, i < 2, 0); });
      f.list.items(items); refresh();
      setTimeout(function () { items.forEach(function (item) { item.previewType(2); }); }, 10);
    }
    var actions = { refresh: refresh, rebuild: rebuild, renew: renew, foreign: foreign, partial: partial };
    return recorded(f, secret, function (log) {
      log.step = 'first list';
      script(set());
      return settle().then(function () { f.replace(first); refresh(); return settle(); }).then(function () {
        assert(names(f) === MASKED, 'the first list is named ' + names(f));
        var steps = [];
        Object.keys(actions).forEach(function (name) {
          [[{ itemScale: 90 }], [{ theme: NEXT_THEMES[1] }, { theme: 'compact' }], [{}, { itemScale: 80 }, { theme: 'terminal' }, { maxLines: 6 }, {}]].forEach(function (runs) {
            steps.push({ name: name, runs: runs });
          });
        });
        return steps.reduce(function (chain, step) {
          return chain.then(function () {
            log.step = step.name + ' ' + JSON.stringify(step.runs);
            // In the same turn before, between and after the runs, then a turn later.
            actions[step.name]();
            step.runs.forEach(function (settings) { script(set(settings)); actions[step.name](); refresh(); });
            return Promise.resolve();
          }).then(function () {
            assert(names(f) === MASKED, log.step + ': named ' + names(f));
            actions[step.name](); script(set()); return turn();
          }).then(function () { actions[step.name](); return settle(); }).then(function () {
            assert(names(f) === MASKED, log.step + ': later named ' + names(f));
          });
        }, Promise.resolve());
      }).then(function () {
        log.step = 'many runs';
        for (var i = 0; i < 40; i++) { script(set({ itemScale: 80 + i, theme: NEXT_THEMES[i % 4] })); refresh(); }
        log.check();
        assert(prototype.getAriaLabel.winvNative === before, 'wrappers nest');
        assert(window.__winvPanelTweaks.nameHooks.length === 2, window.__winvPanelTweaks.nameHooks.length + ' wrappers after many runs');
        return settle();
      }).then(function () {
        assert(names(f) === MASKED, 'many runs: ' + names(f));
        assert(log.writes > 100 && log.frames > 20, 'recorded only ' + log.writes + ' names and ' + log.frames + ' frames');
        log.check();
        // Unloading while Windows refreshes the list gives everything back.
        log.on = false;
        f.list.items([]); script(scalingAssets.restore); f.list.items(freshItems(entries));
        assert(names(f) === secret + ', Pinned; ' + secret + ' two, Pinned; Ordinary' && prototype.getAriaLabel === before, 'unloading during a refresh left ' + names(f));
        script(set()); rebuild(); script(scalingAssets.restore);
        return settle();
      }).then(function () {
        assert(names(f) === secret + ', Pinned; ' + secret + ' two, Pinned; Ordinary' && prototype.getAriaLabel === before, 'a quick reload left ' + names(f));
        assert(!f.host.querySelector('[data-winv-labeled],.winv-preview-label'), 'a mask is left behind');
      });
    });
  });
  contract('a label set or removed while settings are applied masks without a gap and leaves without a trace', function (f, set) {
    var secret = 'PRIVATE-EXAMPLE', entry = f.add('mid-a', secret), other = f.add('mid-b', 'Ordinary', false);
    windowsWrappers(f);
    function name() { return entry.row.getAttribute('aria-label'); }
    function apply(settings) { script(set(settings)); entry.item.setSize(entry.item.setSize() + 1); }
    script(set());
    return settle().then(function () { return openEditor(entry); }).then(function (input) { return type(input, 'Safe'); }).then(function () {
      return recorded(f, secret, function (log) {
        log.on = false; log.step = 'set';
        f.holdStoreOp = 'set';
        entry.row.querySelector('.winv-preview-save').click();
        return settle().then(function () {
          assert(f.heldStore.length === 1, 'the save was not under way');
          entry.item.setSize(20);
          log.on = true;
          // The stored labels do not have it yet, and the store answers late.
          f.holdStoreOp = 'hello'; apply({ itemScale: 90 }); apply({ itemScale: 95, theme: 'compact' });
          assert(name() === 'Safe, Pinned', 'named "' + name() + '" while saving');
          return settle();
        }).then(function () {
          assert(name() === 'Safe, Pinned' && !nativeTextShown(entry), 'later named "' + name() + '" while saving');
          f.holdStoreOp = null; f.storage.setItem(storageKey('mid-a'), 'Safe');
          f.heldStore.slice(1).forEach(function (payload) { window.__winvTestPreviewStoreMessage(payload); });
          return settle();
        }).then(function () { apply({}); return settle(); }).then(function () {
          assert(name() === 'Safe, Pinned' && label(entry) === 'Safe', 'named "' + name() + '" once stored');
          log.check();
          // Removing: nothing of the mask may stay, whatever the order.
          log.on = false;
          return openEditor(entry);
        }).then(function () {
          entry.row.querySelector('.winv-preview-clear').click(); return settle();
        }).then(function () { apply({}); apply({ itemScale: 85 }); return settle(); }).then(function () {
          assert(name() === secret + ', Pinned' && nativeTextShown(entry) && !label(entry), 'removing left "' + name() + '"');
          assert(!entry.row.hasAttribute('data-winv-labeled') && other.row.getAttribute('aria-label') === 'Ordinary', 'a mask is left behind');
        });
      });
    }).then(function () {
      // A label that never reaches the store does not mask for good.
      return openEditor(entry);
    }).then(function (input) { return type(input, 'Lost'); }).then(function () {
      f.holdStoreOp = 'set'; entry.row.querySelector('.winv-preview-save').click(); return settle();
    }).then(function () { f.holdStoreOp = null; apply({}); return settle(); }).then(function () {
      assert(name() === secret + ', Pinned' && !label(entry), 'a label that was not stored left "' + name() + '"');
      return openEditor(entry);
    }).then(function (input) { assert(input.value === 'Lost', 'what was typed is gone: "' + input.value + '"'); });
  });
  // Every request, in every order, against every way the store can answer.
  ['', 're-apply', 're-apply, held hello'].forEach(function (run) { contract('the mask of a clip comes off only once the store has confirmed that its label is gone' + (run ? ', with ' + run : ''), function (f, set) {
    var secret = 'PRIVATE-EXAMPLE', entry = f.add('rule-a', secret), key = storageKey('rule-a'), cases = [], later = window.setTimeout;
    var requests = { save: ['Safe', 'save'], clear: ['Safe', 'clear'], 'clear all': ['Safe', 'clear all'],
      'save, clear': [null, 'save', 'clear'], 'clear, save': ['Safe', 'clear', 'save'] };
    windowsWrappers(f);
    Object.keys(requests).forEach(function (name) {
      ['', 'fail', 'drop', 'silent'].forEach(function (answer) {
        cases.push({ name: name, answer: answer, run: run });
      });
    });
    function store(label) { if (label) f.storage.setItem(key, label); else f.storage.removeItem(key); }
    return recorded(f, secret, function (log) {
      var session = null, holding = false, holdHello = false, last = '', saving = false, one = {}, giveUp = null;
      function shown() { f.replace(f.list); }
      function refresh() {
        entry.item.setSize(entry.item.setSize() + 1);
        if (log.on && nativeTextShown(entry)) log.bad.push(log.step + ': the text is shown');
      }
      function run(settings) { session = null; script(set(settings)); refresh(); }
      function release() { var held = f.heldStore || []; f.heldStore = []; held.forEach(window.__winvTestPreviewStoreMessage); }
      function rule(request) {
        if (request.op === 'hello') {
          session = request.session;
          return holdHello ? 'hold' : one.answer === 'fail' && !one.run ? 'fail' : '';
        }
        if (request.op !== 'set' && request.op !== 'clear') return '';
        if (holding) return 'hold';
        if (request.label) saving = false;
        if (/drop|silent/.test(one.answer)) later.call(window, giveUp, 30);
        return one.answer;
      }
      // Only an answer to the running script that has no label for the clip, with
      // no save on its way, lets the text show again.
      f.onStoreReply = function (request, ok) {
        if (ok && /^(hello|set|clear)$/.test(request.op) && request.session === session && f.storage.getItem(key) === null && !saving) log.on = false;
      };
      function request(kind) {
        var open = Promise.resolve();
        if (kind !== 'clear all') {
          var cancel = entry.row.querySelector('.winv-preview-cancel');
          if (cancel) cancel.click();
          open = openEditor(entry).then(function (input) { return kind === 'save' ? type(input, 'New') : null; });
        }
        return open.then(function () {
          var button = entry.row.querySelector('.winv-preview-' + kind);
          if (kind === 'clear' && !button) {
            // The save before it never arrived, so there is no label to clear.
            if (!/fail|drop/.test(one.answer) || last !== 'save') log.bad.push(log.step + ': no Clear');
            return;
          }
          // A clip without a label shows its text until the save is under way.
          log.on = !!label(entry); last = kind; saving = kind === 'save';
          if (kind === 'clear all') f.owner.updateViewListBinding(7, {}, [{ items: [], status: 2 }], [], {});
          else button.click();
          refresh();
          return settle().then(function () { if (one.name) log.on = log.on || saving; });
        }).then(refresh);
      }
      // The page gives up on an answer after two seconds; here it is sooner.
      window.setTimeout = function (callback, delay) {
        if (delay === 2000) giveUp = callback;
        return later.call(window, callback, delay);
      };
      return eachCase(cases, function (c, check) {
        var plan = requests[c.name], start = plan[0], bad = log.bad.length;
        log.on = false; log.step = JSON.stringify(c); one = {}; f.storeRule = null; f.heldStore = [];
        shown(); store(start); script(set());
        return settle().then(function () {
          check(label(entry) === start, 'starts with "' + label(entry) + '"');
          one = c; f.storeRule = rule; session = f.storeMessages[f.storeMessages.length - 1].session;
          holding = !!c.run || plan.length > 2;
          return request(plan[1]);
        }).then(function () {
          if (c.run) {
            check(f.heldStore.length > 0, 'no write was waiting');
            shown(); holding = false; holdHello = c.run.indexOf('held') > 0;
            run({ itemScale: 90 }); release();
          }
          return plan[2] ? request(plan[2]) : settle();
        }).then(function () {
          holding = false; refresh();
          if (holdHello) check(log.on, 'the script believed a store that had not answered');
          holdHello = false; release(); refresh();
          return settle();
        }).then(function () { return /drop|silent/.test(c.answer) ? wait(150) : settle(); }).then(function () {
          refresh();
          var stored = c.answer === '' || c.answer === 'silent', want = !stored ? start : last === 'save' ? 'New' : null;
          check(f.storage.getItem(key) === want, 'stored "' + f.storage.getItem(key) + '"');
          // A store that never answers cannot confirm anything: the mask stays.
          if (want || c.answer !== 'fail' || c.run) check(label(entry) === want, 'shows "' + label(entry) + '" instead of "' + want + '"');
          // The next run with a store that answers shows what is stored.
          one = {}; shown(); run({}); return settle();
        }).then(function () {
          refresh();
          var want = f.storage.getItem(key);
          check(label(entry) === want && entry.row.getAttribute('aria-label') === (want || secret) + ', Pinned' && nativeTextShown(entry) === !want,
            'ends as "' + entry.row.getAttribute('aria-label') + '" with "' + want + '" stored');
          check(log.bad.length === bad, 'leaks: ' + log.bad.slice(bad, bad + 2).join(' | '));
        });
      });
    }).then(function () { window.setTimeout = later; f.storeRule = f.onStoreReply = null; }, function (error) { window.setTimeout = later; throw error; });
  }); });
  contract('switching Show original off hides the text before the next line of the script', function (f, set) {
    var entries = [f.add('again-long', 'secret original token with words for more than one line of a card, whatever its width'), f.add('again-short', 'secret note here')];
    entries.forEach(function (e) { f.storage.setItem(storageKey(e.item.id), 'Safe'); });
    script(set({ clipboardSearch: false }));
    return entries.reduce(function (chain, e) {
      return chain.then(function () { return openMenu(e); }).then(function () { revealCell(e).click(); return settle(); }).then(function () {
        assert(nativeTextShown(e), 'Show original shows nothing for ' + e.item.id);
        return openMenu(e);
      }).then(function () {
        revealCell(e).click();
        assert(!nativeTextShown(e), 'the text of ' + e.item.id + ' still shows when its label is back on');
        return settle();
      });
    }, settle());
  });

  contract('one clip whose name fails does not stop the others from being given back', function (f, set) {
    var secret = 'PRIVATE-EXAMPLE', entries = [0, 1, 2, 3].map(function (n) { return f.add('fail-' + n, secret + n); });
    f.enableNativeTemplate(entries[0]);
    entries.forEach(function (e, i) { f.storage.setItem(storageKey('fail-' + i), 'Safe' + i); });
    function fails() { throw new Error('changed'); }
    script(set());
    return settle().then(function () {
      assert(names(f) === [0, 1, 2, 3].map(function (n) { return 'Safe' + n + ', Pinned'; }).join('; '), 'named ' + names(f));
      // The first name was never seen: Windows drew the row with the mask in place.
      f.list.items.splice(0, 1, refreshedItem(entries[0], true));
      return settle();
    }).then(function () {
      f.list.items()[0].getAriaLabel = fails; f.list.items()[2].getAriaLabel = fails;
      script(set({ itemScale: 90 })); return settle();
    }).then(function () {
      assert(names(f).indexOf(secret) < 0, 'failing names gave the text: ' + names(f));
      var result = script(scalingAssets.restore);
      assert(result === 'removed' && !window.__winvPanelTweaks, 'unloading stopped half way: ' + result);
      assert(names(f) === ['Clipboard item', secret + '1, Pinned', secret + '2, Pinned', secret + '3, Pinned'].join('; '), 'unloading left ' + names(f));
      assert(!f.host.querySelector('[data-winv-labeled],.winv-preview-label,.winv-preview-menu-actions') && !document.getElementById('winv-panel-tweaks-pinned-style'), 'a mask is left behind');
    });
  });
  contract('a clip Windows names in a way the mod does not know is named by the label alone', function (f, set) {
    var secret = 'PRIVATE-EXAMPLE', entry = f.add('odd-a', secret);
    var own = [function () { return 'Clip: ' + secret; }, function () { throw new Error('changed'); }, undefined];
    f.storage.setItem(storageKey('odd-a'), 'Safe');
    return eachCase([0, 1, 2], function (n, check) {
      entry.item.getAriaLabel = own[n]; entry.row.setAttribute('aria-label', secret + n);
      script(set());
      return settle().then(function () {
        check(entry.row.getAttribute('aria-label') === 'Safe', 'is "' + entry.row.getAttribute('aria-label') + '"');
        check(script(scalingAssets.restore) === 'removed', 'stops the unloading');
        check(!entry.row.querySelector('.winv-preview-label'), 'keeps its label');
        if (n === 1) check(entry.row.getAttribute('aria-label') === secret + n && entry.item.getAriaLabel === own[1], 'does not get back the name it had');
        if (n === 0) check(entry.row.getAttribute('aria-label') === 'Clip: ' + secret && entry.item.getAriaLabel === own[0], 'does not come back');
        if (n === 2) check(entry.row.getAttribute('aria-label') === secret + n, 'does not come back');
      });
    });
  });

  // A label being typed survives a change of settings or theme, for its clip.
  contract('a label being typed survives a settings or theme change and belongs to its clip only', function (f, set, theme) {
    var a = f.add('draft-a', 'First'), b = f.add('draft-b', 'Second'), next = theme === 'Command' ? 'Compact' : 'Command';
    windowsWrappers(f);
    f.storage.setItem(storageKey('draft-a'), 'Prior');
    function change(settings) { script(set(settings)); return settle(); }
    function opened(entry, text, where) {
      return openEditor(entry).then(function (input) {
        assert(input.value === text, where + ': the editor opened with "' + input.value + '" instead of "' + text + '"');
        return input;
      });
    }
    function leave(entry, how) { entry.row.querySelector('.winv-preview-' + how).click(); return settle(); }
    return change({ itemScale: 85 }).then(function () { return opened(a, 'Prior', 'at first'); }).then(function (input) {
      return type(input, 'New draft');
    }).then(function () { return change({ itemScale: 90 }); }).then(function () {
      assert(label(a) === 'Prior' && f.storage.getItem(storageKey('draft-a')) === 'Prior', 'the draft became the label');
      return opened(b, '', 'another clip');
    }).then(function (input) { return type(input, 'For b'); }).then(function () { return change({ theme: next }); }).then(function () {
      return opened(a, 'New draft', 'after a theme change');
    }).then(function () { return change({ theme: next, itemScale: 110 }); }).then(function () {
      return opened(a, 'New draft', 'after a second change without typing');
    }).then(function () { return leave(a, 'cancel'); }).then(function () { return opened(a, 'Prior', 'after Cancel'); }).then(function () {
      f.native.press('Escape'); return settle();
    }).then(function () { return opened(b, 'For b', 'the other clip'); }).then(function () { return leave(b, 'save'); }).then(function () {
      assert(label(b) === 'For b', 'the kept draft was not saved');
      return opened(b, 'For b', 'after Save');
    }).then(function (input) { return type(input, 'Escaped'); }).then(function () { return change({}); }).then(function () {
      return opened(b, 'Escaped', 'before Escape');
    }).then(function () { f.native.press('Escape'); return settle(); }).then(function () { return opened(b, 'For b', 'after Escape'); }).then(function (input) {
      return type(input, 'Clicked away');
    }).then(function () { return change({}); }).then(function () { return opened(b, 'Clicked away', 'before a click elsewhere'); }).then(function () {
      f.host.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); return settle();
    }).then(function () { return opened(b, 'For b', 'after a click elsewhere'); }).then(function () {
      // Untouched text is no draft: the label may change before the next time.
      return change({ itemScale: 120 });
    }).then(function () { f.storage.setItem(storageKey('draft-b'), 'Changed'); return change({}); }).then(function () { return opened(b, 'Changed', 'an untouched editor'); })
      .then(function () { return leave(b, 'cancel'); });
  });
  contract('a settings change while a label is being saved keeps what was typed unless it was stored', function (f, set) {
    var entry = f.add('saving-a', 'First');
    windowsWrappers(f);
    function change(settings) { script(set(settings)); return settle(); }
    return eachCase(['lost', 'stored', 'stored late', 'clear lost', 'clear stored'], function (how, check) {
      var clear = how.indexOf('clear') === 0;
      f.dropStore = false; f.holdStoreOp = null; f.heldStore = [];
      f.storage.setItem(storageKey('saving-a'), 'Prior');
      return change({ itemScale: 85 }).then(function () { return openEditor(entry); }).then(function (input) { return type(input, 'Typed ' + how); }).then(function () {
        f.holdStoreOp = 'set';
        entry.row.querySelector(clear ? '.winv-preview-clear' : '.winv-preview-save').click();
        return settle();
      }).then(function () {
        check(f.heldStore.length === 1, 'the save was not under way');
        function store() { if (clear) f.storage.removeItem(storageKey('saving-a')); else f.storage.setItem(storageKey('saving-a'), 'Typed ' + how); }
        f.holdStoreOp = null;
        if (/stored$/.test(how)) store();
        script(set({ itemScale: 90 }));
        // The write reaches the store after the script was built, before it asks.
        if (how === 'stored late') store();
        return settle();
      }).then(settle).then(function () { return openEditor(entry); }).then(function (input) {
        var want = clear && how === 'clear stored' ? '' : 'Typed ' + how, now = how.indexOf('stored') < 0 ? 'Prior' : clear ? null : want;
        check(input.value === want, 'opened with "' + input.value + '"');
        check(label(entry) === now, 'the label is "' + label(entry) + '"');
        check(!Object.keys(window.__winvPanelTweaks.previewDrafts || {}).length === (how.indexOf('stored') >= 0), 'the draft is ' + JSON.stringify(window.__winvPanelTweaks.previewDrafts));
        entry.row.querySelector('.winv-preview-cancel').click(); return settle();
      });
    });
  });
  contract('Windows refreshing a row leaves its open label editor alone', function (f, set) {
    var entry = f.add('fresh-a', 'First'), input, place;
    windowsWrappers(f); addPinAction(entry);
    f.storage.setItem(storageKey('fresh-a'), 'Saved');
    script(set());
    return settle().then(function () { return openEditor(entry); }).then(function (opened) { input = opened; return type(input, 'Typing'); }).then(function () {
      place = JSON.stringify(input.getBoundingClientRect());
      entry.item.setSize(5); return afterFrames();
    }).then(function () { entry.item.setSize(6); return settle(); }).then(function () {
      assert(entry.row.querySelector('.winv-preview-editor input') === input && input.value === 'Typing', 'the editor closed');
      assert(document.activeElement === input && JSON.stringify(input.getBoundingClientRect()) === place, 'the field lost focus or moved');
    });
  });
  contract('a kept draft goes with its clip', function (f, set) {
    var entry = f.add('gone-a', 'First'), other = f.add('gone-b', 'Second');
    windowsWrappers(f);
    function drafts() { return Object.keys(window.__winvPanelTweaks.previewDrafts || {}).join(); }
    function draft() {
      script(set({ itemScale: 85 }));
      return settle().then(function () { return openEditor(entry); }).then(function (input) { return type(input, 'Going'); }).then(function () {
        script(set({ itemScale: 90 })); return settle();
      }).then(function () { assert(drafts() === 'id:gone-a', 'no draft was kept: ' + drafts()); });
    }
    return draft().then(function () { entry.item.isPinned(false); return settle(); }).then(function () {
      assert(!drafts(), 'unpinning kept ' + drafts());
      entry.item.isPinned(true); return settle();
    }).then(draft).then(function () { script(scalingAssets.restore); script(set()); return settle(); }).then(function () {
      assert(!drafts(), 'unloading kept ' + drafts());
    }).then(draft).then(function () { f.list.items.remove(entry.item); return settle(); }).then(function () {
      assert(!drafts(), 'deleting the clip kept ' + drafts());
      return openEditor(other);
    }).then(function (input) { assert(!input.value, 'another clip got the draft'); });
  });

  // A focused row taller than the list shows its top right under the header.
  // Themes that show the clips as cards in a grid.
  var GRIDS = (function () {
    var source = scalingAssets.script, start = source.indexOf('var presets = {');
    return CONTRACT_LOOKS.filter(function (name) {
      var at = source.indexOf('\n        ' + name + ': {', start), end = source.indexOf('\n        }', at);
      return name && source.substring(at, end).indexOf(' grid: {') >= 0;
    });
  })();
  function eachGrid(name, callback) {
    GRIDS.forEach(function (theme) {
      test('Grid, ' + theme + ': ' + name, function (f) {
        return callback(f, function (settings) { return Object.assign({}, themed(settings), {theme:theme}); }, theme);
      });
    });
  }
  // Windows' own keyboard and scroll handlers, whole, over the test's rows.
  function windowsKeys(f, scroller) {
    var refuse = function (error) { throw error; }, Fault = function (what, why) { return new Error(what + ': ' + why); };
    var layout = new Function('n', 'o', scalingAssets.nativeDom + ';return r;')({ YT: { getDomNodeDescription: function (n) { return n && (n.id || n.className); }, logCaughtError: refuse }, iK: Fault }, ['ltr', 'rtl', 'auto']);
    var scope = { Dom: { J: layout }, Telemetry: { iK: Fault }, SuggestionUi: { WE: [], pI: { EscapeKey: 0 }, Kj: { CustomClickableAttribute: scalingAssets.nativeClickableAttribute } },
      ScrollConstants: { lineScrollDeltaPx: 32 }, MathHelper: { clamp: function (v, range) { return Math.min(Math.max(range.min, v), range.max); } },
      Velocity: { u: { instance: { isEnabled: function () { return false; } } } }, FeatureGroup: { m: {} }, FlyoutFocusBound: { instance: { onEscapeKeyUp: function () { return false; } } },
      KeyboardFocusInEvent: function () { return new Event('keyboardfocusin'); } };
    var names = Object.keys(scope), values = names.map(function (n) { return scope[n]; });
    var Scroll = Function.apply(null, names.concat(scalingAssets.nativeScrollHandler + ';return ScrollHandler;')).apply(null, values);
    var Keys = Function.apply(null, names.concat(scalingAssets.nativeKeyboardHandler + ';return KeyboardEventHandler;')).apply(null, values);
    var scroll = new Scroll(), working = false;
    scroller.classList.add('js-scroll-root'); scroller.classList.add('paging-vertical');
    f.host.classList.add('js-category-container'); f.host.classList.add('js-tabstop-container');
    f.native.model.keyboardEventHandler = new Keys(function () { return true; }, {}, scroll, function () { return false; }, function () { return false; },
      function (on) { if (on !== undefined) working = on; return working; });
    return { scroll: scroll, press: function (key) {
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: key, bubbles: true, cancelable: true }));
      return turn();
    } };
  }

  eachGrid('every navigation key goes to the clip that stands there and keeps it in view', function (f, set) {
    var entries = [], keys;
    for (var i = 0; i < 13; i++) {
      entries.push(f.add('grid-' + i, i === 5 ? 'Image' : (i % 3 ? 'Odd clip ' : 'Kept clip ') + i, i % 2 === 0, i === 5 ? 'image' : 'text'));
      entries[i].row.setAttribute(scalingAssets.nativeClickableAttribute, 'true');
      entries[i].row.setAttribute('aria-posinset', i + 1);
    }
    // The lines of the clips shown, by where they stand.
    function lines() {
      var all = [];
      visibleRows(entries).forEach(function (e) {
        var top = Math.round(e.row.getBoundingClientRect().top), line = all[all.length - 1];
        if (!line || line.top !== top) all.push(line = { top: top, rows: [] });
        line.rows.push(e.row);
      });
      return all.map(function (l) { return l.rows; });
    }
    function name(row) { var i = entries.map(function (e) { return e.row; }).indexOf(row); return i < 0 ? 'nothing' : 'clip ' + i; }
    return withPage(f, function (page) {
      keys = windowsKeys(f, page.scroller);
      var cases = [];
      [{}, {pinned:true}, {query:'kept'}].forEach(function (view) { [[0,100],[5,100],[4,100],[5,150],[1,100]].forEach(function (c) {
        cases.push(Object.assign({ items: c[0], size: c[1], width: 360 }, view));
      }); });
      cases.push({ items: 5, size: 100, width: 180 }, { items: 0, size: 200, width: 180, query: 'kept' }, { items: 5, size: 100, width: 360, rtl: true });
      return eachCase(cases, function (one, check) {
        page.scroller.style.width = f.host.style.width = one.width + 'px';
        document.body.dir = one.rtl ? 'rtl' : 'ltr';
        script(set({ maxItems: one.items, itemScale: one.size }));
        openPanel(!!one.pinned);
        // The keys start in the list, not in the search box an open panel focuses.
        window.__winvPanelTweaks.focusSearch = false;
        window.__winvPanelTweaks.query = one.query || '';
        window.__winvPanelTweaks.runPassSync();
        page.scroller.scrollTop = 0;
        return (one.items ? page.fit() : page.size(368)).then(function () {
          var grid = lines(), flat = [].concat.apply([], grid);
          check(flat.length === (one.pinned ? 7 : one.query ? 5 : 13), 'shows ' + flat.length + ' clips');
          check(grid[0].length === (one.width === 180 || one.items === 1 ? 1 : 2), 'the first line holds ' + grid[0].length);
          function at(row) { for (var l = 0; l < grid.length; l++) if (grid[l].indexOf(row) >= 0) return { line: l, column: grid[l].indexOf(row) }; }
          function press(key, wanted) {
            var from = document.activeElement;
            return keys.press(key).then(function () {
              var now = document.activeElement, r = now.getBoundingClientRect(), footer = document.querySelector('.winv-theme-footer').getBoundingClientRect();
              var top = document.querySelector('.winv-theme-header-host').getBoundingClientRect().bottom, bottom = Math.min(footer.top, page.real);
              check(wanted ? wanted.indexOf(now) >= 0 : flat.indexOf(now) >= 0, key + ' from ' + name(from) + ' went to ' + name(now) + ' instead of ' + (wanted || []).map(name));
              check(r.height > bottom - top ? r.top >= top - 1 && r.top <= top + 1.5 : r.top >= top - 1 && r.bottom <= bottom + 1, key + ' left ' + name(now) + ' at ' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' in ' + Math.round(top) + '-' + Math.round(bottom));
            });
          }
          function run(steps) { return steps.reduce(function (chain, step) { return chain.then(step); }, Promise.resolve()); }
          function vertical(key) { return function () {
            var p = at(document.activeElement);
            if (!p) { check(false, key + ' starts at ' + name(document.activeElement)); return; }
            var next = grid[p.line + (key === 'ArrowDown' ? 1 : -1)];
            // Below or above; a clip across both columns has two above it.
            return press(key, next ? grid[p.line].length === 1 || next.length === 1 ? next : [next[p.column]] : [document.activeElement]);
          }; }
          var there = [], back = [], order = [], reverse = [];
          flat.forEach(function (row, i) {
            order.push(function () { return press(one.rtl ? 'ArrowLeft' : 'ArrowRight', [flat[(i + 1) % flat.length]]); });
            reverse.push(function () { return press(one.rtl ? 'ArrowRight' : 'ArrowLeft', [flat[(flat.length * 2 - i - 1) % flat.length]]); });
          });
          for (var l = 1; l < grid.length; l++) { there.push(vertical('ArrowDown')); back.push(vertical('ArrowUp')); }
          flat[0].focus();
          return run(order).then(function () { return run(reverse); }).then(function () { return run(there); }).then(function () {
            check(grid[grid.length - 1].indexOf(document.activeElement) >= 0, 'Down did not reach the last line');
            return run(back);
          }).then(function () { return press('End', [flat[flat.length - 1]]); }).then(function () { return press('Home', [flat[0]]); }).then(function () {
            // Down and up the second column too.
            if (grid[0].length < 2) return;
            grid[0][1].focus();
            return run(there).then(function () { return run(back); });
          }).then(function () {
            flat[0].focus();
            var pages = [];
            for (var n = 0; n < flat.length; n++) pages.push(function () { return press('PageDown'); });
            return run(pages);
          }).then(function () {
            check(grid[grid.length - 1].indexOf(document.activeElement) >= 0, 'Page Down ends at ' + name(document.activeElement));
            var pages = [];
            for (var n = 0; n < flat.length; n++) pages.push(function () { return press('PageUp'); });
            return run(pages);
          }).then(function () {
            check(grid[0].indexOf(document.activeElement) >= 0, 'Page Up ends at ' + name(document.activeElement));
            var entry = entries[entries.map(function (e) { return e.row; }).indexOf(flat[2] || flat[0])], before = entry.item.selected;
            entry.row.focus();
            return keys.press('Enter').then(function () { check(entry.item.selected === before + 1, 'Enter did not paste the focused clip'); });
          });
        });
      });
    }).then(function () { document.body.dir = 'ltr'; }, function (error) { document.body.dir = 'ltr'; throw error; });
  });

  eachGrid('deleting a clip focuses the next one, in view and at the deleted place', function (f, set) {
    var entries = [], keys;
    for (var i = 0; i < 9; i++) {
      entries.push(f.add('gone-' + i, 'Clip ' + i, false));
      entries[i].row.setAttribute(scalingAssets.nativeClickableAttribute, 'true');
    }
    return withPage(f, function (page) {
      keys = windowsKeys(f, page.scroller);
      script(set({ clipboardSearch: false, maxItems: 5 }));
      function remove(i) {
        var entry = entries[i];
        // Windows moves the focus to a sibling, then takes the clip away.
        entry.row.focus();
        assert(keys.scroll.tryMoveFocusToSibling(entry.row), 'Windows found no clip to focus');
        entry.row.parentNode.removeChild(entry.row);
        f.list.items.remove(entry.item); entries.splice(i, 1);
        return page.fit().then(function () {
          var next = entries[Math.min(i, entries.length - 1)].row, r = next.getBoundingClientRect();
          assert(document.activeElement === next, 'the focus is not on the clip that took the place of clip ' + i);
          assert(r.top >= document.querySelector('.winv-theme-header-host').getBoundingClientRect().bottom - 1 &&
            r.bottom <= document.querySelector('.winv-theme-footer').getBoundingClientRect().top + 1, 'the focused clip is out of view');
          assert(entries.every(function (e, n) { return e.row.hasAttribute('data-winv-wide') === (n === 4); }), 'the fifth clip does not take the whole width');
          assert(fitted(f, entries).count === Math.min(5, entries.length), 'the panel fits ' + fitted(f, entries).count + ' of ' + entries.length + ' clips');
        });
      }
      return page.fit().then(function () { return remove(0); }).then(function () { return remove(3); }).then(function () { return remove(4); }).then(function () { return remove(5); })
        .then(function () { return remove(4); }).then(function () { return remove(1); });
    });
  });

  var CHIPS = { paper: { at: 6, line: 18, pad: 6, border: 0, font: 11 }, neo: { at: 7, line: 15, pad: 5, border: 2, font: 12, top: true } };
  eachGrid('the parts of a card stay clear of each other at every clip size and width', function (f, set, theme) {
    var kinds = { url:'github.com/jayll1303', cmd:'git log --oneline --graph --decorate --all', hex:'#E97752', note:'Meet at 10 tomorrow by the lake', mail:'someone@example.com',
      txt:'A longer text that goes on over more than the two lines of a card, whatever its width', path:'/srv/projects/sample-app/releases/summary-final.json' };
    var entries = Object.keys(kinds).map(function (k, i) { return f.add('part-' + k, kinds[k], i === 1); }), cases = [];
    entries.push(f.add('part-image', 'Image', false, 'image'), f.add('part-label', 'Hidden original'));
    f.storage.setItem(storageKey(entries[8].item.id), 'Work email');
    entries.forEach(addPinAction);
    windowsWrappers(f);
    [180, 250, 360, 540].forEach(function (width) { [50, 100, 150, 200].forEach(function (size) { cases.push({ width: width, size: size }); }); });
    return eachCase(cases, function (one, check) {
      f.host.style.width = one.width + 'px';
      script(set({ itemScale: one.size, maxItems: 0 }));
      return settle().then(function () { window.__winvPanelTweaks.runPassSync(); }).then(function () {
        entries.forEach(function (e) {
          var name = e.item.id, row = e.row.getBoundingClientRect(), s = getComputedStyle(e.row, ':after');
          // EdgeHTML gives neither place nor size of a generated box: the label's
          // corner, spacing and font are those each theme draws it with.
          var look = CHIPS[theme], k = one.size / 100, edge = (theme === 'neo' ? 2 : 0) * k, pen = document.createElement('canvas').getContext('2d');
          pen.font = s.fontWeight + ' ' + look.font * k + 'px "Segoe UI"';
          var mark = (e.row.parentNode.hasAttribute('data-winv-narrow') ? '' : 'Alt ') + e.row.getAttribute('data-winv-index');
          var high = (look.line + 2 * look.border) * k, wide = pen.measureText(mark).width + 2 * (look.pad + look.border) * k;
          var right = row.right - edge - look.at * k, top = look.top ? row.top + edge + look.at * k : row.bottom - edge - look.at * k - high;
          var chip = { left: right - wide, right: right, top: top, bottom: top + high };
          check(high > 5 && wide > 5 && chip.top >= row.top && chip.bottom <= row.bottom, name + ' has its Alt label at ' + JSON.stringify(chip));
          function apart(node, what) {
            var r = node.getBoundingClientRect();
            if (!r.width) return;
            check(r.right <= chip.left + 1 || r.left >= chip.right - 1 || r.bottom <= chip.top + 1.5 || r.top >= chip.bottom - 1.5, name + ' has its ' + what + ' under the Alt label: ' + [r.left, r.right, r.top, r.bottom].map(Math.round) + ' and ' + [chip.left, chip.right, chip.top, chip.bottom].map(Math.round));
            check(r.left >= row.left - 1 && r.right <= row.right + 1 && r.top >= row.top - 1 && r.bottom <= row.bottom + 1, name + ' has its ' + what + ' outside the card');
          }
          var text = e.row.querySelector('.winv-preview-label') || e.row.querySelector('.clipboard-history-items-list-item-text');
          if (text) apart(text, 'text');
          each(e.row.querySelectorAll('.clipboard-history-items-list-item-actions-primary-view .clipboard-history-items-list-item-action'), function (a) { apart(a, 'actions'); });
          // One line holds a link, a command and a path, so no word breaks in two.
          if (/url|cmd|path/.test(name)) check(near(text.getBoundingClientRect().height, 20 * one.size / 100, 3 * one.size / 100), name + ' breaks over lines');
        });
      });
    });
  });

  contract('the text of a selected clip is never under its buttons and does not move', function (f, set, theme) {
    var texts = { short: 'git status', cmd: 'git status --short --branch --untracked-files', note: 'Meet at 10 tomorrow by the lake', url: 'https://github.com/jayll1303/projects/list', hex: '#E97752', mail: 'someone.else@example.com',
      txt: 'A longer text that goes on over more than the two lines of a card, whatever its width', path: '/srv/projects/sample-app/releases/summary-final.json' };
    var entries = [], cases = [];
    [false, true].forEach(function (pinned) { Object.keys(texts).forEach(function (k) { entries.push(f.add((pinned ? 'pinned-' : '') + k, texts[k], pinned)); }); });
    ['Work email', 'Work email for the night shift and the weekend'].forEach(function (label, i) { var e = f.add('label-' + i, 'Hidden original ' + i); f.storage.setItem(storageKey(e.item.id), label); entries.push(e); });
    var image = f.add('image', 'Image', false, 'image'); entries.push(image);
    entries.forEach(addPinAction);
    windowsWrappers(f); f.host.style.width = '360px';
    [[0,0],[1,1]].forEach(function (lines) { [100, 150].forEach(function (size) { [true, false].forEach(function (marks) { cases.push({ lines: lines, size: size, marks: marks }); }); }); });
    return eachCase(cases, function (one, check) {
      document.activeElement && document.activeElement.blur();
      script(set({ itemScale: one.size, minLines: one.lines[0] || (theme ? 0 : 3), maxLines: one.lines[1] || (theme ? 0 : 3), quickPaste: one.marks, maxItems: 0 }));
      return settle().then(function () { window.__winvPanelTweaks.runPassSync(); }).then(function () {
        entries.forEach(function (e) {
          var k = one.size / 100, name = e.item.id, bar = e.row.querySelector('.clipboard-history-items-list-item-actions-primary-view');
          var text = e.row.querySelector('.winv-preview-label') || e.row.querySelector('.clipboard-history-items-list-item-text');
          function place() { var row = e.row.getBoundingClientRect(), r = text ? text.getBoundingClientRect() : { left: row.left, top: row.top, height: 0 }; return [r.left - row.left, r.top - row.top, r.height, row.height]; }
          var before = place(), content = e.row.querySelector('.clipboard-history-items-list-item-content');
          [e.row, bar.querySelector('.clipboard-history-items-list-item-action,.native-more') || bar.lastElementChild].forEach(function (target, i) {
            if (i && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
            target.focus();
            var what = name + (i ? ' with a button focused' : ' selected'), b = bar.getBoundingClientRect(), row = e.row.getBoundingClientRect(), after = place();
            check(document.activeElement === target, what + ' has no focus');
            check(after.every(function (v, n) { return near(v, before[n]); }), what + ' moves its text from ' + before + ' to ' + after);
            check(b.left >= row.left && b.right <= row.right && b.top >= row.top - 1 && b.bottom <= row.bottom + 1, what + ' has its buttons outside the clip');
            if (!text) {
              // A list draws an image's name beside it, up to the padding.
              if (theme && GRIDS.indexOf(theme) < 0) check(content.getBoundingClientRect().right - parseFloat(getComputedStyle(content).paddingRight) <= b.left + 1, what + ' has its name under the buttons');
              return;
            }
            var t = text.getBoundingClientRect();
            check(t.right <= b.left + 1 || t.bottom <= b.top + 1.5 * k || t.top >= b.bottom - 1.5 * k, what + ' has its text at ' + [t.left, t.right, t.top, t.bottom].map(Math.round) + ' and its buttons at ' + [b.left, b.right, b.top, b.bottom].map(Math.round));
            check(t.width >= 2 * 13 * k, what + ' shows ' + t.width + ' px of its text');
            if (text.scrollWidth > text.clientWidth + 1) check(getComputedStyle(text).textOverflow === 'ellipsis', what + ' cuts its text without an ellipsis');
          });
        });
      });
    });
  });

  contract('ordinary text and file names are not taken for commands or links', function (f, set, theme) {
    if (!theme) return settle();
    var kinds = {
      cmd: ['git status', 'git commit -m "Fix the build"', 'npm install', 'npm run build', 'docker compose up -d', 'cargo build', 'go test ./...', 'make -j8', 'make install', 'python main.py',
        'node server.js', 'cd src', 'cd ..', 'ls -la', 'cat notes.txt', 'curl https://example.com', 'code .', 'echo $HOME', 'set PATH=C:\\Tools', 'export NAME=value', 'dir /b', 'sudo reboot', 'mkdir build',
        '$ deploy now', '> npm test', 'PS C:\\Work> Get-ChildItem', '#!/bin/sh\necho hi', 'winget upgrade', 'kubectl get pods'],
      url: ['https://example.com/a?b=c', 'http://localhost:3000', 'www.example.org', 'github.com/jayll1303', 'docs.example.com', 'example.co.uk/page', 'example.io:8080/x', 'EXAMPLE.COM'],
      text: ['Make sure to call back', 'make sure to call', 'Set up the meeting', 'set the table for six', 'Code review at 3', 'code review at three', 'Go to the shop', 'go home early', 'Start with the summary',
        'start again on Monday', 'Export the report', 'Echo is loud', 'Cat food and milk', 'Node 5 is down', 'Python is a snake', 'Yarn for the scarf', 'Docker is down again', 'git is hard to learn', 'type your name here',
        'curl your hair', 'cmd', 'notes.txt', 'index.html', 'main.py', 'readme.md', 'setup.exe', 'photo.jpeg', 'app.js', 'e.g. this one', '3.14', 'v1.7.0', '> 5 people', 'end.Then']
    }, entries = [];
    Object.keys(kinds).forEach(function (kind) { kinds[kind].forEach(function (text) { entries.push({ kind: kind, text: text, entry: f.add('kind-' + entries.length, text, false) }); }); });
    script(set({ maxItems: 0 }));
    return settle().then(function () {
      var wrong = entries.filter(function (e) {
        var got = e.entry.row.getAttribute('data-winv-row');
        return e.kind === 'text' ? got !== 'note' && got !== 'txt' : got !== e.kind;
      });
      assert(!wrong.length, wrong.map(function (e) { return e.text + ' is ' + e.entry.row.getAttribute('data-winv-row'); }).join(' | '));
    });
  });

  eachTheme('Command shows the top of a clip taller than the list when a key focuses it', function (f) {
    var lines = [1, 14, 1, 14, 1, 1, 14], entries = lines.map(function (n, i) { return f.add('high-' + i, n > 1 ? manyLines(n) : 'Clip ' + i, false); });
    var rows = entries.map(function (e) { return e.row; }), cases = [], tall = 0;
    // Windows scrolls a row that is not wholly shown before it focuses it, or
    // after it for Page Up and Page Down (scrollElementInToScrollView, onPagingKey).
    function native(row, scroller) {
      var view = scroller.getBoundingClientRect(), r = row.getBoundingClientRect(), off = r.top < view.top ? r.top - view.top : Math.max(0, r.bottom - view.bottom);
      if (off) scroller.scrollTop += off + (off > 0 ? r.height / 2 : 0);
      row.focus();
    }
    function paged(row, scroller, down) {
      var from = scroller.scrollTop; row.focus();
      scroller.scrollTop = from + (down ? 1 : -1) * (scroller.clientHeight - 32);
    }
    function focused(row) { row.focus(); }
    [false, true].forEach(function (search) { [100, 150].forEach(function (size) { [1, 3].forEach(function (items) {
      cases.push({ search: search, size: size, items: items });
    }); }); });
    return withPage(f, function (page) {
      return eachCase(cases, function (one, check) {
        script(themed({ minItems: 1, maxItems: one.items, minLines: 1, maxLines: 10, itemScale: one.size, clipboardSearch: one.search }));
        page.scroller.scrollTop = 0;
        return page.fit().then(function () {
          var moves = [];
          // Down, Up, Page Down, Page Up, End, Home, from clip to clip.
          for (var i = 1; i < rows.length; i++) moves.push(['Down', i - 1, i]);
          for (i = rows.length - 2; i >= 0; i--) moves.push(['Up', i + 1, i]);
          moves.push(['PageDown', 0, 1], ['PageDown', 1, 6], ['PageUp', 6, 3], ['PageUp', 3, 1], ['End', 0, 6], ['Home', 6, 0]);
          return moves.reduce(function (chain, move) {
            return chain.then(function () {
              return [focused, native].concat(/Page/.test(move[0]) ? [paged] : []).reduce(function (inner, how) {
                return inner.then(function () {
                  native(rows[move[1]], page.scroller);
                  how(rows[move[2]], page.scroller, move[0] === 'PageDown'); return turn();
                }).then(function () {
                  var top = document.querySelector('.winv-theme-header-host').getBoundingClientRect().bottom, footer = document.querySelector('.winv-theme-footer');
                  var bottom = Math.min(page.real, footer ? footer.getBoundingClientRect().top : page.real), r = rows[move[2]].getBoundingClientRect(), high = r.height > bottom - top;
                  if (high) tall++;
                  check(document.activeElement === rows[move[2]] && (high ? r.top >= top - .5 && r.top <= top + 1.5 : r.top >= top - 1 && r.bottom <= bottom + 1),
                    move.join(' ') + ' leaves the row at ' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' in ' + Math.round(top) + '-' + Math.round(bottom));
                });
              }, Promise.resolve());
            });
          }, Promise.resolve());
        });
      });
    }).then(function () { assert(tall > 50, 'only ' + tall + ' rows were taller than the list'); });
  });
  eachTheme('Command does not move a clip taller than the list away from a mouse button', function (f) {
    var short = f.add('press-a', 'Short', false), long = f.add('press-b', manyLines(14), false);
    return withPage(f, function (page) {
      // One column, so the long card stands under the short one.
      if (look.grid) page.scroller.style.width = f.host.style.width = '280px';
      script(themed({ minItems: 1, maxItems: 0, minLines: 1, maxLines: 10, clipboardSearch: false }));
      return page.size(200).then(function () {
        short.row.focus();
        var top = long.row.getBoundingClientRect().top;
        function mouse(name) { long.row.dispatchEvent(new MouseEvent(name, { bubbles: true, cancelable: true })); }
        mouse('mousedown'); long.row.focus();
        assert(long.row.getBoundingClientRect().top === top, 'the row moved under the mouse button');
        mouse('mouseup'); short.row.focus(); long.row.focus();
        assert(long.row.getBoundingClientRect().top < top, 'the case was not reproduced');
      });
    });
  });

  eachList('Command keeps its marks in line in rows of several text lines and wraps a long label like a text', function (f) {
    var short = f.add('tall-short', 'Short', false), long = f.add('tall-long', manyLines(9)), code = f.add('tall-cmd', 'git status\ngit log', false);
    var label = f.add('tall-label', manyLines(9)), image = f.add('tall-image', 'Image', false, 'image'), link = f.add('tall-link', 'https://example.com/' + new Array(40).join('path/'), false);
    var entries = [short, long, code, label, image, link], masked = 'A long label ' + new Array(20).join('that keeps going ');
    f.storage.setItem(storageKey(label.item.id), masked.substring(0, 150));
    entries.forEach(addPinAction);
    windowsWrappers(f);
    var cases = [];
    [[1,3],[2,5],[3,3],[5,5]].forEach(function (lines) { [100, 150].forEach(function (size) { cases.push({ lines: lines, size: size }); }); });
    function middle(node) { var r = node.getBoundingClientRect(); return (r.top + r.bottom) / 2; }
    return eachCase(cases, function (one, check) {
      script(themed({minLines:one.lines[0], maxLines:one.lines[1], itemScale:one.size}));
      return settle().then(function () { window.__winvPanelTweaks.runPassSync(); }).then(function () {
        var k = one.size / 100;
        entries.forEach(function (e) {
          var center = middle(e.row), name = e.item.id;
          var shown = e.row.querySelector('.winv-preview-label') || e.row.querySelector('.clipboard-history-items-list-item-text') || e.row.querySelector('.clipboard-history-items-list-item-imageframe');
          if (shown.offsetWidth) check(near(middle(shown), center, 1.5), name + ' is ' + (middle(shown) - center) + ' px off the middle');
          each(e.row.querySelectorAll('.clipboard-history-items-list-item-actions-primary-view>li'), function (a) {
            check(near(middle(a), center, 1.5), name + ' has an action ' + (middle(a) - center) + ' px off the middle');
          });
          // The type icon and the pin mark are centered by the content, the Alt label by the row.
          var content = e.row.querySelector('.clipboard-history-items-list-item-content');
          check(getComputedStyle(content).alignItems === 'center' && near(middle(content), center, 1.5) && near(content.getBoundingClientRect().height, heightOf(e), 1.5), name + ' has icons off the middle');
          check(getComputedStyle(e.row, ':after').top === '50%', name + ' has its Alt label at ' + getComputedStyle(e.row, ':after').top);
        });
        // The actions of the selected clip hide no part of a line.
        check(one.size > 100 || label.row.parentNode.hasAttribute('data-winv-roomy'), 'no room is kept for the actions');
        if (label.row.parentNode.hasAttribute('data-winv-roomy')) [long, code, label, link].forEach(function (e) {
          var words = (e.row.querySelector('.winv-preview-label') || e.row.querySelector('.clipboard-history-items-list-item-text')).getBoundingClientRect();
          var bar = e.row.querySelector('.clipboard-history-items-list-item-actions-primary-view').getBoundingClientRect();
          check(words.right <= bar.left + 1 && (e === long || e === code || words.right > bar.left - 34 * k), e.item.id + ' has text from ' + words.left + ' to ' + words.right + ' and actions from ' + bar.left);
        });
        var text = label.row.querySelector('.winv-preview-label');
        var shown = Math.min(one.lines[1], Math.round(text.scrollHeight / 20 / k));
        check(shown > 1 && near(text.getBoundingClientRect().height, 20 * k * shown), 'a long label shows ' + text.getBoundingClientRect().height + ' px instead of ' + shown + ' lines');
        check(!nativeTextShown(label) && near(heightOf(label), (look.row + 20 * (Math.max(one.lines[0], shown) - 1)) * k, 1.5), 'a labeled clip shows its text or its length');
        check(link.row.scrollWidth <= link.row.clientWidth + 1, 'a long link runs out of its row');
        check(near(heightOf(image), (look.image || look.row) * k, 1.5), 'an image row is ' + heightOf(image) + ' px high');
      });
    });
  });

  eachTheme('Command leaves a long clip in view instead of an empty panel under a short one', function (f) {
    var entries = [f.add('void-a', 'Short', false), f.add('void-b', manyLines(60), false), f.add('void-c', 'Last', false)];
    return withPage(f, function (page) {
      script(themed({minLines:1, maxLines:60, maxItems:0, clipboardSearch:false}));
      return page.size(400).then(settle).then(function () {
        var footer = document.querySelector('.winv-theme-footer').getBoundingClientRect(), second = entries[1].row.getBoundingClientRect();
        assert(second.bottom > 400, 'the long clip fits, so the case was not reproduced');
        assert(footer.height <= baseHintHeight() + look.row + 1, 'the key hints cover ' + footer.height + ' px of a clip that does not fit');
      });
    });
  });

  // Windows' own animation manager over the test's rows: it puts the classes on
  // them, counts the ends of the animations it waits for and gives up after two
  // seconds, which no case here may need.
  function windowsMotion(f, off) {
    var gaveUp = [];
    function Wait(ms, _, options) { this.ms = ms; this.options = options || {}; }
    Wait.prototype.startAsync = function () {
      var self = this;
      this.promise = this.promise || new Promise(function (done) { self.done = done; });
      this.timer = this.timer || setTimeout(function () { gaveUp.push(1); self.options.timeoutResultFunction && self.options.timeoutResultFunction(); self.done(); }, this.ms);
      return this.promise;
    };
    Wait.prototype.resolve = function (value) { clearTimeout(this.timer); if (this.done) this.done(value); };
    function nothing() {}
    var scope = { ko: ko, TimeoutPromise: Wait, Types: { H6: Object.keys }, NativeBridgeEnums: { gF: {}, $2: {} },
      Telemetry: { YT: { reportProductAndServicePerformance: nothing, reportSoftwareSetupAndInventory: nothing }, rP: {}, MJ: {}, JJ: {}, iK: Error },
      VersionCheckedNativeBridge: { N_: function () { return { animationsEnabled: !off }; }, bW: nothing, Ke: nothing, c1: nothing },
      Resources: { E: { instance: { documentBodyDirectionAttributeValue: function () { return document.body.dir; } } } },
      requestAnimationFrameAsync: function (callback) { return new Promise(function (done) { requestAnimationFrame(function () { done(callback()); }); }); } };
    var names = Object.keys(scope);
    var native = Function.apply(null, names.concat(scalingAssets.nativeAnimationManager + ';return { Manager: AnimationManager, Name: AnimationName };')).apply(null, names.map(function (n) { return scope[n]; }));
    var manager = new native.Manager(), end = manager.onAnimationEnd.bind(manager), watches = [], prefix = 'clipboard-history-items-list-item-';
    f.host.addEventListener('animationend', end);
    if (off) document.body.classList.add('animations-disabled');
    f.entries().forEach(function (entry) {
      var item = entry.item, row = entry.row;
      item.itemAnimationDelaySeconds = ko.observable(0); item.clearAllShiftAnimationTranslateDistancePx = ko.observable(0);
      item.isClearAllApplicable = function () { return !item.isPinned(); };
      item.getRenderedItemDimensionsForLayout = function () { var r = row.getBoundingClientRect(); return { startInLayout: r.top, endInLayout: r.bottom, sizeInLayout: r.height }; };
      item.motion = ko.observable('');
      // The row's bindings in Windows' template.
      watches.push(ko.computed(function () {
        row.style.animationDelay = item.itemAnimationDelaySeconds() + 's';
        row.style.setProperty('--clear-all-shift-animation-translate-distance', item.clearAllShiftAnimationTranslateDistancePx() + 'px');
        var on = { 'clear-all-items': !item.isPinned() && manager.isAnimatingClipboardHistoryClearAll(), 'clear-all-items-shift-not-cleared': item.isPinned() && manager.isAnimatingClipboardHistoryClearAllShiftNotCleared(),
          'remove-item-target-item': item.isItemBeingRemovedFromList() && manager.isAnimatingClipboardHistoryRemoveItemTargetItem(),
          'remove-item-move-up-subsequent-item': item.isItemSubsequentToItemBeingRemovedFromList() && manager.isAnimatingClipboardHistoryRemoveItemMoveUpSubsequentItems(),
          'slide-in-secondary-view': item.motion() === 'in', 'slide-out-secondary-view': item.motion() === 'out' };
        Object.keys(on).forEach(function (name) { row.classList[on[name] ? 'add' : 'remove'](prefix + name); });
      }));
      item.hideSecondaryViewAsync = function () {
        if (!item.secondaryShown() || item.motion() === 'out') return Promise.resolve();
        item.motion('out');
        return manager.startAnimationAsync(native.Name.clipboardHistorySecondaryViewHorizontallySlideOut).then(function () {
          item.motion(''); item.secondaryShown(false);
        });
      };
      item.showSecondaryViewAsync = function () {
        f.entries().forEach(function (other) { if (other !== entry) other.item.hideSecondaryViewAsync(); });
        item.motion('in'); item.secondaryShown(true);
        return manager.startAnimationAsync(native.Name.clipboardHistorySecondaryViewHorizontallySlideIn).then(function () {
          if (item.motion() === 'in') item.motion('');
          entry.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view>.clipboard-history-items-list-item-action').focus();
        });
      };
      entry.row.querySelector('.native-more').onclick = function (event) { event.stopPropagation(); item.opening = item.showSecondaryViewAsync(); };
    });
    var list = { items: f.list.items, isHorizontalLayout: function () { return false; } };
    return { gaveUp: gaveUp, remove: function (i) { return manager.animateClipboardHistoryRemoveItemAsync(i, list); }, clear: function () { return manager.animateClipboardHistoryClearAllAsync(list); },
      dispose: function () { watches.forEach(function (w) { w.dispose(); }); f.host.removeEventListener('animationend', end); document.body.classList.remove('animations-disabled'); } };
  }
  // What each frame shows until the promise is done and for some time after.
  function frames(read, promise, after) {
    var seen = [], going = true, started = Date.now();
    function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    (function frame() { if (!going) return; seen.push({ at: Date.now() - started, value: read() }); requestAnimationFrame(frame); })();
    return Promise.resolve(promise).then(function () { return wait(after || 0); }).then(function () { going = false; seen.push({ at: Date.now() - started, value: read() }); return seen; });
  }
  function motion(name, callback) {
    CONTRACT_LOOKS.slice(1).forEach(function (theme) {
      [true, false].forEach(function (on) {
        test('Motion, ' + theme + (on ? '' : ', animation effects off') + ': ' + name, function (f) {
          var windows;
          return callback(f, function (settings) { return Object.assign({}, themed(Object.assign({ clipboardSearch: false, animations: on }, settings)), { theme: theme }); },
            function () { return windows = windowsMotion(f, !on); }, theme, on).then(function () {
            assert(!windows.gaveUp.length, 'Windows waited in vain for the end of ' + windows.gaveUp.length + ' animations');
          }).then(function () { windows.dispose(); }, function (error) { if (windows) windows.dispose(); throw error; });
        });
      });
    });
  }
  function placesOf(entries) {
    var from = entries[0].row.parentNode.getBoundingClientRect();
    return entries.map(function (e) { var r = e.row.getBoundingClientRect(); return [r.left - from.left, r.top - from.top]; });
  }
  // The largest distance between two lists of places.
  function drift(a, b) {
    return a.reduce(function (most, one, i) { return Math.max(most, Math.abs(one[0] - b[i][0]), Math.abs(one[1] - b[i][1])); }, 0);
  }
  function motionClips(f, count) {
    var entries = [];
    for (var i = 0; i < count; i++) entries.push(f.add('move-' + i, i === 1 ? 'Image' : i === 3 ? 'git status' : i === 4 ? '#E97752' : 'Clip ' + i, i % 4 === 2, i === 1 ? 'image' : 'text'));
    return entries;
  }

  motion('a clip and its parts stand still while its menu opens, closes and gives way to another', function (f, set, start, theme, on) {
    var entries = motionClips(f, 9);
    // Everything a clip shows, except its menu.
    function still() {
      var all = [];
      entries.forEach(function (e) {
        each(e.row.querySelectorAll('.clipboard-history-items-list-item-content,.clipboard-history-items-list-item-text,.clipboard-history-items-list-item-imageframe,.native-more'), function (n) {
          var r = n.getBoundingClientRect(); all.push([r.left, r.top]);
        });
        var r = e.row.getBoundingClientRect(); all.push([r.left, r.top]);
      });
      return all;
    }
    function menuOf(e) { return e.row.querySelector('.clipboard-history-items-list-item-actions-secondary-view'); }
    function watch(e) { return function () { var m = menuOf(e), r = m && m.getBoundingClientRect(); return { still: still(), menu: m && [r.left, r.top, r.right, r.bottom], opacity: m && +getComputedStyle(m).opacity, row: document.activeElement === e.row }; }; }
    return withPage(f, function (page) {
      var windows = start();
      script(set({ maxItems: 5 }));
      return page.fit().then(function () {
        return eachCase([0, 1, 2, 4, 8], function (i, check) {
          var e = entries[i], next = entries[i > 3 ? i - 1 : i + 1], more = e.row.querySelector('.native-more'), before;
          function steady(seen, what) {
            var most = seen.reduce(function (most, one) { return Math.max(most, drift(one.value.still, before)); }, 0);
            check(most <= 1, 'the clips move ' + Math.round(most) + ' px while ' + what);
            check(seen.length > 3, 'only ' + seen.length + ' frames were seen while ' + what);
          }
          // From the keyboard the page clicks the button that has the focus.
          e.row.focus(); if (i % 2) more.focus();
          e.row.scrollIntoView(false);
          return settle().then(function () {
            before = still(); more.click();
            return frames(watch(e), e.item.opening, 220);
          }).then(function (seen) {
            steady(seen, 'the menu opens');
            var last = seen[seen.length - 1].value, box = f.host.getBoundingClientRect(), shown = seen.filter(function (one) { return one.value.menu; });
            check(last.menu && last.menu[0] >= box.left && last.menu[2] <= box.right && last.menu[1] >= 0 && last.menu[3] <= page.real + 1, 'the menu ends at ' + last.menu);
            check(last.opacity === 1, 'the menu stays at an opacity of ' + last.opacity);
            // A popup starts a few pixels from its place at most.
            shown.slice(1).forEach(function (one) { check(Math.abs(one.value.menu[0] - last.menu[0]) < 8 && Math.abs(one.value.menu[1] - last.menu[1]) < 8, 'the menu flies in from ' + one.value.menu); });
            if (!on || theme === 'terminal') check(shown.slice(1).every(function (one) { return one.value.opacity === 1 && Math.abs(one.value.menu[1] - last.menu[1]) < .5; }), 'the menu moves');
            check(menuOf(e).contains(document.activeElement), 'the focus is not in the menu');
            next.row.querySelector('.native-more').click();
            return frames(watch(next), next.item.opening, 220);
          }).then(function (seen) {
            steady(seen, 'another menu opens');
            check(!menuOf(e) && menuOf(next) && menuOf(next).contains(document.activeElement), 'the first menu stays or the second has no focus');
            document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
            return frames(watch(next), null, 220);
          }).then(function (seen) {
            steady(seen, 'the menu closes');
            check(!menuOf(next) && document.activeElement === next.row, 'the menu did not close or the focus did not return to its clip');
          });
        }).then(function () {
          var before; document.body.dir = 'rtl';
          return settle().then(function () { before = still(); entries[2].row.querySelector('.native-more').click(); return frames(watch(entries[2]), entries[2].item.opening, 60); }).then(function (seen) {
            assert(seen.every(function (one) { return drift(one.value.still, before) <= 1; }) && menuOf(entries[2]).contains(document.activeElement), 'a menu in a right-to-left page moves the clips');
            return entries[2].item.hideSecondaryViewAsync();
          }).then(function () { document.body.dir = 'ltr'; }, function (error) { document.body.dir = 'ltr'; throw error; });
        });
      });
    });
  });

  motion('the clips after a deleted one move straight to where they then stand', function (f, set, start, theme, on) {
    var entries = motionClips(f, 10), windows, complete;
    script(set({ maxItems: 5 }));
    return settle().then(function () {
      windows = start();
      return eachCase([{ i: 0 }, { i: 3 }, { i: 1, query: 'clip' }, { i: 5 }], function (one, check) {
        var e = entries[one.i], stay, before, last;
        window.__winvPanelTweaks.query = one.query || '';
        script(set({ maxItems: 5, clipboardSearch: !!one.query }));
        window.__winvPanelTweaks.focusSearch = false;
        return settle().then(function () { e.row.querySelector('.native-more').click(); return e.item.opening; }).then(settle).then(function () {
          stay = entries.filter(function (other) { return other !== e && other.row.offsetHeight; });
          before = placesOf(stay);
          return frames(function () { return placesOf(stay); }, windows.remove(entries.indexOf(e)).then(function (running) { complete = running; }), 0);
        }).then(function (seen) {
          last = placesOf(stay);
          if (!on) check(drift(before, last) <= 1, 'the clips move without animation effects');
          entries.splice(entries.indexOf(e), 1);
          e.row.parentNode.removeChild(e.row); f.list.items.remove(e.item);
          // Windows' classes stay on the rows for a while.
          return frames(function () { return placesOf(stay); }, null, 160).then(function (after) {
            var end = after[after.length - 1].value;
            if (on) check(drift(last, end) <= 1.5, 'the clips end ' + drift(last, end) + ' px from their place');
            check(after.slice(1).every(function (now) { return drift(now.value, end) <= 1.5; }), 'the clips jump after the deletion');
            check(drift(before, end) > 5, 'no clip had to move');
            // Between the two places, never beyond.
            seen.forEach(function (now) { now.value.forEach(function (p, i) { [0, 1].forEach(function (axis) {
              check(p[axis] >= Math.min(before[i][axis], end[i][axis]) - 1.5 && p[axis] <= Math.max(before[i][axis], end[i][axis]) + 1.5, 'clip ' + i + ' strays to ' + p + ' between ' + before[i] + ' and ' + end[i]);
            }); }); });
            // The next menu opens while they are still there.
            entries[4].row.querySelector('.native-more').click();
            return entries[4].item.opening.then(function () {
              check(drift(placesOf(stay), end) <= 1.5, 'the next menu moves the clips again');
              complete(false);
              return entries[4].item.hideSecondaryViewAsync();
            }).then(function () { return new Promise(function (resolve) { setTimeout(resolve, 130); }); });
          });
        });
      });
    }).then(function () { window.__winvPanelTweaks.query = ''; }, function (error) { window.__winvPanelTweaks.query = ''; throw error; });
  });

  // Windows takes its classes off the rows half a second after a clip is gone,
  // which can be before, during or after the next deletion.
  [[150], [350], [540], [700], [150, 'clip'], [350, 'clip']].forEach(function (one) {
    var gap = one[0], query = one[1] || '';
    motion('three clips deleted ' + gap + ' ms apart go without a wait' + (query ? ', also while search hides some' : ''), function (f, set, start, theme, on) {
      var entries = motionClips(f, 12), windows, times = [], picked = [], problems = [];
      function wait(ms) { return new Promise(function (done) { setTimeout(done, Math.max(0, ms)); }); }
      function shown() { return entries.filter(function (e) { return !e.row.hasAttribute('data-winv-hidden'); }); }
      script(set({ maxItems: 5, clipboardSearch: !!query }));
      window.__winvPanelTweaks.focusSearch = false;
      window.__winvPanelTweaks.query = query;
      window.__winvPanelTweaks.runPassSync();
      // Deletes the clip, and focuses the next one as Windows does.
      function remove(i, gone) {
        var e = shown()[i], stay = shown().filter(function (other) { return other !== e; }), from;
        return wait(gone ? gap - 130 - (Date.now() - gone) : 0).then(function () { e.row.querySelector('.native-more').click(); return e.item.opening; }).then(function () {
          return wait(gone ? gap - (Date.now() - gone) : 60);
        }).then(function () {
          if (!e.row.contains(document.activeElement)) problems.push('the menu of ' + e.item.id + ' has no focus');
          from = Date.now(); return windows.remove(entries.indexOf(e));
        }).then(function (complete) {
          times.push(Date.now() - from); picked.push(e.item.id);
          var last = placesOf(stay.slice(0, 7));
          entries.splice(entries.indexOf(e), 1); e.row.parentNode.removeChild(e.row); f.list.items.remove(e.item); stay[i].row.focus();
          // Its menu went with it.
          e.item.secondaryShown(false);
          var at = Date.now();
          setTimeout(function () { complete(false); }, 500);
          return turn().then(function () {
            var now = placesOf(stay.slice(0, 7));
            if (on && drift(last, now) > 1.5) problems.push('after ' + picked.length + ' the clips end ' + drift(last, now) + ' px from their place');
            if (document.activeElement !== stay[i].row) problems.push('the next clip has no focus');
            return at;
          });
        });
      }
      return settle().then(function () { windows = start(); return remove(1); }).then(function (at) { return remove(1, at); }).then(function (at) { return remove(2, at); }).then(function () {
        var end = placesOf(shown());
        return wait(600).then(function () {
          samples.push({ name: 'deletions', theme: theme, gap: gap, query: query, on: on, ms: times });
          assert(drift(end, placesOf(shown())) <= 1.5, 'the clips jump when Windows takes its classes off');
          assert(picked.join() === (query ? 'move-2,move-5,move-7' : 'move-1,move-2,move-4') && f.host.querySelectorAll('li[ux-test-class]').length === 9, 'wrong clips went: ' + picked);
          assert(!f.host.querySelector('[data-winv-moving]'), 'a clip is still marked as moving');
          assert(!problems.length, problems.join('; '));
          // Windows' own times: a third of a second and .033 for each clip down.
          assert(Math.max.apply(null, times) < 1100, 'the deletions took ' + times.join(', ') + ' ms');
        });
      });
    });
  });
  motion('Clear all right after a deletion goes without a wait and leaves the pinned clips in place', function (f, set, start, theme, on) {
    var entries = motionClips(f, 10), windows, done, from, keep, last;
    clearAll(f, function () { done = windows.clear(); });
    script(set({ maxItems: 5 }));
    return settle().then(function () {
      windows = start();
      entries[1].row.querySelector('.native-more').click(); return entries[1].item.opening;
    }).then(function () { return windows.remove(1); }).then(function (complete) {
      var e = entries.splice(1, 1)[0]; e.row.parentNode.removeChild(e.row); f.list.items.remove(e.item); e.item.secondaryShown(false);
      setTimeout(function () { complete(false); }, 500);
      return settle();
    }).then(function () {
      keep = entries.filter(function (e) { return e.item.isPinned(); });
      from = Date.now(); clearButton(f).click();
      return done;
    }).then(function () {
      assert(Date.now() - from < 1100, 'Clear all took ' + (Date.now() - from) + ' ms');
      last = placesOf(keep);
      entries.forEach(function (e) { if (keep.indexOf(e) < 0) { e.row.parentNode.removeChild(e.row); f.list.items.remove(e.item); } });
      return frames(function () { return placesOf(keep); }, null, 600);
    }).then(function (after) {
      var end = after[after.length - 1].value;
      if (on) assert(drift(last, end) <= 1.5, 'the pinned clips end ' + drift(last, end) + ' px from their place');
      assert(after.slice(1).every(function (now) { return drift(now.value, end) <= 1.5; }), 'the pinned clips jump afterwards');
    });
  });

  motion('pinned clips move straight to their places when Clear all takes the others', function (f, set, start, theme, on) {
    var entries = motionClips(f, 10), windows, done, keep;
    clearAll(f, function () { done = windows.clear(); });
    script(set({ maxItems: 5 }));
    return settle().then(function () {
      windows = start();
      keep = entries.filter(function (e) { return e.item.isPinned(); });
      clearButton(f).click();
      return done;
    }).then(function () {
      var last = placesOf(keep);
      entries.forEach(function (e) { if (keep.indexOf(e) < 0) { e.row.parentNode.removeChild(e.row); f.list.items.remove(e.item); } });
      return frames(function () { return placesOf(keep); }, null, 160).then(function (after) {
        var end = after[after.length - 1].value;
        if (on) assert(drift(last, end) <= 1.5, 'the pinned clips end ' + drift(last, end) + ' px from their place');
        assert(after.slice(1).every(function (now) { return drift(now.value, end) <= 1.5; }), 'the pinned clips jump afterwards');
      });
    });
  });

  test('Motion, Windows default: a clip slides aside for its menu, as Windows does it', function (f) {
    var entries = motionClips(f, 3), windows = windowsMotion(f), content = entries[0].row.querySelector('.clipboard-history-items-list-item-content');
    script(Object.assign({}, themed({ clipboardSearch: false, animations: true }), { theme: undefined }));
    return settle().then(function () {
      entries[0].row.querySelector('.native-more').click();
      var css = getComputedStyle(content);
      assert(css.animationName === 'clipboardHistorySecondaryViewHorizontallySlideIn' && css.animationDuration === '0.333s', 'the native animation is ' + css.animationName + ' ' + css.animationDuration);
      return frames(function () { return content.getBoundingClientRect().left; }, entries[0].item.opening, 0);
    }).then(function (seen) {
      assert(Math.max.apply(null, seen.map(function (s) { return s.value; })) - seen[seen.length - 1].value > 20, 'the native clip does not slide');
      return entries[0].item.hideSecondaryViewAsync();
    }).then(function () { return windows.remove(0); }).then(function () {
      assert(getComputedStyle(entries[1].row).animationName === 'clipboardHistoryRemoveItemMoveUpSubsequentItems' && !windows.gaveUp.length, 'the native deletion does not move the next clip');
    }).then(windows.dispose, function (error) { windows.dispose(); throw error; });
  });

  return sequence.then(function () {
    window.removeEventListener('error', onError);
    var passed = tests.filter(function (entry) { return entry.passed; }).length;
    return { tests: tests, passed: passed, failed: tests.length - passed, errors: errors, samples: samples };
  });
};
