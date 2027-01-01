import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const MOD_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../mods/winv-panel-tweaks.wh.cpp'
);

const modSource = fs.readFileSync(MOD_PATH, 'utf8');

function extractRawJs(varName) {
  const re = new RegExp(`${varName}[\\s\\S]*?LR"JS\\(([\\s\\S]*?)\\)JS"`);
  const match = modSource.match(re);
  assert.ok(match, `Could not extract JS template for ${varName}`);
  return match[1];
}

const kScriptTemplate = extractRawJs('kScriptTemplate');
const panelOpenPrefix = extractRawJs('PanelOpenScript');
const kRestoreMatch = modSource.match(
  /kRestorePageConfig\[\]\s*=\s*([\s\S]*?);/
);
assert.ok(kRestoreMatch, 'Could not extract kRestorePageConfig');
const kRestorePageConfig = [...kRestoreMatch[1].matchAll(/L"([^"]*)"/g)]
  .map((m) => m[1])
  .join('');

test('every theme in the setting has a look in the page script and the native list', () => {
  const block = modSource.match(/- clipboardTheme: native[\s\S]*?\$options:\r?\n([\s\S]*?)\r?\n- panelPosition/)[1];
  const options = [...block.matchAll(/- (\w+):/g)].map((m) => m[1]).filter((name) => name !== 'native');
  const looks = kScriptTemplate.slice(kScriptTemplate.indexOf('var presets = {'), kScriptTemplate.indexOf('var preset = presets[name]'));
  // The same names the settings contract in preview.test.js runs for.
  const presets = [...looks.matchAll(/\n {8}(\w+): \{\r?\n/g)].map((m) => m[1]);
  const native = [...modSource.match(/kThemes\[\] = \{([^}]*)\}/)[1].matchAll(/L"(\w+)"/g)].map((m) => m[1]);
  assert.ok(options.length > 0);
  assert.deepEqual(presets, options);
  assert.deepEqual(native, options);
});

