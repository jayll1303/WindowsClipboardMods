/* global ko, TestViewDimensionsProvider, scalingAssets */
// Uses the complete mod script and Windows' own CSS/size provider. The only
// fixture code is synthetic DOM, native size notifications and the test runner.
window.runScalingTests = function () {
  'use strict';
  var tests = [], samples = [], errors = [];
  window.addEventListener('error', function (event) { errors.push(event.message); });

  var provider = new TestViewDimensionsProvider(ko.observable(false));
  ko.applyBindings({
    navigationMenuViewModel: { navigationMenuItems: ko.observableArray([]) },
    viewDimensionsProvider: provider
  }, document.getElementById('navigation-menu-container'));

  function assert(value, message) {
    if (!value) throw new Error(message);
  }
  function near(actual, expected, label) {
    assert(isFinite(actual) && Math.abs(actual - expected) < 0.12,
      label + ': expected ' + expected + ', got ' + actual);
  }
  function test(name, callback) {
    try { callback(); tests.push({ name: name, passed: true }); }
    catch (error) { tests.push({ name: name, passed: false, error: String(error.message || error) }); }
  }
  function script(config) {
    return window.eval(scalingAssets.script.replace('%CONFIG%', JSON.stringify(config)));
  }
  // A panel is [width %, maximum visible items, rendered height %].
  function config(panel, scaleContent, itemScale) {
    var entry = scalingAssets.configs.filter(function (entry) {
      return entry.width === panel[0] && entry.maxItems === panel[1] && entry.height === panel[2] &&
        entry.scaleContent === scaleContent && entry.itemScale === itemScale;
    })[0];
    assert(entry, 'missing config from native LoadSettings tests');
    return entry.config;
  }
  function notify(width, height, collapsed) {
    document.getElementById('panel').style.width = (360 * width / 100) + 'px';
    var info = {
      totalViewWidth: 360 * width / 100,
      totalViewHeight: 400 * height / 100 - 32,
      collapsedViewHeight: collapsed || 0
    };
    var before = JSON.stringify(info);
    provider.onContainerViewSizeInfoUpdated(info);
    assert(JSON.stringify(info) === before, 'native size notification was mutated');
    return syncCss();
  }
  // The page publishes its scale as a CSS variable; do the same here.
  function syncCss() {
    var factor = provider.scalingInfo().expandedViewFactor;
    document.getElementById('viewmodel-css-variables').textContent =
      ':root{--expanded-view-scale-ratio:' + factor + ';--debug-text-scale-factor:1}';
    return factor;
  }
  function apply(panel, scaleContent, itemScale, collapsed) {
    var status = script(config(panel, scaleContent, itemScale));
    assert(status === 'installed' || status === 'removed',
      'mod did not install against the fixture');
    return notify(panel[0], panel[2], collapsed);
  }
  // Fitting items sets the height, so the page scales with width only.
  function expectedFactor(panel, scaleContent, collapsed) {
    var reference = provider.referenceDimensions().expandedViewHeight;
    if ((panel[0] !== 100 || panel[1]) && !scaleContent) return 368 / reference;
    if (panel[1]) return 368 * panel[0] / 100 / reference;
    return (400 * panel[2] / 100 - 32 - collapsed) / reference;
  }
  var DEFAULT = [100, 0, 100], WIDE = [150, 0, 100], FITTED = [150, 8, 150], TALL = [150, 12, 200];
  function metrics() {
    // EdgeHTML's computed fontSize/lineHeight can report inherited defaults for
    // calc(var(...)) even when the rendered text scales. Measure actual glyph
    // boxes and the distance between two explicit lines instead.
    function glyph(id) {
      var range = document.createRange();
      range.selectNodeContents(document.getElementById(id));
      return range.getBoundingClientRect();
    }
    var row = document.getElementById('card').getBoundingClientRect();
    return {
      width: row.width, height: row.height,
      font: glyph('text-sample').height,
      line: glyph('text-second').top - glyph('text-sample').top,
      more: glyph('more').height, secondary: glyph('paste').height,
      button: document.getElementById('more-button').getBoundingClientRect().height,
      emoji: glyph('emoji-sample').height, header: glyph('header-sample').height
    };
  }
  function referenceGlyphHeight(id, pixels) {
    var original = document.getElementById(id);
    var element = original.cloneNode(true);
    element.removeAttribute('id');
    element.style.fontSize = pixels + 'px';
    original.parentNode.appendChild(element);
    try {
      var range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect().height;
    } finally { element.parentNode.removeChild(element); }
  }
  function scaled(actual, baseline, factor) {
    ['height', 'font', 'line', 'more', 'secondary', 'button'].forEach(function (key) {
      assert(baseline[key] > 0, key + ' baseline is not measurable');
      near(actual[key], baseline[key] * factor, key);
    });
    near(actual.width, baseline.width, 'card width must not change with item scale');
    near(actual.emoji, baseline.emoji, 'emoji must not change with item scale');
    near(actual.header, baseline.header, 'header must not change with item scale');
  }
  function reset() { script(scalingAssets.restore); }

  test('fixture uses EdgeHTML and the Windows clipboard CSS', function () {
    assert(/Edge\//.test(navigator.userAgent), 'tests must run in legacy EdgeHTML');
    apply(DEFAULT, false, 100);
    var m = metrics(), factor = provider.scalingInfo().expandedViewFactor;
    near(m.height / factor, 78, 'native card height');
    near(m.font, referenceGlyphHeight('text-sample', 14 * factor), 'native text size');
    near(m.more, referenceGlyphHeight('more', 12 * factor), 'native primary action icon size');
    near(m.secondary, referenceGlyphHeight('paste', 16 * factor), 'native secondary action icon size');
    assert(m.width > 100, 'clipboard card has no layout');
  });

  var panels = [DEFAULT, [100, 8, 150], WIDE, FITTED, TALL, [50, 0, 75]];
  panels.forEach(function (panel) {
    [false, true].forEach(function (scaleContent) {
      [0, 24].forEach(function (collapsed) {
        [50, 75, 100, 150, 200].forEach(function (itemScale) {
          var name = 'panel=' + panel[0] + '% items=' + panel[1] + ' height=' + panel[2] + '% content=' + scaleContent +
            ' collapsed=' + collapsed + ' item=' + itemScale + '%';
          test(name, function () {
            reset();
            var nativeFactor = apply(panel, scaleContent, 100, collapsed);
            var baseline = metrics();
            var itemFactor = apply(panel, scaleContent, itemScale, collapsed);
            near(nativeFactor, expectedFactor(panel, scaleContent, collapsed), 'native panel scale');
            near(itemFactor, nativeFactor, 'item setting must not alter panel scale');
            var measured = metrics();
            scaled(measured, baseline, itemScale / 100);
            if (panel === TALL && collapsed === 0 &&
                (itemScale === 75 || itemScale === 100 || itemScale === 150)) {
              samples.push({ scaleContent: scaleContent, itemScale: itemScale,
                cardWidth: measured.width, cardHeight: measured.height, textGlyphHeight: measured.font });
            }
          });
        });
      });
    });
  });

  test('repeated install does not compound the item scale or duplicate styles', function () {
    reset();
    apply(TALL, true, 75);
    var baseline = metrics();
    for (var i = 0; i < 5; i++) apply(TALL, true, 75);
    scaled(metrics(), baseline, 1);
    assert(document.querySelectorAll('#winv-panel-tweaks-item-scale-style').length === 1,
      'item scale stylesheet was duplicated');
  });

  test('toggling panel scaling off, on and off restores the initial item size', function () {
    reset();
    var offFactor = apply(TALL, false, 75);
    var off = metrics();
    var onFactor = apply(TALL, true, 75);
    var on = metrics();
    near(on.height, off.height * onFactor / offFactor, 'panel scale must apply once');
    near(on.width, off.width, 'panel toggle must not change card width');
    apply(TALL, false, 75);
    scaled(metrics(), off, 1);
  });

  test('changing the Windows panel height updates the item baseline without reinstalling', function () {
    reset();
    var firstFactor = apply(WIDE, true, 75);
    var first = metrics();
    var secondFactor = notify(150, 200, 0);
    var second = metrics();
    near(second.height, first.height * secondFactor / firstFactor, 'updated item height');
    near(second.font, first.font * secondFactor / firstFactor, 'updated item font');
    near(second.width, first.width, 'width must remain fixed');
  });

  test('panel height changes do not affect items while panel scaling is off', function () {
    reset();
    apply(FITTED, false, 75);
    var first = metrics();
    notify(150, 200, 0);
    scaled(metrics(), first, 1);
  });

  test('a fitted panel height does not scale items while panel scaling is on', function () {
    reset();
    apply(FITTED, true, 75);
    var first = metrics();
    notify(150, 200, 0);
    scaled(metrics(), first, 1);
  });

  test('changing width changes available card width without changing item scale', function () {
    reset();
    apply([100, 8, 150], false, 75);
    var first = metrics();
    apply(FITTED, false, 75);
    var second = metrics();
    assert(second.width > first.width, 'card did not use the wider panel');
    near(second.height, first.height, 'width-only change must not change height');
    near(second.font, first.font, 'width-only change must not change text');
  });

  test('resetting item size to 100% removes its CSS and keeps panel scaling', function () {
    reset();
    apply(TALL, true, 100);
    var baseline = metrics();
    apply(TALL, true, 50);
    apply(TALL, true, 200);
    apply(TALL, true, 100);
    scaled(metrics(), baseline, 1);
    assert(!document.getElementById('winv-panel-tweaks-item-scale-style'),
      '100% left behind an item scale override');
  });

  test('newly rendered clipboard rows inherit the configured item scale', function () {
    reset();
    apply(FITTED, false, 75);
    var original = document.getElementById('card');
    var clone = original.cloneNode(true);
    clone.id = 'new-card';
    original.parentNode.appendChild(clone);
    try {
      near(clone.getBoundingClientRect().height, original.getBoundingClientRect().height,
        'new clipboard row height');
      var range = document.createRange();
      range.selectNodeContents(clone.querySelector('#text-sample'));
      near(range.getBoundingClientRect().height, metrics().font, 'new clipboard row text size');
    } finally { clone.parentNode.removeChild(clone); }
  });

  test('returning to the default panel size removes the size-provider override', function () {
    reset();
    apply(TALL, false, 75);
    apply(DEFAULT, false, 75);
    assert(!Object.prototype.hasOwnProperty.call(provider, 'onContainerViewSizeInfoUpdated'),
      'size-provider override remained at default panel size');
  });

  test('disabling the mod restores Windows scale and removes all mod state', function () {
    reset();
    notify(150, 200, 0);
    var baseline = metrics();
    apply(TALL, false, 75);
    assert(script(scalingAssets.restore) === 'removed', 'restore did not finish');
    notify(150, 200, 0);
    scaled(metrics(), baseline, 1);
    assert(!window.__winvPanelTweaks, 'mod state remained after restore');
    assert(!document.getElementById('winv-panel-tweaks-item-scale-style'), 'custom scale CSS remained');
    assert(!Object.prototype.hasOwnProperty.call(provider, 'onContainerViewSizeInfoUpdated'),
      'native size handler was not restored');
  });

  test('the first open already has the normal scale when the page got its size first', function () {
    reset();
    apply(TALL, false, 75);
    var expected = metrics();
    reset();
    // Windows reported the tall, wide panel before the script was injected.
    notify(150, 200, 0);
    script(config(TALL, false, 75));
    near(syncCss(), 368 / provider.referenceDimensions().expandedViewHeight, 'first-open scale');
    scaled(metrics(), expected, 1);
  });

  test('changing scaling settings applies at once without a new panel size', function () {
    reset();
    apply(TALL, false, 75);
    script(config(TALL, true, 75));
    near(syncCss(), 368 * 1.5 / provider.referenceDimensions().expandedViewHeight, 'scale follows width');
    script(config(DEFAULT, false, 75));
    near(syncCss(), (800 - 32) / provider.referenceDimensions().expandedViewHeight, 'Windows scale restored');
  });

  test('with only Clipboard left the tab row is removed without leaving a gap', function () {
    reset();
    var row = document.getElementById('navigation-row');
    var panel = document.getElementById('panel');
    var base = config(DEFAULT, false, 100);
    script(base);
    var top = panel.getBoundingClientRect().top;
    var rowHeight = row.getBoundingClientRect().height;
    assert(rowHeight > 0, 'fixture row has no height');
    var only = JSON.parse(JSON.stringify(base));
    only.hidden = ['recent', 'emoji', 'gif', 'kaomoji', 'symbol'];
    only.hideTabRow = true;
    script(only);
    assert(row.hidden && row.getBoundingClientRect().height === 0, 'row still occupies space');
    near(panel.getBoundingClientRect().top, top - rowHeight, 'content did not move up');
    script(base);
    assert(!row.hidden, 'row not restored by a live settings change');
    near(panel.getBoundingClientRect().top, top, 'content did not move back');
  });

  // The same panels with each theme: a theme adds only its name to
  // the configuration, so Windows' scale and the mod's overrides stay as they are.
  ['Command', 'Compact', 'Terminal'].forEach(function (name) {
    function themed(panel, scaleContent, itemScale) {
      return Object.assign(JSON.parse(JSON.stringify(config(panel, scaleContent, itemScale))), { theme: name.toLowerCase() });
    }
    test(name + ' keeps the scale for the default, wider and fitted panels with and without content scaling', function () {
      [DEFAULT, WIDE, FITTED, TALL].forEach(function (panel) {
        [false, true].forEach(function (scaleContent) {
          reset();
          var status = script(themed(panel, scaleContent, 100));
          assert(status === 'installed' && document.body.classList.contains('winv-theme'), name + ' did not install');
          near(notify(panel[0], panel[2], 0), expectedFactor(panel, scaleContent, 0),
            name + ' scale for ' + panel.join('/') + (scaleContent ? ' with' : ' without') + ' content scaling');
          // A settings change while the panel is open keeps the rule.
          script(themed(panel, !scaleContent, 100));
          near(syncCss(), expectedFactor(panel, !scaleContent, 0), name + ' scale after a live change for ' + panel.join('/'));
        });
      });
      reset();
      assert(!document.body.classList.contains('winv-theme'), name + ' survived disable');
      near(notify(100, 100, 0), expectedFactor(DEFAULT, false, 0), 'Windows scale not restored after ' + name);
    });

    test(name + ' with only Clipboard left removes the tab row without a gap and brings it back', function () {
      reset();
      var row = document.getElementById('navigation-row');
      var panel = document.getElementById('panel');
      var base = themed(DEFAULT, false, 100);
      script(base);
      var top = panel.getBoundingClientRect().top, rowHeight = row.getBoundingClientRect().height;
      assert(rowHeight > 0, 'fixture row has no height under ' + name);
      var only = JSON.parse(JSON.stringify(base));
      only.hidden = ['recent', 'emoji', 'gif', 'kaomoji', 'symbol'];
      only.hideTabRow = true;
      script(only);
      assert(row.hidden && row.getBoundingClientRect().height === 0, 'row still occupies space under ' + name);
      near(panel.getBoundingClientRect().top, top - rowHeight, 'content did not move up under ' + name);
      script(base);
      assert(!row.hidden, 'row not restored under ' + name);
      near(panel.getBoundingClientRect().top, top, 'content did not move back under ' + name);
      reset();
    });
  });

  reset();
  apply(FITTED, false, 75);
  var passed = tests.filter(function (entry) { return entry.passed; }).length;
  document.getElementById('summary').textContent = passed + '/' + tests.length + ' passed';
  return { engine: navigator.userAgent, tests: tests, samples: samples,
    passed: passed, failed: tests.length - passed, errors: errors };
};
