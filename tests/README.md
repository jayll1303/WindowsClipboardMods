# Clipboard scaling tests

Run from the repository root on Windows 11 with Windhawk installed:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1
```

No npm packages are required. The runner uses Windhawk's bundled compiler and
Windows' legacy EdgeHTML WebView, the same rendering engine as the Win+V panel.
It reads the clipboard panel's installed `app.appx` for its real CSS, Knockout
and `ViewDimensionsProvider`. These Microsoft assets are not copied into git.
If the package layout changes, extraction fails rather than using fallback CSS.

`-Compiler`, `-Package` and `-Source` can override the detected paths. Results,
the generated HTML fixture and a screenshot are saved in a unique directory
under `%LOCALAPPDATA%\Temp\opencode`. The runner closes its own WebView process.
It never accesses clipboard content, installs hooks, or changes Windhawk state.

## Coverage

- 71 native settings cases include the production C++ source with in-memory
  settings. They check input limits/defaults, `scaleContent` to `keepScale`
  mapping, and independence of panel dimensions and item size. The resulting
  production configurations feed the browser tests.
- 120 render combinations cover six panel sizes, panel scaling on/off,
  collapsed-view heights of 0 and 24, and item sizes of 50/75/100/150/200%.
- Ten additional render tests check the native baseline, repeat installs,
  live changes to either setting, width-only changes, newly rendered rows,
  resetting to 100%, and disabling the mod.
- Assertions measure card dimensions, rendered glyphs, line spacing and action
  button height. They also check that item scaling leaves card width, the
  header and emoji unchanged. Text is synthetic.

EdgeHTML can return inherited defaults from `getComputedStyle().fontSize` for
`calc(var(...))` while rendering correctly. Tests therefore use text ranges to
measure rendered glyphs and line spacing. The fixture baseline is checked
against fixed-pixel text rendered in the same element context.

## Expected interaction

`Clipboard item size` is a multiplier on the existing panel content scale:

| Scale content with the panel | Clipboard item size | Expected behavior |
| --- | --- | --- |
| Off | 100% | Resizing the panel keeps clipboard items at their normal size. |
| Off | 75% | Items remain at 75% of normal size when the panel is resized. |
| On | 100% | Items follow Windows' panel content scale. |
| On | 75% | Items use 75% of Windows' panel content scale. |

The card width follows the panel width in all cases. Panel height percentage
is not exactly the content scale: the native 32-DIP title row and collapsed
area must be excluded before computing that scale.

These tests exercise production settings/script and real EdgeHTML layout on
synthetic DOM. They do not inject into TextInputHost, test native panel hooks,
exercise actual paste/delete operations, or test private browser clipboard
history. Those behaviors still require live Windhawk testing.