// Minimal DOM + Knockout harness mimicking EdgeHTML WebView for unit testing.
function createMockEnv(itemsSpec) {
  class ClassList {
    constructor(el) {
      this.el = el;
    }
    _list() {
      return (this.el.className || '').split(/\s+/).filter(Boolean);
    }
    contains(c) {
      return this._list().includes(c);
    }
    add(c) {
      const l = this._list();
      if (!l.includes(c)) l.push(c);
      this.el.className = l.join(' ');
    }
    remove(c) {
      this.el.className = this._list()
        .filter((x) => x !== c)
        .join(' ');
    }
    toggle(c) {
      if (this.contains(c)) {
        this.remove(c);
        return false;
      }
      this.add(c);
      return true;
    }
  }

  class MockElement {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase();
      this.nodeType = 1;
      this.id = '';
      this.className = '';
      this.classList = new ClassList(this);
      this.attributes = new Map();
      this.children = [];
      this.parentNode = null;
      this.style = {
        setProperty(k, v) {
          this[k] = v;
        },
        removeProperty(k) {
          delete this[k];
        },
      };
      this.value = '';
      this.type = '';
      this._textContent = '';
      this.listeners = new Map();
      this.clickCount = 0;
      this.selected = false;
      this._visible = true;
    }
    getBoundingClientRect() {
      return { top: 0, right: 0, bottom: 0, left: 0, width: 0, height: 0 };
    }
    get firstChild() {
      return this.children[0] || null;
    }
    get nextSibling() {
      if (!this.parentNode) return null;
      const idx = this.parentNode.children.indexOf(this);
      return idx >= 0 ? this.parentNode.children[idx + 1] || null : null;
    }
    get textContent() {
      if (this.children.length === 0) return this._textContent;
      return (
        this._textContent +
        this.children.map((c) => c.textContent).join('')
      );
    }
    set textContent(v) {
      this._textContent = String(v);
      this.children = [];
    }
    setAttribute(k, v) {
      const val = String(v);
      this.attributes.set(k, val);
      if (k === 'id') this.id = val;
      if (k === 'class') this.className = val;
    }
    getAttribute(k) {
      if (k === 'id' && this.id) return this.id;
      if (k === 'class' && this.className) return this.className;
      return this.attributes.has(k) ? this.attributes.get(k) : null;
    }
    hasAttribute(k) {
      return this.getAttribute(k) !== null;
    }
    removeAttribute(k) {
      this.attributes.delete(k);
      if (k === 'id') this.id = '';
      if (k === 'class') this.className = '';
    }
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    insertBefore(child, ref) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      if (!ref) {
        this.children.push(child);
        return child;
      }
      const idx = this.children.indexOf(ref);
      if (idx < 0) this.children.push(child);
      else this.children.splice(idx, 0, child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
    contains(other) {
      let cur = other;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }
    addEventListener(type, fn, capture = false) {
      const key = `${type}:${!!capture}`;
      if (!this.listeners.has(key)) this.listeners.set(key, []);
      this.listeners.get(key).push(fn);
    }
    removeEventListener(type, fn, capture = false) {
      const key = `${type}:${!!capture}`;
      if (!this.listeners.has(key)) return;
      this.listeners.set(
        key,
        this.listeners.get(key).filter((f) => f !== fn)
      );
    }
    dispatchEvent(event) {
      event.target = event.target || this;
      // Walk capture from document down to this, then bubble from this up.
      const pathNodes = [];
      let cur = this;
      while (cur) {
        pathNodes.unshift(cur);
        cur = cur.parentNode;
      }
      // Capture phase
      for (const node of pathNodes) {
        if (event._stopped) break;
        const fns = node.listeners.get(`${event.type}:true`) || [];
        for (const fn of [...fns]) {
          fn(event);
        }
      }
      // Target / bubble phase
      for (let i = pathNodes.length - 1; i >= 0; i--) {
        if (event._stopped) break;
        const node = pathNodes[i];
        const fns = node.listeners.get(`${event.type}:false`) || [];
        for (const fn of [...fns]) {
          fn(event);
        }
      }
      return !event.defaultPrevented;
    }
    focus() {
      doc.activeElement = this;
    }
    select() {
      this.selected = true;
    }
    click() {
      this.clickCount += 1;
      const evt = createEvent('click', this);
      this.dispatchEvent(evt);
    }
    getClientRects() {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (!cur._visible || (cur.style && cur.style.display === 'none')) {
          return [];
        }
        cur = cur.parentNode;
      }
      return [{ width: 300, height: 40 }];
    }
    matches(selector) {
      return selector
        .split(',')
        .map((s) => s.trim())
        .some((part) => matchSimpleSelector(this, part));
    }
    closest(selector) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    querySelectorAll(selector) {
      const results = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (child.matches(selector)) results.push(child);
          walk(child);
        }
      };
      walk(this);
      return results;
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  }

  function matchSingleToken(el, token) {
    if (!el || el.nodeType !== 1) return false;
    // Split tag, classes, attributes
    const tagMatch = token.match(/^([a-zA-Z0-9_-]+)/);
    if (tagMatch && el.tagName !== tagMatch[1].toUpperCase()) return false;
    for (const cls of token.matchAll(/\.([a-zA-Z0-9_-]+)/g)) {
      if (!el.classList.contains(cls[1])) return false;
    }
    for (const attr of token.matchAll(/\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]/g)) {
      const actual = el.getAttribute(attr[1]);
      if (actual === null) return false;
      if (attr[2] !== undefined && actual !== attr[2]) return false;
    }
    return true;
  }

  function matchSimpleSelector(el, sel) {
    const parts = sel.trim().split(/\s+/);
    if (!matchSingleToken(el, parts[parts.length - 1])) return false;
    let cur = el.parentNode;
    for (let i = parts.length - 2; i >= 0; i--) {
      while (cur && cur.nodeType === 1 && !matchSingleToken(cur, parts[i])) {
        cur = cur.parentNode;
      }
      if (!cur || cur.nodeType !== 1) return false;
      cur = cur.parentNode;
    }
    return true;
  }

  function createEvent(type, target, props = {}) {
    return Object.assign(
      {
        type,
        target,
        defaultPrevented: false,
        _stopped: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
        stopPropagation() {
          this._stopped = true;
        },
        stopImmediatePropagation() {
          this._stopped = true;
        },
      },
      props
    );
  }

  // Minimal Knockout observable mock
  function observable(initial) {
    let value = initial;
    const subs = [];
    const fn = function (...args) {
      if (args.length === 0) return value;
      value = args[0];
      for (const s of [...subs]) s(value);
      return fn;
    };
    fn.peek = () => value;
    fn.subscribe = (cb) => {
      subs.push(cb);
      return {
        dispose() {
          const i = subs.indexOf(cb);
          if (i >= 0) subs.splice(i, 1);
        },
      };
    };
    fn._isObservable = true;
    fn._isWriteable = true;
    return fn;
  }

  const koData = new WeakMap();
  const koCtx = new WeakMap();
  const ko = {
    observable,
    isObservable: (x) => !!(x && x._isObservable),
    isWriteableObservable: (x) => !!(x && x._isWriteable),
    unwrap: (x) => (x && x._isObservable ? x() : x),
    computed: (fn) => {
      fn();
      return { dispose() {} };
    },
    dataFor: (el) => koData.get(el),
    contextFor: (el) => koCtx.get(el),
  };

  // Document root
  const doc = new MockElement('document');
  doc.nodeType = 9;
  doc.head = new MockElement('head');
  doc.body = new MockElement('body');
  doc.documentElement = doc;
  doc.appendChild(doc.head);
  doc.appendChild(doc.body);
  doc.activeElement = null;
  doc.createElement = (tag) => new MockElement(tag);
  doc.getElementById = (id) => {
    const walk = (n) => {
      for (const c of n.children) {
        if (c.id === id) return c;
        const found = walk(c);
        if (found) return found;
      }
      return null;
    };
    return walk(doc);
  };

  // Navigation menu + root VM
  // Mirrors the page: the tab list sits inside the navigation row.
  const navRow = doc.createElement('div');
  navRow.className = 'expanded-view-navigation';
  doc.body.appendChild(navRow);
  const navContainer = doc.createElement('div');
  navContainer.id = 'navigation-menu-container';
  navRow.appendChild(navContainer);

  const navItems = [
    'recent', 'emoji', 'gif/1', 'kaomoji', 'symbol', 'clipboard',
  ].map((id) => ({
    id: observable(id),
    shouldBeHidden: observable(false),
    isSelected: observable(id === 'clipboard'),
  }));
  const stopRequests = [];
  const delegationCalls = [];
  const listenersArr = [];
  const keyEventNotificationListeners = () => listenersArr.slice();
  keyEventNotificationListeners.push = (item) => listenersArr.push(item);
  keyEventNotificationListeners.remove = (item) => {
    const idx = listenersArr.indexOf(item);
    if (idx >= 0) listenersArr.splice(idx, 1);
  };
  const delegationProto = {
    onKeyNotified(raw) {
      const t = JSON.parse(raw);
      for (const l of this.keyEventNotificationListeners()) {
        l.onKeyEventNotified(t, false);
      }
      if (t.isKeyDown) {
        this.keyNotificationStopRequested(1); // UnhandledKeyboardInput
      }
    },
    keyNotificationStopRequested(reason) {
      stopRequests.push(reason);
    },
    startDelegationAsync(target, evt) {
      this.htmlDelegationTarget = target;
      this._delegationStarted = true;
      delegationCalls.push({ type: 'start', target, evt });
      return Promise.resolve();
    },
    stopDelegationAsync(evt) {
      this._delegationStarted = false;
      this.htmlDelegationTarget = null;
      delegationCalls.push({ type: 'stop', evt });
      return Promise.resolve();
    },
    isDelegationStartedExpectedState() {
      return !!this._delegationStarted && !!this.isSearchBoxVisible();
    },
  };
  const delegationModel = Object.create(delegationProto);
  delegationModel.keyEventNotificationListeners = keyEventNotificationListeners;
  delegationModel.shouldHtmlDelegationTargetHideText = observable(false);
  delegationModel.isSearchBoxVisible = observable(false);
  // Mirrors Windows binding this.onKeyNotified.bind(this) at construction time.
  const boundOnKeyNotified = delegationModel.onKeyNotified.bind(delegationModel);
  const rootVm = {
    navigationMenuViewModel: { navigationMenuItems: observable(navItems) },
    viewDimensionsProvider: Object.create({
      onContainerViewSizeInfoUpdated(info) {
        return info;
      },
    }),
    delegationModel,
  };
  koData.set(navContainer, rootVm);

  // Clipboard header + list
  const header = doc.createElement('div');
  header.className = 'category-header-container';
  const label = doc.createElement('div');
  label.className = 'category-header-text';
  label.textContent = 'Clipboard';
  header.appendChild(label);
  doc.body.appendChild(header);

  const ul = doc.createElement('ul');
  doc.body.appendChild(ul);

  const koItems = [];
  const itemElements = [];
  for (const spec of itemsSpec) {
    const vmItem = { isPinned: observable(!!spec.pinned) };
    koItems.push(vmItem);
    const li = doc.createElement('li');
    li.setAttribute('ux-test-class', 'expanded-view-list-item');
    li.setAttribute('tabindex', '0');
    const textDiv = doc.createElement('div');
    textDiv.className = 'clipboard-history-items-list-item-text';
    textDiv.textContent = spec.text;
    const btn = doc.createElement('button');
    btn.setAttribute('tabindex', '0');
    li.appendChild(textDiv);
    li.appendChild(btn);
    koData.set(li, vmItem);
    ul.appendChild(li);
    itemElements.push(li);
  }

  const evl = {
    config: { header: { template: 'clipboard-history-list-header-template' } },
    items: observable(koItems),
  };
  koCtx.set(header, { expandedViewList: evl, $data: evl });

  // Fake MutationObserver
  class MockMutationObserver {
    constructor(cb) {
      this.cb = cb;
      this.connected = false;
    }
    observe() {
      this.connected = true;
    }
    disconnect() {
      this.connected = false;
    }
  }

  const win = {
    document: doc,
    ko,
    MutationObserver: MockMutationObserver,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    Date,
    Object,
    Array,
    String,
    parseInt,
  };
  win.window = win;

  win.getComputedStyle = () => ({ getPropertyValue: () => '' });
  const context = vm.createContext(win);

  function runScript(configJs) {
    const code = kScriptTemplate.replace('%CONFIG%', configJs);
    return vm.runInContext(code, context);
  }

  function runPanelOpen(pinnedOnly) {
    const code = `${panelOpenPrefix}${pinnedOnly ? 'true' : 'false'},false)`;
    return vm.runInContext(code, context);
  }

  function flushPass() {
    if (win.__winvPanelTweaks && win.__winvPanelTweaks.runPassSync) {
      win.__winvPanelTweaks.runPassSync();
    }
  }

  return {
    win,
    doc,
    navRow,
    navItems,
    rootVm,
    header,
    itemElements,
    koItems,
    delegationModel,
    boundOnKeyNotified,
    stopRequests,
    delegationCalls,
    createEvent,
    runScript,
    runPanelOpen,
    flushPass,
  };
}

