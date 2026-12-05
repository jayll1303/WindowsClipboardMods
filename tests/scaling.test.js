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
  function config(width, height, scaleContent, itemScale) {
    var entry = scalingAssets.configs.filter(function (entry) {
      return entry.width === width && entry.height === height &&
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
    var factor = provider.scalingInfo().expandedViewFactor;
    document.getElementById('viewmodel-css-variables').textContent =
      ':root{--expanded-view-scale-ratio:' + factor + ';--debug-text-scale-factor:1}';
    return factor;
  }
  function apply(width, height, scaleContent, itemScale, collapsed) {
    var status = script(config(width, height, scaleContent, itemScale));
    assert(status === 'installed' || status === 'removed',
      'mod did not install against the fixture');
    return notify(width, height, collapsed);
  }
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
    apply(100, 100, false, 100);
    var m = metrics(), factor = provider.scalingInfo().expandedViewFactor;
    near(m.height / factor, 78, 'native card height');
    near(m.font, referenceGlyphHeight('text-sample', 14 * factor), 'native text size');
    near(m.more, referenceGlyphHeight('more', 12 * factor), 'native primary action icon size');
    near(m.secondary, referenceGlyphHeight('paste', 16 * factor), 'native secondary action icon size');
    assert(m.width > 100, 'clipboard card has no layout');
  });

  var panels = [[100, 100], [100, 150], [150, 100], [150, 150], [150, 200], [50, 75]];
  panels.forEach(function (panel) {
    [false, true].forEach(function (scaleContent) {
      [0, 24].forEach(function (collapsed) {
        [50, 75, 100, 150, 200].forEach(function (itemScale) {
          var name = 'panel=' + panel.join('x') + '% content=' + scaleContent +
            ' collapsed=' + collapsed + ' item=' + itemScale + '%';
          test(name, function () {
            reset();
            var nativeFactor = apply(panel[0], panel[1], scaleContent, 100, collapsed);
            var baseline = metrics();
            var itemFactor = apply(panel[0], panel[1], scaleContent, itemScale, collapsed);
            var expectedFactor = ((panel[0] !== 100 || panel[1] !== 100) && !scaleContent ?
              368 : 400 * panel[1] / 100 - 32 - collapsed) /
              provider.referenceDimensions().expandedViewHeight;
            near(nativeFactor, expectedFactor, 'native panel scale');
            near(itemFactor, nativeFactor, 'item setting must not alter panel scale');
            var measured = metrics();
            scaled(measured, baseline, itemScale / 100);
            if (panel[0] === 150 && panel[1] === 200 && collapsed === 0 &&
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
    apply(150, 200, true, 75);
    var baseline = metrics();
    for (var i = 0; i < 5; i++) apply(150, 200, true, 75);
    scaled(metrics(), baseline, 1);
    assert(document.querySelectorAll('#winv-panel-tweaks-item-scale-style').length === 1,
      'item scale stylesheet was duplicated');
  });

  test('toggling panel scaling off, on and off restores the initial item size', function () {
    reset();
    var offFactor = apply(150, 200, false, 75);
    var off = metrics();
    var onFactor = apply(150, 200, true, 75);
    var on = metrics();
    near(on.height, off.height * onFactor / offFactor, 'panel scale must apply once');
    near(on.width, off.width, 'panel toggle must not change card width');
    apply(150, 200, false, 75);
    scaled(metrics(), off, 1);
  });

  test('changing panel height updates the item baseline without reinstalling', function () {
    reset();
    var firstFactor = apply(150, 150, true, 75);
    var first = metrics();
    var secondFactor = notify(150, 200, 0);
    var second = metrics();
    near(second.height, first.height * secondFactor / firstFactor, 'updated item height');
    near(second.font, first.font * secondFactor / firstFactor, 'updated item font');
    near(second.width, first.width, 'width must remain fixed');
  });

  test('panel height changes do not affect items while panel scaling is off', function () {
    reset();
    apply(150, 150, false, 75);
    var first = metrics();
    notify(150, 200, 0);
    scaled(metrics(), first, 1);
  });

  test('changing width changes available card width without changing item scale', function () {
    reset();
    apply(100, 150, false, 75);
    var first = metrics();
    apply(150, 150, false, 75);
    var second = metrics();
    assert(second.width > first.width, 'card did not use the wider panel');
    near(second.height, first.height, 'width-only change must not change height');
    near(second.font, first.font, 'width-only change must not change text');
  });

  test('resetting item size to 100% removes its CSS and keeps panel scaling', function () {
    reset();
    apply(150, 200, true, 100);
    var baseline = metrics();
    apply(150, 200, true, 50);
    apply(150, 200, true, 200);
    apply(150, 200, true, 100);
    scaled(metrics(), baseline, 1);
    assert(!document.getElementById('winv-panel-tweaks-item-scale-style'),
      '100% left behind an item scale override');
  });

  test('newly rendered clipboard rows inherit the configured item scale', function () {
    reset();
    apply(150, 150, false, 75);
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
    apply(150, 200, false, 75);
    apply(100, 100, false, 75);
    assert(!Object.prototype.hasOwnProperty.call(provider, 'onContainerViewSizeInfoUpdated'),
      'size-provider override remained at default panel size');
  });

  test('disabling the mod restores Windows scale and removes all mod state', function () {
    reset();
    notify(150, 200, 0);
    var baseline = metrics();
    apply(150, 200, false, 75);
    assert(script(scalingAssets.restore) === 'removed', 'restore did not finish');
    notify(150, 200, 0);
    scaled(metrics(), baseline, 1);
    assert(!window.__winvPanelTweaks, 'mod state remained after restore');
    assert(!document.getElementById('winv-panel-tweaks-item-scale-style'), 'custom scale CSS remained');
    assert(!Object.prototype.hasOwnProperty.call(provider, 'onContainerViewSizeInfoUpdated'),
      'native size handler was not restored');
  });

  reset();
  apply(150, 150, false, 75);
  var passed = tests.filter(function (entry) { return entry.passed; }).length;
  document.getElementById('summary').textContent = passed + '/' + tests.length + ' passed';
  return { engine: navigator.userAgent, tests: tests, samples: samples,
    passed: passed, failed: tests.length - passed, errors: errors };
};