test('injected JS is ES5-compatible for EdgeHTML', () => {
  const sample = kScriptTemplate.replace(
    '%CONFIG%',
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  // Must parse cleanly
  assert.doesNotThrow(() => new Function(sample));
  assert.doesNotThrow(() => new Function(`${panelOpenPrefix}false)`));

  // No ES6+ syntax forbidden in legacy EdgeHTML
  const combined = sample + '\n' + panelOpenPrefix;
  assert.equal(/\bconst\s+/.test(combined), false, 'Found const in ES5 script');
  assert.equal(/\blet\s+/.test(combined), false, 'Found let in ES5 script');
  assert.equal(/=>/.test(combined), false, 'Found arrow function in ES5 script');
  assert.equal(/\?\./.test(combined), false, 'Found optional chaining in ES5 script');
  assert.equal(/\?\?/.test(combined), false, 'Found nullish coalescing in ES5 script');
  assert.equal(/`/.test(combined), false, 'Found template literal in ES5 script');
});

test('search filters case-insensitively, composes with Pinned, and re-indexes badges 1-9', () => {
  const items = Array.from({ length: 11 }, (_, i) => ({
    text: i === 0 ? 'git rebase -i HEAD~3' : i === 2 ? 'GIT status' : `item number ${i + 1}`,
    pinned: i === 2 || i === 5,
  }));
  const env = createMockEnv(items);

  const status = env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  assert.equal(status, 'installed');
  env.flushPass();

  // First 9 items have data-winv-index 1..9; 10th and 11th do not.
  for (let i = 0; i < 9; i++) {
    assert.equal(env.itemElements[i].getAttribute('data-winv-index'), String(i + 1));
  }
  assert.equal(env.itemElements[9].getAttribute('data-winv-index'), null);
  assert.equal(env.itemElements[10].getAttribute('data-winv-index'), null);

  // Filter with "git"
  const input = env.header.querySelector('.winv-search-input');
  assert.ok(input, 'Search input should exist');
  input.value = 'git';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();

  // Items 0 and 2 match -> badges 1 and 2; all others hidden and lose tabindex & index
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), false);
  assert.equal(env.itemElements[0].getAttribute('data-winv-index'), '1');
  assert.equal(env.itemElements[1].hasAttribute('data-winv-hidden'), true);
  assert.equal(env.itemElements[1].getAttribute('tabindex'), null);
  assert.equal(env.itemElements[1].getAttribute('data-winv-tabindex'), '0');
  assert.equal(env.itemElements[1].getAttribute('data-winv-index'), null);
  assert.equal(env.itemElements[2].hasAttribute('data-winv-hidden'), false);
  assert.equal(env.itemElements[2].getAttribute('data-winv-index'), '2');

  // Combine with Pinned view -> only item 2 (pinned AND matches "git") remains as badge 1
  const pinnedBtn = env.header.querySelector('.winv-pinned-action button');
  pinnedBtn.click();
  env.flushPass();
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), true);
  assert.equal(env.itemElements[2].hasAttribute('data-winv-hidden'), false);
  assert.equal(env.itemElements[2].getAttribute('data-winv-index'), '1');

  // Non-matching query shows "No matching items"
  input.value = 'zzzz-not-found';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();
  const empty = env.header.querySelector('.winv-pinned-empty');
  assert.ok(empty);
  assert.equal(empty.textContent, 'No matching items');

  // Esc clears query and restores pinned items
  const esc1 = env.createEvent('keydown', input, { keyCode: 27, key: 'Escape' });
  input.dispatchEvent(esc1);
  const release = env.createEvent('keyup', input, { keyCode: 27, key: 'Escape' });
  input.dispatchEvent(release);
  assert.equal(release.defaultPrevented, true);
  env.flushPass();
  assert.equal(esc1.defaultPrevented, true);
  assert.equal(input.value, '');
  assert.equal(env.itemElements[2].hasAttribute('data-winv-hidden'), false);
  assert.equal(env.itemElements[5].hasAttribute('data-winv-hidden'), false);

  // Second Esc when empty does NOT preventDefault (lets Windows close panel)
  const esc2 = env.createEvent('keydown', input, { keyCode: 27, key: 'Escape' });
  input.dispatchEvent(esc2);
  assert.equal(esc2.defaultPrevented, false);
});

test('keyboard UX: Enter pastes 1st match, Down focuses list, Ctrl+F / slash returns to search, Alt+1..9 quick-pastes', () => {
  const env = createMockEnv([
    { text: 'alpha', pinned: false },
    { text: 'beta', pinned: false },
    { text: 'gamma', pinned: true },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  const input = env.header.querySelector('.winv-search-input');

  // Filter to "beta" + Enter -> pastes item 1 (index 1 in original array, 0 in visible)
  input.value = 'beta';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();

  const enterEvt = env.createEvent('keydown', input, { keyCode: 13, key: 'Enter' });
  input.dispatchEvent(enterEvt);
  assert.equal(enterEvt.defaultPrevented, true);
  assert.equal(env.itemElements[1].clickCount, 1);

  // Clear filter, test Down arrow moves focus to first item
  input.value = '';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();

  const downEvt = env.createEvent('keydown', input, { keyCode: 40, key: 'ArrowDown' });
  input.dispatchEvent(downEvt);
  assert.equal(env.doc.activeElement, env.itemElements[0]);

  // '/' from list jumps focus back to search input
  const slashEvt = env.createEvent('keydown', env.itemElements[0], { keyCode: 191, key: '/' });
  env.itemElements[0].dispatchEvent(slashEvt);
  assert.equal(slashEvt.defaultPrevented, true);
  assert.equal(env.doc.activeElement, input);

  // Ctrl+F from list jumps focus back to search input
  env.itemElements[1].focus();
  const ctrlF = env.createEvent('keydown', env.itemElements[1], {
    ctrlKey: true,
    keyCode: 70,
    key: 'f',
  });
  env.itemElements[1].dispatchEvent(ctrlF);
  assert.equal(ctrlF.defaultPrevented, true);
  assert.equal(env.doc.activeElement, input);

  // Alt+3 (top row) from inside search input pastes 3rd visible item ('gamma')
  const alt3 = env.createEvent('keydown', input, { altKey: true, keyCode: 51, key: '3' });
  input.dispatchEvent(alt3);
  assert.equal(alt3.defaultPrevented, true);
  assert.equal(env.itemElements[2].clickCount, 0);
  input.dispatchEvent(env.createEvent('keyup', input, { keyCode: 18, key: 'Alt' }));
  assert.equal(env.itemElements[2].clickCount, 1);

  // Alt+2 (Numpad) from list pastes 2nd visible item ('beta')
  const altNum2 = env.createEvent('keydown', env.itemElements[0], { altKey: true, keyCode: 98, key: '2' });
  env.itemElements[0].dispatchEvent(altNum2);
  assert.equal(altNum2.defaultPrevented, true);
  assert.equal(env.itemElements[1].clickCount, 1);
  env.itemElements[0].dispatchEvent(env.createEvent('keyup', env.itemElements[0], { keyCode: 18, key: 'Alt' }));
  assert.equal(env.itemElements[1].clickCount, 2);

  // Alt+9 out of range does nothing
  const alt9 = env.createEvent('keydown', input, { altKey: true, keyCode: 57, key: '9' });
  input.dispatchEvent(alt9);
  assert.equal(alt9.defaultPrevented, false);
});

test('default settings preserve native row focus and Down while keeping quick-paste available', () => {
  const env = createMockEnv([{ text: 'first' }, { text: 'second' }]);
  const defaults = Object.fromEntries(
    [...modSource.matchAll(/^- (clipboardSearch|quickPaste): (true|false)\s*$/gm)]
      .map(([, name, value]) => [name, value === 'true'])
  );
  assert.deepEqual(defaults, { clipboardSearch: false, quickPaste: true });
  env.runScript(JSON.stringify({ hidden: [], pinnedView: true, pinnedButton: true, ...defaults }));
  env.itemElements[0].focus();
  env.runPanelOpen(false);
  env.flushPass();
  assert.equal(env.header.querySelector('.winv-search-input'), null);
  assert.equal(env.doc.activeElement, env.itemElements[0]);
  assert.equal(env.delegationCalls.length, 0);
  const down = env.createEvent('keydown', env.itemElements[0], { keyCode: 40, key: 'ArrowDown' });
  env.itemElements[0].dispatchEvent(down);
  assert.equal(down.defaultPrevented, false);
  assert.equal(down._stopped, false);
  assert.equal(env.itemElements[1].getAttribute('data-winv-index'), '2');
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 50, modifierFlags: 64, isKeyDown: true }));
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 18, modifierFlags: 0, isKeyDown: false }));
  assert.equal(env.itemElements[1].clickCount, 1);
});

test('PanelOpenScript resets query & auto-focuses search only when Clipboard view is visible', () => {
  const env = createMockEnv([
    { text: 'first', pinned: false },
    { text: 'second', pinned: true },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  const input = env.header.querySelector('.winv-search-input');
  input.value = 'old-query';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();

  // Simulate reopening Win+V -> clears query and focuses search
  env.itemElements[0].focus();
  env.runPanelOpen(false);
  env.flushPass();
  assert.equal(input.value, '');
  assert.equal(env.doc.activeElement, input);

  // Simulate Emoji tab (Clipboard header hidden) -> does NOT steal focus or fire Alt+1
  env.header._visible = false;
  const emojiEl = env.doc.createElement('div');
  env.doc.body.appendChild(emojiEl);
  emojiEl.focus();
  env.runPanelOpen(false);
  env.flushPass();
  assert.equal(env.doc.activeElement, emojiEl);

  const alt1Hidden = env.createEvent('keydown', emojiEl, { altKey: true, keyCode: 49, key: '1' });
  emojiEl.dispatchEvent(alt1Hidden);
  assert.equal(alt1Hidden.defaultPrevented, false);
  assert.equal(env.itemElements[0].clickCount, 0);
});

test('search matches a pinned label and its original preview without matching action text', () => {
  const env = createMockEnv([{ text: 'original', pinned: true }]);
  const row = env.itemElements[0];
  const label = env.doc.createElement('div');
  label.className = 'winv-preview-label';
  label.textContent = 'alias';
  row.appendChild(label);
  row.querySelector('button').textContent = 'Delete';
  env.runScript('{hidden:[],pinnedView:true,clipboardSearch:true,quickPaste:true}');
  env.flushPass();
  const input = env.header.querySelector('.winv-search-input');
  for (const [query, expected] of [['alias', true], ['original', true], ['Delete', false]]) {
    input.value = query;
    input.dispatchEvent(env.createEvent('input', input));
    assert.equal(row.hasAttribute('data-winv-index'), expected, query);
  }
});

test('disabling the mod removes its listener from a plain array without dropping other listeners', () => {
  const env = createMockEnv([{ text: 'first', pinned: true }]);
  const other = { onKeyEventNotified() {} };
  const listeners = [other];
  env.delegationModel.keyEventNotificationListeners = listeners;
  env.runScript('{hidden:[],pinnedView:true,clipboardSearch:true,quickPaste:true}');
  assert.equal(listeners.length, 2);
  env.runScript(kRestorePageConfig);
  assert.deepEqual(listeners, [other]);
});

test('unpinning a focused search result restores focus to a visible pinned row', () => {
  const env = createMockEnv([{ text: 'first', pinned: true }, { text: 'second', pinned: true }]);
  env.runScript('{hidden:[],pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}');
  env.flushPass();
  env.header.querySelector('.winv-pinned-action button').click();
  env.itemElements[0].focus();
  env.koItems[0].isPinned(false);
  env.flushPass();
  assert.equal(env.doc.activeElement === env.itemElements[1], true);
});

test('quick-paste ignores multi-digit Alt codes and resets on the next Alt press', () => {
  const env = createMockEnv([{ text: 'first', pinned: true }, { text: 'second', pinned: true }]);
  env.runScript('{hidden:[],pinnedView:true,clipboardSearch:true,quickPaste:true}');
  env.flushPass();
  const input = env.header.querySelector('.winv-search-input');
  function altDigits(codes) {
    for (const keyCode of codes) {
      input.dispatchEvent(env.createEvent('keydown', input, { keyCode, altKey: true }));
      input.dispatchEvent(env.createEvent('keyup', input, { keyCode, altKey: true }));
    }
    input.dispatchEvent(env.createEvent('keyup', input, { keyCode: 18, key: 'Alt' }));
  }
  altDigits([96, 97]);
  altDigits([97, 98]);
  altDigits([98, 98]);
  assert.deepEqual(env.itemElements.map((item) => item.clickCount), [0, 0]);
  altDigits([98]);
  assert.deepEqual(env.itemElements.map((item) => item.clickCount), [0, 1]);
});

test('kRestorePageConfig cleanly removes search box, badges, styles, listeners, and restores tabindex', () => {
  const env = createMockEnv([
    { text: 'one', pinned: false },
    { text: 'two', pinned: true },
  ]);
  env.runScript(
    '{hidden:["gif"],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  const input = env.header.querySelector('.winv-search-input');
  input.value = 'two';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), true);
  assert.equal(env.itemElements[1].getAttribute('data-winv-index'), '1');

  // Unload / restore
  const restoreStatus = env.runScript(kRestorePageConfig);
  assert.equal(restoreStatus, 'removed');
  assert.equal(env.win.__winvPanelTweaks, undefined);
  assert.equal(env.header.querySelector('.winv-search-wrap'), null);
  assert.equal(env.header.querySelector('.winv-pinned-action'), null);
  assert.equal(env.doc.getElementById('winv-panel-tweaks-pinned-style'), null);
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), false);
  assert.equal(env.itemElements[0].getAttribute('tabindex'), '0');
  assert.equal(env.itemElements[1].getAttribute('data-winv-index'), null);

  // Alt+1 listener was disposed
  const alt1 = env.createEvent('keydown', env.doc.body, { altKey: true, keyCode: 49, key: '1' });
  env.doc.body.dispatchEvent(alt1);
  assert.equal(alt1.defaultPrevented, false);
  assert.equal(env.itemElements[0].clickCount, 0);
});

test('fast typing + Enter / Alt+1 works synchronously without waiting for async pass', () => {
  const env = createMockEnv([
    { text: 'first alpha', pinned: false },
    { text: 'second beta', pinned: false },
    { text: 'third gamma', pinned: false },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  const input = env.header.querySelector('.winv-search-input');

  // Type "gamma" and IMMEDIATELY press Enter without flushPass()
  input.value = 'gamma';
  input.dispatchEvent(env.createEvent('input', input));
  const enterEvt = env.createEvent('keydown', input, { keyCode: 13, key: 'Enter' });
  input.dispatchEvent(enterEvt);
  assert.equal(enterEvt.defaultPrevented, true);
  assert.equal(env.itemElements[2].clickCount, 1);
  assert.equal(env.itemElements[0].clickCount, 0);

  // Type "beta" and IMMEDIATELY press Alt+1 without flushPass()
  input.value = 'beta';
  input.dispatchEvent(env.createEvent('input', input));
  const alt1 = env.createEvent('keydown', input, { altKey: true, keyCode: 49, key: '1' });
  input.dispatchEvent(alt1);
  assert.equal(alt1.defaultPrevented, true);
  assert.equal(env.itemElements[1].clickCount, 0);
  input.dispatchEvent(env.createEvent('keyup', input, { keyCode: 18, key: 'Alt' }));
  assert.equal(env.itemElements[1].clickCount, 1);

  // Clicking clear button restores all items synchronously and keeps focus on input
  const clearBtn = env.header.querySelector('.winv-search-clear');
  clearBtn.click();
  assert.equal(input.value, '');
  assert.equal(env.doc.activeElement, input);
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), false);
  assert.equal(env.itemElements[2].hasAttribute('data-winv-hidden'), false);
});

test('Shift+/ (?), slash inside input, and AltGr do not hijack shortcuts', () => {
  const env = createMockEnv([
    { text: 'alpha', pinned: false },
    { text: 'beta', pinned: false },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  const input = env.header.querySelector('.winv-search-input');
  env.itemElements[0].focus();

  // Shift+/ ('?') should NOT steal focus to search
  const questionMark = env.createEvent('keydown', env.itemElements[0], {
    shiftKey: true,
    keyCode: 191,
    key: '?',
  });
  env.itemElements[0].dispatchEvent(questionMark);
  assert.equal(questionMark.defaultPrevented, false);
  assert.equal(env.doc.activeElement, env.itemElements[0]);

  // '/' typed inside search input should NOT select/hijack the input
  input.focus();
  input.selected = false;
  const slashInInput = env.createEvent('keydown', input, { keyCode: 191, key: '/' });
  input.dispatchEvent(slashInInput);
  assert.equal(slashInInput.defaultPrevented, false);
  assert.equal(input.selected, false);

  // AltGr (ctrlKey + altKey + 1) should NOT trigger quick-paste
  const altGr1 = env.createEvent('keydown', input, {
    ctrlKey: true,
    altKey: true,
    keyCode: 49,
    key: '1',
  });
  input.dispatchEvent(altGr1);
  assert.equal(altGr1.defaultPrevented, false);
  assert.equal(env.itemElements[0].clickCount, 0);
});

test('focusSearch expires after 250ms and cancels immediately on mousedown or Tab', async () => {
  const env = createMockEnv([
    { text: 'alpha', pinned: false },
    { text: 'beta', pinned: true },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  const input = env.header.querySelector('.winv-search-input');

  // Open panel -> focusSearch is true, then wait >300ms -> focusSearch must clear to false
  env.runPanelOpen(false);
  env.flushPass();
  assert.equal(env.doc.activeElement, input);
  await new Promise((r) => setTimeout(r, 320));
  assert.equal(env.win.__winvPanelTweaks.focusSearch, false);

  // Focusing another element and running pass() later must NOT yank focus back to search
  env.itemElements[0].focus();
  env.flushPass();
  assert.equal(env.doc.activeElement, env.itemElements[0]);

  // mousedown outside searchInput immediately cancels focusSearch
  env.runPanelOpen(false);
  env.flushPass();
  assert.equal(env.win.__winvPanelTweaks.focusSearch, true);
  env.itemElements[0].dispatchEvent(env.createEvent('mousedown', env.itemElements[0]));
  assert.equal(env.win.__winvPanelTweaks.focusSearch, false);

  // Tab keydown immediately cancels focusSearch
  env.runPanelOpen(false);
  env.flushPass();
  assert.equal(env.win.__winvPanelTweaks.focusSearch, true);
  input.dispatchEvent(env.createEvent('keydown', input, { keyCode: 9, key: 'Tab' }));
  assert.equal(env.win.__winvPanelTweaks.focusSearch, false);
});

test('live settings toggles cleanly disable clipboardSearch or quickPaste without duplicating listeners', () => {
  const env = createMockEnv([
    { text: 'alpha', pinned: false },
    { text: 'beta', pinned: true },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  // Disable clipboardSearch while keeping pinnedView & quickPaste
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:false,quickPaste:true}'
  );
  env.flushPass();
  assert.equal(env.header.querySelector('.winv-search-wrap'), null);
  assert.equal(env.itemElements[0].getAttribute('data-winv-index'), '1');

  // Alt+1 should fire exactly once (no duplicated keydown listeners across re-runs)
  const alt1 = env.createEvent('keydown', env.doc.body, { altKey: true, keyCode: 49, key: '1' });
  env.doc.body.dispatchEvent(alt1);
  assert.equal(env.itemElements[0].clickCount, 0);
  env.doc.body.dispatchEvent(env.createEvent('keyup', env.doc.body, { keyCode: 18, key: 'Alt' }));
  assert.equal(env.itemElements[0].clickCount, 1);

  // Disable quickPaste while keeping clipboardSearch
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 49, modifierFlags: 64, isKeyDown: true }));
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:false}'
  );
  env.flushPass();
  assert.ok(env.header.querySelector('.winv-search-wrap'));
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 18, modifierFlags: 0, isKeyDown: false }));
  assert.equal(env.itemElements[0].clickCount, 1, 'disabled shortcut must discard a pending paste');
  assert.equal(env.itemElements[0].getAttribute('data-winv-index'), null);
  const alt1Off = env.createEvent('keydown', env.doc.body, { altKey: true, keyCode: 49, key: '1' });
  env.doc.body.dispatchEvent(alt1Off);
  assert.equal(alt1Off.defaultPrevented, false);
  assert.equal(env.itemElements[0].clickCount, 1);
});

test('DelegationModel keyEventNotificationListeners defers Alt+1..9 until Alt release, delegates search input, and restores cleanly', () => {
  const env = createMockEnv([
    { text: 'first item', pinned: false },
    { text: 'second item', pinned: true },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  // Alt+2 keydown queues paste without firing while Alt is still held
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 50, modifierFlags: 64, isKeyDown: true }));
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 50, modifierFlags: 64, isKeyDown: false }));
  assert.equal(env.itemElements[1].clickCount, 0);
  // Premature UnhandledKeyboardInput collapse must be suppressed
  assert.equal(env.stopRequests.length, 0);

  // Releasing Alt triggers paste cleanly (so Ctrl+V isn't turned into Ctrl+Alt+V)
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 18, modifierFlags: 0, isKeyDown: false }));
  assert.equal(env.itemElements[1].clickCount, 1);

  // Unhandled key still triggers keyNotificationStopRequested normally
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 65, modifierFlags: 0, isKeyDown: true }));
  assert.equal(env.stopRequests.length, 1);

  // Ctrl+F via DelegationModel focuses search input and starts native input delegation
  const input = env.header.querySelector('.winv-search-input');
  env.doc.activeElement = env.itemElements[0];
  env.boundOnKeyNotified(JSON.stringify({ virtualKey: 70, modifierFlags: 8, isKeyDown: true }));
  assert.equal(env.doc.activeElement, input);
  assert.equal(env.stopRequests.length, 1);
  assert.ok(env.delegationModel.htmlDelegationTarget);
  assert.equal(env.delegationModel.htmlDelegationTarget.htmlTextBox, input);
  assert.equal(env.delegationModel.isSearchBoxVisible(), true);
  assert.equal(env.delegationModel.isDelegationStartedExpectedState(), true);

  // Native delegation updating htmlTextBinding filters the list live
  env.delegationModel.htmlDelegationTarget.htmlTextBinding('second');
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), true);
  assert.equal(env.itemElements[1].hasAttribute('data-winv-hidden'), false);
  assert.equal(env.itemElements[1].getAttribute('data-winv-index'), '1');

  // Restore stops delegation, resets isSearchBoxVisible, removes listener, and deletes override
  env.runScript(kRestorePageConfig);
  assert.equal(env.delegationModel.keyEventNotificationListeners().length, 0);
  assert.equal(env.delegationModel.htmlDelegationTarget, null);
  assert.equal(env.delegationModel.isSearchBoxVisible(), false);
  assert.equal(Object.prototype.hasOwnProperty.call(env.delegationModel, 'keyNotificationStopRequested'), false);
});

test('v1.3.0 previewEditor coexistence: Search delegation and Alt+1..9 yield while editing a preview label', () => {
  const env = createMockEnv([
    { text: 'secret token', pinned: true },
    { text: 'second entry', pinned: false },
  ]);
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,itemScale:100,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}'
  );
  env.flushPass();

  const input = env.header.querySelector('.winv-search-input');
  const editorEl = env.doc.createElement('div');
  const editorInput = env.doc.createElement('input');
  editorEl.appendChild(editorInput);
  env.itemElements[0].appendChild(editorEl);
  editorInput.focus();

  // Simulate active v1.3.0 previewEditor session
  env.win.__winvPanelTweaks.previewEditor = {
    row: env.itemElements[0],
    element: editorEl,
    reattach: () => true,
    close: () => {
      env.win.__winvPanelTweaks.previewEditor = null;
    },
    checkPosition: () => {},
  };

  // pass() must NOT steal focus or start search delegation while previewEditor is active
  env.win.__winvPanelTweaks.focusSearch = true;
  env.flushPass();
  assert.equal(env.doc.activeElement, editorInput);

  // Alt+1 and Ctrl+F via DOM keydown and DelegationModel must NOT trigger while previewEditor is active
  const alt1 = env.createEvent('keydown', editorInput, { altKey: true, keyCode: 49, key: '1' });
  editorInput.dispatchEvent(alt1);
  assert.equal(alt1.defaultPrevented, false);
  assert.equal(env.itemElements[0].clickCount, 0);

  const ctrlF = env.createEvent('keydown', editorInput, { ctrlKey: true, keyCode: 70, key: 'f' });
  editorInput.dispatchEvent(ctrlF);
  assert.equal(ctrlF.defaultPrevented, false);
  assert.equal(env.doc.activeElement, editorInput);

  const dmListeners = env.delegationModel.keyEventNotificationListeners();
  assert.equal(dmListeners.length, 1);
  dmListeners[0].onKeyEventNotified({ virtualKey: 49, modifierFlags: 64, isKeyDown: true });
  dmListeners[0].onKeyEventNotified({ virtualKey: 18, modifierFlags: 0, isKeyDown: false });
  assert.equal(env.itemElements[0].clickCount, 0);
  assert.notEqual(env.doc.activeElement, input);
});

const ALL_TABS_HIDDEN =
  "{hidden:['recent','emoji','gif','kaomoji','symbol'],hideTabRow:true,keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}";
const SOME_TABS_HIDDEN =
  "{hidden:['gif','kaomoji'],hideTabRow:false,keepScale:false,contentWidth:360,contentHeight:368,pinnedView:true,pinnedButton:true,clipboardSearch:true,quickPaste:true}";

function rowHidden(env) {
  return env.navRow.hidden === true && env.navRow.hasAttribute('data-winv-hidden-row');
}

test('tab row hides with only Clipboard left and returns on a live settings change', () => {
  const env = createMockEnv([{ text: 'one' }, { text: 'two', pinned: true }]);
  assert.equal(env.runScript(ALL_TABS_HIDDEN), 'installed');
  assert.ok(rowHidden(env), 'row should be hidden while only Clipboard is left');
  const style = env.doc.getElementById('winv-panel-tweaks-style');
  assert.match(style.textContent, /\.expanded-view-navigation\[data-winv-hidden-row\]\{display:none!important\}/);
  for (const item of env.navItems) {
    const isClipboard = item.id() === 'clipboard';
    assert.equal(item.shouldBeHidden(), !isClipboard, `${item.id()} hidden state`);
  }

  // Re-enabling a tab in Windhawk re-runs the script without reopening.
  assert.equal(env.runScript(SOME_TABS_HIDDEN), 'installed');
  assert.equal(env.navRow.hidden, false);
  assert.equal(env.navRow.hasAttribute('data-winv-hidden-row'), false);
  assert.equal(env.navItems[0].shouldBeHidden(), false, 'recent restored');
  assert.doesNotMatch(env.doc.getElementById('winv-panel-tweaks-style').textContent, /expanded-view-navigation/);

  assert.equal(env.runScript(ALL_TABS_HIDDEN), 'installed');
  assert.ok(rowHidden(env));
  assert.equal(env.runScript(kRestorePageConfig), 'removed');
  assert.equal(env.navRow.hidden, false, 'disabling the mod shows the row');
  assert.equal(env.navRow.hasAttribute('data-winv-hidden-row'), false);
});

test('Win+. selecting the hidden Emoji view shows the row so Clipboard stays reachable', () => {
  const env = createMockEnv([{ text: 'one' }]);
  env.runScript(ALL_TABS_HIDDEN);
  assert.ok(rowHidden(env));
  const emoji = env.navItems.find((item) => item.id() === 'emoji');
  const clipboard = env.navItems.find((item) => item.id() === 'clipboard');
  clipboard.isSelected(false);
  emoji.isSelected(true);
  assert.equal(env.navRow.hidden, false, 'row shown on the emoji view');
  assert.equal(emoji.shouldBeHidden(), true, 'emoji tab itself stays hidden');
  emoji.isSelected(false);
  clipboard.isSelected(true);
  assert.ok(rowHidden(env), 'row hidden again on Clipboard');

  // The page rebuilds its tab list when it opens; the row follows the new items.
  const rebuilt = env.navItems.map((item) => ({
    id: env.win.ko.observable(item.id()),
    shouldBeHidden: env.win.ko.observable(false),
    isSelected: env.win.ko.observable(item.id() === 'emoji'),
  }));
  env.rootVm.navigationMenuViewModel.navigationMenuItems(rebuilt);
  assert.equal(env.navRow.hidden, false);
  rebuilt.find((item) => item.id() === 'emoji').isSelected(false);
  rebuilt.find((item) => item.id() === 'clipboard').isSelected(true);
  assert.ok(rowHidden(env));
});

test('hidden tab row keeps search, quick-paste and the pinned view working', () => {
  const env = createMockEnv([{ text: 'alpha' }, { text: 'beta', pinned: true }]);
  env.runScript(ALL_TABS_HIDDEN);
  env.flushPass();
  assert.ok(rowHidden(env));
  const input = env.header.querySelector('.winv-search-input');
  assert.ok(input, 'search box present');
  input.value = 'beta';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), true);
  assert.equal(env.itemElements[1].getAttribute('data-winv-index'), '1');

  input.value = '';
  input.dispatchEvent(env.createEvent('input', input));
  env.runPanelOpen(true);
  env.flushPass();
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), true, 'pinned view hides unpinned');
  assert.ok(rowHidden(env), 'row stays hidden in the pinned view');

  const alt1 = env.createEvent('keydown', env.doc.body, { altKey: true, keyCode: 49, key: '1' });
  env.doc.body.dispatchEvent(alt1);
  const altUp = env.createEvent('keyup', env.doc.body, { altKey: false, keyCode: 18, key: 'Alt' });
  env.doc.body.dispatchEvent(altUp);
  assert.equal(env.itemElements[1].clickCount, 1, 'Alt+1 pastes the first visible item');
});

for (const theme of ['Command', 'Compact', 'Terminal']) test(`${theme} with the tab row hidden: Win+. shows the row, Alt+1 and search work, disable cleans up`, () => {
  const THEMED_TABS_HIDDEN = ALL_TABS_HIDDEN.replace('quickPaste:true', `quickPaste:true,theme:'${theme.toLowerCase()}'`);
  const env = createMockEnv([{ text: 'alpha' }, { text: 'beta', pinned: true }]);
  assert.notEqual(THEMED_TABS_HIDDEN, ALL_TABS_HIDDEN, 'theme was not added to the config');
  env.win.addEventListener = () => {};
  env.win.removeEventListener = () => {};
  env.win.innerWidth = 360;
  env.win.innerHeight = 400;
  env.runScript(THEMED_TABS_HIDDEN);
  env.flushPass();
  assert.ok(rowHidden(env), 'row hidden under the theme');
  assert.ok(env.doc.body.classList.contains('winv-theme'), 'theme installed');
  assert.ok(env.doc.getElementById('winv-theme-style'), 'theme styles added');
  const emoji = env.navItems.find((item) => item.id() === 'emoji');
  const clipboard = env.navItems.find((item) => item.id() === 'clipboard');
  clipboard.isSelected(false);
  emoji.isSelected(true);
  assert.equal(env.navRow.hidden, false, 'Win+. Emoji view shows the row under the theme');
  emoji.isSelected(false);
  clipboard.isSelected(true);
  assert.ok(rowHidden(env));

  const input = env.header.querySelector('.winv-search-input');
  input.value = 'beta';
  input.dispatchEvent(env.createEvent('input', input));
  env.flushPass();
  assert.equal(env.itemElements[0].hasAttribute('data-winv-hidden'), true);
  assert.equal(env.itemElements[1].getAttribute('data-winv-index'), '1');
  env.doc.body.dispatchEvent(env.createEvent('keydown', env.doc.body, { altKey: true, keyCode: 49, key: '1' }));
  env.doc.body.dispatchEvent(env.createEvent('keyup', env.doc.body, { altKey: false, keyCode: 18, key: 'Alt' }));
  assert.equal(env.itemElements[1].clickCount, 1, 'Alt+1 pastes the first filtered item');

  assert.equal(env.runScript(kRestorePageConfig), 'removed');
  assert.equal(env.navRow.hidden, false, 'disable restores the row');
  assert.ok(!env.doc.body.classList.contains('winv-theme'), 'theme class left after disable');
  assert.ok(!env.doc.getElementById('winv-theme-style'), 'theme styles left after disable');
});

test('only the size provider override changes the scale, and it applies without a new size', () => {
  const env = createMockEnv([{ text: 'one' }]);
  const calls = [];
  const Provider = function () {};
  Provider.initialScalingInfo = { collapsedViewFactor: 1, expandedViewFactor: 1, viewWidthFactor: 1 };
  Provider.prototype.onContainerViewSizeInfoUpdated = function (info) {
    calls.push(info);
    this.scaling = {
      collapsedViewFactor: 1,
      expandedViewFactor: (info.totalViewHeight - info.collapsedViewHeight) / 360,
      viewWidthFactor: info.totalViewWidth / 360,
    };
  };
  Provider.prototype.scalingInfo = function () { return this.scaling; };
  Provider.prototype.referenceDimensions = function () {
    return { collapsedViewHeight: 0, expandedViewHeight: 360, totalViewWidth: 360 };
  };
  const provider = new Provider();
  provider.scaling = Provider.initialScalingInfo;
  env.rootVm.viewDimensionsProvider = provider;

  // The page got its size before the script ran: a tall, wide panel.
  provider.onContainerViewSizeInfoUpdated({ totalViewWidth: 540, totalViewHeight: 768, collapsedViewHeight: 0 });
  calls.length = 0;
  env.runScript(
    '{hidden:[],keepScale:true,contentWidth:360,contentHeight:368,maxItems:0,minItems:1,pinnedView:true,pinnedButton:true,clipboardSearch:false,quickPaste:true}'
  );
  assert.equal(calls.length, 1, 'override applied at once');
  assert.equal(provider.scalingInfo().expandedViewFactor, 368 / 360, 'normal content scale on first open');
  assert.equal(provider.scalingInfo().viewWidthFactor, 1);

  // Turning the override off gives back Windows' scale without a resize.
  env.runScript(
    '{hidden:[],keepScale:false,contentWidth:360,contentHeight:368,maxItems:0,minItems:1,pinnedView:true,pinnedButton:true,clipboardSearch:false,quickPaste:true}'
  );
  assert.equal(Object.prototype.hasOwnProperty.call(provider, 'onContainerViewSizeInfoUpdated'), false);
  assert.equal(provider.scalingInfo().expandedViewFactor, 768 / 360);
  assert.equal(provider.scalingInfo().viewWidthFactor, 1.5);
});

function createScalingProvider() {
  const calls = [];
  const Provider = function () {};
  Provider.initialScalingInfo = { collapsedViewFactor: 1, expandedViewFactor: 1, viewWidthFactor: 1 };
  Provider.prototype.onContainerViewSizeInfoUpdated = function (info) {
    calls.push(info);
    this.scaling = {
      collapsedViewFactor: 1,
      expandedViewFactor: (info.totalViewHeight - info.collapsedViewHeight) / 360,
      viewWidthFactor: info.totalViewWidth / 360,
    };
  };
  Provider.prototype.scalingInfo = function () { return this.scaling; };
  Provider.prototype.referenceDimensions = function () {
    return { collapsedViewHeight: 0, expandedViewHeight: 360, totalViewWidth: 360 };
  };
  const provider = new Provider();
  provider.scaling = Provider.initialScalingInfo;
  return { provider, calls };
}

const SCALE_CONFIG = (keepScale, maxItems) =>
  `{hidden:[],keepScale:${keepScale},contentWidth:360,contentHeight:368,maxItems:${maxItems},minItems:1,pinnedView:true,pinnedButton:false,clipboardSearch:false,quickPaste:false}`;

test('re-enabling the override uses the size Windows reported while it was off, not a stale one', () => {
  const env = createMockEnv([{ text: 'one' }]);
  env.win.addEventListener = () => {};
  env.win.removeEventListener = () => {};
  const { provider } = createScalingProvider();
  env.rootVm.viewDimensionsProvider = provider;

  env.runScript(SCALE_CONFIG(true, 0));
  provider.onContainerViewSizeInfoUpdated({ totalViewWidth: 540, totalViewHeight: 768, collapsedViewHeight: 0 });
  env.runScript(SCALE_CONFIG(false, 0));
  // While the override is off, Windows reports the default panel size.
  provider.onContainerViewSizeInfoUpdated({ totalViewWidth: 360, totalViewHeight: 368, collapsedViewHeight: 0 });
  // Fitting items with scaleContent on, before the next resize.
  env.runScript(SCALE_CONFIG(false, 8));
  assert.equal(provider.scalingInfo().expandedViewFactor, 368 / 360, 'scale follows the current 360 width');
  assert.equal(provider.scalingInfo().viewWidthFactor, 1);
});

test('a new size provider gets its own size, not the previous provider\'s', () => {
  const env = createMockEnv([{ text: 'one' }]);
  const first = createScalingProvider().provider;
  env.rootVm.viewDimensionsProvider = first;
  env.runScript(SCALE_CONFIG(true, 0));
  first.onContainerViewSizeInfoUpdated({ totalViewWidth: 540, totalViewHeight: 768, collapsedViewHeight: 0 });

  // The page was rebuilt with a new provider that already has a 720 x 368 size.
  const { provider: second, calls } = createScalingProvider();
  second.onContainerViewSizeInfoUpdated({ totalViewWidth: 720, totalViewHeight: 368, collapsedViewHeight: 0 });
  calls.length = 0;
  env.win.addEventListener = () => {};
  env.win.removeEventListener = () => {};
  env.rootVm.viewDimensionsProvider = second;
  // Fitted items with scaleContent on: the scale follows the new 720 width.
  env.runScript(SCALE_CONFIG(false, 8));
  assert.equal(calls.length, 1);
  assert.equal(second.scalingInfo().expandedViewFactor, (368 * 2) / 360, 'width comes from the new provider');
  assert.equal(second.scalingInfo().viewWidthFactor, 2);
  assert.equal(Object.prototype.hasOwnProperty.call(first, 'onContainerViewSizeInfoUpdated'), false,
    'old provider is unwrapped');
});

const kKeepOpenConfig =
  '{hidden:[],pinnedView:true,clipboardSearch:true,quickPaste:true,keepOpen:true}';

test('kept open: choosing a clip gives up the search delegation before the paste', () => {
  for (const choose of ['mousedown', 'enter', 'quick']) {
    const env = createMockEnv([{ text: 'alpha', pinned: false }, { text: 'beta', pinned: false }]);
    env.runScript(kKeepOpenConfig);
    env.flushPass();
    const input = env.header.querySelector('.winv-search-input');
    input.focus();
    input.dispatchEvent(env.createEvent('focus', input));
    assert.equal(env.delegationModel._delegationStarted, true);

    const row = env.itemElements[0];
    if (choose === 'mousedown') row.dispatchEvent(env.createEvent('mousedown', row));
    if (choose === 'enter') input.dispatchEvent(env.createEvent('keydown', input, { keyCode: 13, key: 'Enter' }));
    if (choose === 'quick') row.click();
    assert.equal(env.delegationModel._delegationStarted, false, choose);
    env.flushPass();
    assert.equal(env.delegationModel._delegationStarted, false, `${choose}: not restarted`);
  }
});

test('the search delegation is left alone when the panel closes after a paste', () => {
  const env = createMockEnv([{ text: 'alpha', pinned: false }]);
  env.runScript('{hidden:[],pinnedView:true,clipboardSearch:true,quickPaste:true}');
  env.flushPass();
  const input = env.header.querySelector('.winv-search-input');
  input.dispatchEvent(env.createEvent('focus', input));
  env.itemElements[0].dispatchEvent(env.createEvent('mousedown', env.itemElements[0]));
  assert.equal(env.delegationModel._delegationStarted, true);
});

test('the page reports its mouse presses only while the mod asks, and stops on disable', () => {
  const env = createMockEnv([{ text: 'alpha', pinned: false }]);
  const presses = [];
  const types = [];
  env.win.addEventListener = (type, fn) => {
    if (type === 'mousedown') presses.push(fn);
    types.push(type);
  };
  env.win.removeEventListener = (type, fn) => {
    const i = presses.indexOf(fn);
    if (type === 'mousedown' && i >= 0) presses.splice(i, 1);
  };
  const ops = (frame) =>
    JSON.parse(decodeURIComponent(frame.src.split('preview:')[1]));
  const config = "{hidden:[],pinnedView:true,quickPaste:true,labelToken:'token',reportPresses:true}";

  env.runScript(config);
  const frame = env.doc.body.querySelector('.winv-press-frame');
  assert.equal(ops(frame).op, 'presses');
  assert.deepEqual(types, ['pointerdown', 'mousedown']);
  presses.forEach((fn) => fn());
  assert.equal(ops(frame).op, 'press');
  assert.equal(ops(frame).token, 'token');

  env.runScript(config);
  assert.equal(presses.length, 1, 'applying again keeps one listener');
  env.runScript(kRestorePageConfig);
  assert.equal(presses.length, 0);
  assert.equal(env.doc.body.querySelector('.winv-press-frame'), null);

  // Without the bridge token, as on an unknown page, nothing is reported.
  env.runScript('{hidden:[],pinnedView:true,quickPaste:true,reportPresses:true}');
  assert.equal(presses.length, 0);
});

test('kept open: a press on a row control that pastes nothing leaves the search box alone', () => {
  const env = createMockEnv([{ text: 'alpha', pinned: false }]);
  env.runScript(kKeepOpenConfig);
  env.flushPass();
  const input = env.header.querySelector('.winv-search-input');
  const row = env.itemElements[0];
  const control = row.querySelector('button');
  const search = () => {
    input.focus();
    input.dispatchEvent(env.createEvent('focus', input));
    assert.equal(env.delegationModel._delegationStarted, true);
  };
  const press = (type, target, props) => {
    target.dispatchEvent(env.createEvent(type, target, props));
    return env.delegationModel._delegationStarted;
  };

  search();
  assert.equal(press('mousedown', control), true, 'a row button');
  assert.equal(press('keydown', control, { keyCode: 13, key: 'Enter' }), true, 'Enter on it');
  assert.equal(press('mousedown', row, { button: 2 }), true, 'a right press on the row');

  const editor = env.doc.createElement('div');
  editor.className = 'winv-preview-editor';
  row.appendChild(editor);
  assert.equal(press('mousedown', editor), true, 'the label editor');

  // "Paste as Text" in the row's menu does paste.
  const cell = env.doc.createElement('div');
  cell.className = 'clipboard-history-items-list-item-action';
  row.appendChild(cell);
  env.win.ko.dataFor = ((dataFor) => (el) => (el === cell ? { id: 6 } : dataFor(el)))(env.win.ko.dataFor);
  assert.equal(press('click', cell), false, 'Paste as Text');
});
