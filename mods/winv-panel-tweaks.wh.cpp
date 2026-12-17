// ==WindhawkMod==
// @id              winv-panel-tweaks
// @name            Win+V Panel Tweaks
// @description     Theme and resize the Win+V panel, scale clipboard items, search clipboard history, quick-paste with Alt+1-9, label pinned previews, show pinned items, and optionally include browser copies excluded from local history
// @version         1.5.0
// @author          jayll1303
// @github          https://github.com/jayll1303
// @license         MIT
// @include         TextInputHost.exe
// @include         windhawk.exe
// @include         chrome.exe
// @include         msedge.exe
// @compilerOptions -lole32 -loleaut32 -lruntimeobject -lshcore -lshell32 -ladvapi32
// ==/WindhawkMod==

// ==WindhawkModReadme==
/*
# Win+V Panel Tweaks

The Win+V clipboard panel and the Win+. emoji panel are the same panel, with
tabs for Most recently used, Emoji, GIF, Kaomoji, Symbols and Clipboard. This
mod makes the panel bigger or smaller, hides the tabs you turn off, scales
clipboard items, labels pinned previews, and adds keyboard-first clipboard
filtering, Alt+1-9 quick-paste, and a pinned-only view.

![A taller Win+V panel showing more clipboard entries, with only the Clipboard tab left](https://raw.githubusercontent.com/jayll1303/WindowsClipboardMods/main/images/winv-panel-tweaks-taller-clipboard-only.png)

## Clipboard themes

Choose **Clipboard theme** in Windhawk settings. **Windows default** leaves
the panel styling alone. A theme changes how the panel looks and how clips
are laid out, not what it can do: Windows' tabs (Emoji, GIF, Symbols and the
rest) stay in the theme's colors, and the tabs you hide stay hidden. The
"Emoji and more" title row is hidden; Escape closes the panel. The clipboard
header becomes a search bar with a menu button and **All** and **Pinned**
tabs, and each clip shows an icon for its type (image, link, labeled pin,
command, color, email or text). Hex colors such as `#E97752` show a swatch.
Pin and the "..." menu appear on hover or keyboard focus. Panel size, clip
size, pinned labels, the pinned view shortcut, search and quick-paste work
the same with every theme.
Themes also show what Windows keeps but its rows hide: the name of a
copied file and the file name and site of an image copied from a browser.
These are read inside the panel and never leave it; protected and labeled
clips are skipped.

- Command, OLED, Terminal, Liquid Glass and Compact show one line per clip.
  Command and Terminal add key hints at the bottom. Compact fits the most
  rows.
- Paper and Neo Brutalism use a two-column grid of cards. Shelf scrolls a
  row of tall cards. Use the arrow keys on a focused card.
- Studio shows the list with a preview of the selected clip, its size and
  Pin and Paste buttons. Studio opens 180% wide and Shelf 200% wide and
  70% high, unless you change the panel size. Studio's split needs 320 CSS
  pixels; narrower panels use a list.
  Labeled text stays masked in the preview.

A clip's "..." (or a right-click on the clip) opens its menu in the
theme's style without moving the clips, their scroll position or their
shortcut numbers: a popup in lists and grids, a bar inside the card in
Shelf and the preview area in Studio. It holds Windows' own actions plus
Pin or Unpin, and for a pinned text clip Edit label and Show original;
the label editor opens in the same place. Arrow keys move through the
menu, and Escape or a click elsewhere closes it.

Turn on **Clipboard search box** for the search bar and **Quick-paste with
Alt+1 to Alt+9** for the "Alt 1" shortcut chips. Without search the tabs and menu share
one row. The "..." menu holds **Clear all** and **Theme settings**.

**Theme settings** changes the layout, appearance, material, accent,
density, corners and animation of the current preset. Activate a control
to cycle through its choices. With a custom accent, select each of the six
hexadecimal digits to increment it. The sample uses example text. Apply
saves changes for this preset and Windows account in Windhawk mod storage.
Cancel discards edits. Use Reset to preset and then Apply to undo
customizations. Switching to Windows default keeps the saved choices.

Translucent uses tinted layers inside the panel. The desktop blur depends
on the Windows host. Windows effects and animation preferences are read
when the script loads.

These examples are rendered in EdgeHTML with Windows' clipboard styles,
search and quick-paste enabled, and sample clips.

![Command list](https://raw.githubusercontent.com/jayll1303/WindowsClipboardMods/main/images/winv-theme-command.png)
![Paper grid](https://raw.githubusercontent.com/jayll1303/WindowsClipboardMods/main/images/winv-theme-paper.png)
![Terminal list](https://raw.githubusercontent.com/jayll1303/WindowsClipboardMods/main/images/winv-theme-terminal.png)

## Panel size

The panel is normally 360 x 400 (in display-scaled pixels). Width and height
are scaled separately, e.g. width 150% and height 100% gives 540 x 400.
The panel never grows past the usable area of the screen it opens on. A new
size applies the next time the panel opens.

By default the items keep their normal size, so a taller panel shows more
clipboard entries and a wider one fits more emoji per row. Turn on "Scale
content with the panel" to have the items grow with the panel instead.

## Clipboard item size

"Clipboard item size (%)" scales the text, buttons and height of each clipboard
item. The item's width stays fixed. The setting applies only to clipboard
items, including their See more, Paste as Text and Delete actions.

This percentage is relative to the panel's content scale. With "Scale content
with the panel" off, the items keep the size chosen here when the panel is
resized. With it on, panel scaling applies first, then this percentage. At
100%, this setting leaves the panel's content scale unchanged.

![Win+V clipboard items shown at a reduced scale](https://raw.githubusercontent.com/jayll1303/WindowsClipboardMods/df1dfefe33c1e842d7098e8d8058b8ae5ed7fe1d/images/winv-panel-tweaks-clipboard-item-scaling.png)

## Private browser copies

Chrome Incognito and Edge InPrivate mark copied content to keep it out of local
Windows clipboard history. "Include browser copies excluded from local history"
overrides that marker for Chrome and Edge, so those copies can appear in Win+V.
It is off by default. The mod does not detect private-browsing mode, so this
also applies to any other copy from those browsers that carries the same
marker. It does not override cloud-sync or explicit confidential-content
exclusions. Items already in Win+V history remain there after this setting is
turned off or the mod is disabled; remove them from clipboard history
separately.

This is narrower than the `forceIncludeAll` setting in
[Expanded Clipboard (Win+V)](https://windhawk.net/mods/expanded-clipboard),
which forces the clipboard-history service to include every item it checks.
This setting changes only Chrome/Edge's local-history marker, leaving other
apps' excluded items and the separate cloud-sync and confidential-content
markers alone.

## Tabs

The Clipboard tab is always kept. Hiding a tab only removes its button: a
shortcut that opens a view directly still opens it (e.g. Win+. still opens
Emoji even when the Emoji tab is hidden).

## Pinned items

A "Pinned" button next to "Clear all" shows only your pinned clipboard items,
so they're easy to reach even when they're far down the list. Click it again
to show everything. "Clear all" is hidden while only pinned items are shown,
since it never removes pinned items.

![The Win+V panel with a Pinned button next to Clear all](https://raw.githubusercontent.com/jayll1303/WindowsClipboardMods/main/images/winv-panel-tweaks-pinned-button.png)

Win+Alt+V opens the panel with only the pinned items shown; Win+V still opens
it with everything. The shortcut can be changed or turned off in the settings.
It has to be one that Windows and other programs don't already use (Win+Shift+V
and Win+Ctrl+V are taken, for example). The button can be turned off too; the
shortcut keeps working without it.

To label a pinned text item, open its "..." menu and click the pencil icon next
to the native actions, type the label and press Enter. The same icon edits a
label (typing continues after the current one); Clear in the editor,
or saving an empty field, removes it. Once a row has a label, an eye icon in the
menu shows the original text instead, and clicking it again brings the label
back. Escape, Cancel or a click elsewhere discards the draft. While editing, the form
fills the card and the native actions come back when it closes. A labeled row
shows a small tag before the label, and long labels end with an ellipsis. The
label is kept for that specific Windows history item while it remains pinned.
Labels are saved as plain text in Windhawk's mod storage, which is shared by
the whole PC: labels are kept apart per Windows account, but other accounts on
the PC can usually read them. Up to 256 labels of 160 characters each are kept,
and they remain while the mod is disabled. Labels work only on the panel page
the mod knows; if Windows changes that page, the other tweaks keep working.
Unpinning or deleting an item clears its label while the mod runs; if you do
that while it is disabled, stale labels are cleaned up after it is enabled and
loads the complete history again. Save and Clear close the editor only after
the stored change is confirmed; a failed write keeps the editor open to retry.
The label only masks the row's visual
preview: selecting or pasting the row still uses the original clipboard item
and its full content. This is visual masking only, not encryption or protection
from Windows or other applications that can access clipboard history.

## Clipboard search

Search is off by default so Win+V keeps its usual keyboard navigation.
Turn on **Clipboard search box** to start typing as soon as the panel opens.
The box clears and takes focus each time you open the Clipboard view.
Search ignores case and works in the Pinned view.

- Press **Enter** to paste the first matching item.
- Press **Down** from the search box to focus the first visible item.
- Press **Esc** to clear the filter (press **Esc** again when empty to close the panel).
- Press **Ctrl+F** from the list to jump back to search. On US layouts,
  you can also press `/`. The shortcut key varies by keyboard layout.

Search covers the previews Windows has loaded so far. Text beyond a
truncated preview isn't searched. For a labeled item, both the visible
label and the underlying preview can match, even while the label hides
the original.

## Quick-paste (Alt+1 to Alt+9)

The first nine visible clipboard items show **1–9** badges that update as
you filter or toggle Pinned. Hold **Alt**, press a single number from **1**
to **9** on the top row or numeric keypad, then release **Alt** to paste
the matching item. This keeps Alt out of the Ctrl+V sent to the target app.
Quick-paste is on by default and works with search turned off. Turn it off
in the settings to remove the badges and shortcuts.

## How it works

The panel is drawn by TextInputHost.exe. Its size is computed in
`InputApp.dll`, and capped by a limit that `TextInput.dll` reports (360 x 418
by default), so a bigger panel needs that limit raised too. The mod hooks both
using Microsoft's public symbols, so the first start after installing, and the
first start after a Windows update, may take a moment while Windhawk downloads
them.

The tab strip lives in a web page hosted in a WebView inside the panel. The
same hook finds that WebView each time the panel opens and runs a small script
in the page, which marks the chosen tabs as hidden in the page's own view
model, re-applying it whenever the page resets them. The same script adds the
Pinned button, custom preview labels, the clipboard search box, and Alt+1-9
quick-paste badges. Tweaks therefore show up the next time the panel opens
after the mod is enabled.

The pinned view shortcut is registered as a global hotkey from a small
windhawk.exe process the mod starts for it, because TextInputHost.exe isn't
allowed to register one. When it's pressed, the mod presses Win+V and the
panel that opens switches to the pinned view.

When "Include browser copies excluded from local history" is enabled, the mod
also loads into the main `chrome.exe` and `msedge.exe` processes and hooks
`SetClipboardData` to adjust the local-history marker before the copy is
written. Browser child processes are skipped.

That page ships with Windows but Microsoft can update it separately. If it
changes in a way the mod doesn't recognize, the mod leaves it alone and the
panel keeps working as usual.

Tested on Windows 11 25H2 (build 26200).

Source and research notes: https://github.com/jayll1303/WindowsClipboardMods
*/
// ==/WindhawkModReadme==

// ==WindhawkModSettings==
/*
- clipboardTheme: native
  $name: Clipboard theme
  $description: >-
    Choose a look for Win+V. Use the "..." menu in the themed clipboard
    header for theme settings. Studio and Shelf widen the panel.
  $options:
  - native: Windows default
  - command: Command
  - paper: Paper
  - studio: Studio
  - shelf: Shelf
  - oled: OLED
  - terminal: Terminal
  - glass: Liquid Glass
  - neo: Neo Brutalism
  - compact: Compact
- panelWidth: 100
  $name: Panel width (%)
  $description: >-
    Percent of the default width (360). Between 50 and 300.
- panelHeight: 100
  $name: Panel height (%)
  $description: >-
    Percent of the default height (400). Between 50 and 300.
- scaleContent: false
  $name: Scale content with the panel
  $description: >-
    Off: items keep their normal size and a bigger panel shows more of them.
    On: items grow and shrink with the panel, as Windows does by default.
- clipboardItemScale: 100
  $name: Clipboard item size (%)
  $description: >-
    Scales the text, buttons and height of each clipboard item without changing
    its width. Between 50 and 200. Applied after "Scale content with the panel";
    100% keeps that content scale unchanged.
- includePrivateBrowserClipboard: false
  $name: Include browser copies excluded from local history
  $description: >-
    Allow Chrome and Edge copies marked to exclude them from local Windows
    clipboard history to appear in Win+V. This also applies outside private
    browsing. Cloud-sync and confidential-content exclusions are unchanged.
- hideRecent: false
  $name: Hide "Most recently used" tab
- hideEmoji: false
  $name: Hide "Emoji" tab
- hideGif: true
  $name: Hide "GIF" tab
- hideKaomoji: true
  $name: Hide "Kaomoji" tab
- hideSymbols: false
  $name: Hide "Symbols" tab
- pinnedView:
  - button: true
    $name: Pinned button
    $description: >-
      Shows a "Pinned" button next to "Clear all" that switches the clipboard
      list to only the pinned items.
  - hotkey: Win+Alt+V
    $name: Shortcut
    $description: >-
      Opens the Win+V panel showing only pinned clipboard items. Win, Ctrl, Alt
      and Shift joined with + to a letter, a digit or F1 to F24, e.g. Win+Alt+V
      or Ctrl+Alt+V, not already used by Windows or another program. Leave
      empty to turn the shortcut off.
  $name: Pinned items
- clipboardSearch: false
  $name: Clipboard search box
  $description: >-
    Focuses the search box when Win+V opens. Type to filter items, press
    Enter to paste the first match, Down to focus the first result, or
    Esc to clear the filter.
- quickPaste: true
  $name: Quick-paste with Alt+1 to Alt+9
  $description: >-
    Shows 1-9 badges on the first nine visible clipboard items and lets you
    paste the matching item when you release Alt.
*/
// ==/WindhawkModSettings==

#include <windows.h>

#include <windhawk_utils.h>

#include <shellscalingapi.h>
#include <sddl.h>

#include <algorithm>
#include <limits>
#include <atomic>
#include <cfloat>
#include <climits>
#include <cwctype>
#include <mutex>
#include <random>
#include <string>
#include <string_view>
#include <vector>

#undef GetCurrentTime

#include <winrt/Windows.Foundation.Collections.h>
#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Data.Json.h>
#include <winrt/Windows.UI.ViewManagement.h>
#include <winrt/Windows.UI.Xaml.Controls.h>
#include <winrt/Windows.UI.Xaml.Media.h>
#include <winrt/Windows.UI.Xaml.h>

namespace wf = winrt::Windows::Foundation;
namespace wj = winrt::Windows::Data::Json;
namespace wux = winrt::Windows::UI::Xaml;
namespace wuxc = winrt::Windows::UI::Xaml::Controls;
namespace wuxm = winrt::Windows::UI::Xaml::Media;

////////////////////////////////////////////////////////////////////////////////
// Settings and the page script.

// Tab ids as the page names them (the part before any '/').
struct TabSetting {
    PCWSTR settingName;
    PCWSTR tabId;
};

constexpr TabSetting kTabSettings[] = {
    {L"hideRecent", L"recent"},   {L"hideEmoji", L"emoji"},
    {L"hideGif", L"gif"},         {L"hideKaomoji", L"kaomoji"},
    {L"hideSymbols", L"symbol"},
};

// The panel's default size, in DIPs, as set by InputApp.dll: 360 wide, and the
// title row (32) plus 368 for the web content high.
constexpr float kDefaultPanelWidth = 360;
constexpr float kDefaultPanelHeight = 400;
constexpr float kDefaultContentHeight = 368;

constexpr int kMinPanelPercent = 50;
constexpr int kMaxPanelPercent = 300;
constexpr int kMinClipboardItemScalePercent = 50;
constexpr int kMaxClipboardItemScalePercent = 200;

std::atomic<int> g_panelWidthPercent = 100;
std::atomic<int> g_panelHeightPercent = 100;
std::atomic<bool> g_includePrivateBrowserClipboard;

// Chromium-based browsers use this registered format to say that clipboard
// data must not be saved to local clipboard history. The setting below only
// changes a zero DWORD in this format; it leaves cloud-sync and confidential
// clipboard formats untouched.
UINT g_canIncludeInClipboardHistoryFormat;

std::mutex g_settingsMutex;
// The page script's configuration, as a JavaScript object literal.
std::wstring g_pageConfig;
std::wstring g_theme;

int GetPanelPercentSetting(PCWSTR name) {
    int value = Wh_GetIntSetting(name);
    if (value <= 0) {
        // Unset or invalid: keep the default size.
        return 100;
    }
    return std::clamp(value, kMinPanelPercent, kMaxPanelPercent);
}

int GetClipboardItemScaleSetting() {
    int value = Wh_GetIntSetting(L"clipboardItemScale");
    if (value <= 0) {
        return 100;
    }
    return std::clamp(value, kMinClipboardItemScalePercent,
                      kMaxClipboardItemScalePercent);
}

// The configuration that undoes everything the script changed.
constexpr wchar_t kRestorePageConfig[] =
    L"{hidden:[],keepScale:false,contentWidth:0,contentHeight:0,itemScale:100,"
    L"pinnedView:false,pinnedButton:false,clipboardSearch:false,"
    L"quickPaste:false}";

// The pinned view shortcut, as MOD_* flags and a virtual-key code. A key of 0
// means the shortcut is off.
std::atomic<UINT> g_hotkeyModifiers;
std::atomic<UINT> g_hotkeyVk;

std::wstring TrimSpaces(std::wstring_view text) {
    size_t begin = text.find_first_not_of(L" \t");
    if (begin == text.npos) {
        return {};
    }
    size_t end = text.find_last_not_of(L" \t");
    return std::wstring(text.substr(begin, end - begin + 1));
}

// Parses e.g. "Win+Alt+V". At least one modifier is required, so that the
// shortcut can't take over plain typing.
bool ParseHotkey(std::wstring_view text, UINT* modifiers, UINT* vk) {
    *modifiers = 0;
    *vk = 0;
    while (!text.empty()) {
        size_t plus = text.find(L'+');
        std::wstring part = TrimSpaces(text.substr(0, plus));
        text = plus == text.npos ? std::wstring_view() : text.substr(plus + 1);
        if (part.empty() || *vk) {
            return false;
        }
        if (_wcsicmp(part.c_str(), L"Win") == 0 ||
            _wcsicmp(part.c_str(), L"Windows") == 0) {
            *modifiers |= MOD_WIN;
        } else if (_wcsicmp(part.c_str(), L"Ctrl") == 0 ||
                   _wcsicmp(part.c_str(), L"Control") == 0) {
            *modifiers |= MOD_CONTROL;
        } else if (_wcsicmp(part.c_str(), L"Alt") == 0) {
            *modifiers |= MOD_ALT;
        } else if (_wcsicmp(part.c_str(), L"Shift") == 0) {
            *modifiers |= MOD_SHIFT;
        } else if (part.size() == 1 && iswalnum(part[0]) && part[0] < 0x80) {
            *vk = towupper(part[0]);
        } else if ((part[0] == L'F' || part[0] == L'f') && part.size() <= 3) {
            int n = _wtoi(part.c_str() + 1);
            if (n < 1 || n > 24 || std::to_wstring(n) != part.substr(1)) {
                return false;
            }
            *vk = VK_F1 + n - 1;
        } else {
            return false;
        }
    }
    return *vk && *modifiers;
}

constexpr std::wstring_view kThemes[] = {
    L"command", L"paper", L"studio", L"shelf", L"oled", L"terminal",
    L"glass", L"neo", L"compact"
};

bool IsTheme(std::wstring_view name) {
    return std::find(std::begin(kThemes), std::end(kThemes), name) != std::end(kThemes);
}

void LoadSettings() {
    auto preset = WindhawkUtils::StringSetting::make(L"clipboardTheme");
    std::wstring theme = IsTheme(preset.get()) ? preset.get() : L"";
    int widthPercent = GetPanelPercentSetting(L"panelWidth");
    int heightPercent = GetPanelPercentSetting(L"panelHeight");
    // Studio's concept is a wide list and preview, Shelf's a wide strip of
    // cards. They take that shape unless the panel size was changed.
    if (widthPercent == 100 && heightPercent == 100) {
        if (theme == L"studio") {
            widthPercent = 180;
        } else if (theme == L"shelf") {
            widthPercent = 200;
            heightPercent = 70;
        }
    }
    int itemScalePercent = GetClipboardItemScaleSetting();
    bool resized = widthPercent != 100 || heightPercent != 100;
    bool keepScale = resized && !Wh_GetIntSetting(L"scaleContent");
    g_panelWidthPercent = widthPercent;
    g_panelHeightPercent = heightPercent;
    std::wstring hidden;
    for (auto const& tab : kTabSettings) {
        if (Wh_GetIntSetting(tab.settingName)) {
            if (!hidden.empty()) {
                hidden += L",";
            }
            hidden += L"'";
            hidden += tab.tabId;
            hidden += L"'";
        }
    }

    WCHAR sizeConfig[256];
    swprintf_s(sizeConfig, L"keepScale:%s,contentWidth:%g,contentHeight:%g",
               keepScale ? L"true" : L"false", kDefaultPanelWidth,
               kDefaultContentHeight);

    std::wstring config =
        L"{hidden:[" + hidden + L"]," + sizeConfig +
        L",itemScale:" + std::to_wstring(itemScalePercent) +
        (theme.empty() ? L"" : L",theme:'" + theme + L"'") +
        L",pinnedView:true," +
        L"pinnedButton:" +
        (Wh_GetIntSetting(L"pinnedView.button") ? L"true" : L"false") +
        L",clipboardSearch:" +
        (Wh_GetIntSetting(L"clipboardSearch") ? L"true" : L"false") +
        L",quickPaste:" +
        (Wh_GetIntSetting(L"quickPaste") ? L"true" : L"false") + L"}";

    UINT modifiers = 0, vk = 0;
    auto hotkey = WindhawkUtils::StringSetting::make(L"pinnedView.hotkey");
    if (*hotkey.get() && !ParseHotkey(hotkey.get(), &modifiers, &vk)) {
        Wh_Log(L"Invalid pinned view shortcut: %s", hotkey.get());
    }
    Wh_Log(L"Pinned view shortcut: %s (modifiers %X, key %X)", hotkey.get(),
           modifiers, vk);
    g_hotkeyModifiers = modifiers;
    g_hotkeyVk = vk;

    std::lock_guard lock(g_settingsMutex);
    g_pageConfig = config;
    g_theme = theme;
    Wh_Log(L"Panel %d%% x %d%%, page config: %s", widthPercent, heightPercent,
           config.c_str());
}

// Installs the page tweaks, or removes them with kRestorePageConfig.
// Idempotent: state lives in window.__winvPanelTweaks and every run replaces
// the previous configuration. Waits for the page's Knockout bindings if they
// aren't ready yet, and gives up quietly if the page doesn't look as expected.
//
// Tabs: the chosen tabs are marked hidden in the page's view model, and kept
// hidden whenever the page resets them; tabs this script hid but which are no
// longer chosen are shown again.
//
// Content scale: the page scales its content to the size of its area in the
// panel. With keepScale, the page is told the default size of that area when
// it computes the scale, so the content keeps its normal scale and a bigger
// panel shows more of it. The layout itself still uses the real size.
//
// Pinned view (pinnedView): S.pinnedOnly hides the unpinned items, and with
// pinnedButton a "Pinned" button next to "Clear all" in the clipboard list's
// header toggles it (the shortcut sets it too). The items stay in the page's
// view model (the page edits that list by index); their rows are hidden and
// lose their tabindex attributes, which is how the page's keyboard navigation
// finds what it can focus. "Clear all" is hidden while the view is on. A
// MutationObserver keeps this applied as the page re-renders, and a computed
// tracks the items' pinned state.
constexpr wchar_t kScriptTemplate[] = LR"JS((function (config) {
  var S = window.__winvPanelTweaks || (window.__winvPanelTweaks = { subs: [], changed: {} });
  if (S.previewEditor) S.previewEditor.close();
  S.subs.forEach(function (s) { s.dispose(); });
  S.subs = [];
  if (S.timer) { clearInterval(S.timer); S.timer = 0; }
  S.config = config;
  S.pasteChord = null;
  if (typeof S.query !== 'string') S.query = '';
  var hidden = config.hidden;

  // Keep Windows' panel scale as the baseline, then vary it only for clipboard
  // cards. The cards' inner text, actions and height all use this CSS variable;
  // their width in the floating Win+V list is not tied to it.
  var itemScaleStyle = document.getElementById('winv-panel-tweaks-item-scale-style');
  if (config.itemScale && config.itemScale !== 100) {
    if (!itemScaleStyle) {
      itemScaleStyle = document.createElement('style');
      itemScaleStyle.id = 'winv-panel-tweaks-item-scale-style';
      (document.head || document.documentElement).appendChild(itemScaleStyle);
    }
    itemScaleStyle.textContent = [
      'html{--winv-panel-tweaks-base-scale:var(--expanded-view-scale-ratio,1)}',
      '.clipboard-history-items-list .clipboard-history-items-list-item{' +
        '--expanded-view-scale-ratio:calc(var(--winv-panel-tweaks-base-scale,1) * ' + (config.itemScale / 100) + ')}'
    ].join('\n');
  } else if (itemScaleStyle) {
    itemScaleStyle.parentNode.removeChild(itemScaleStyle);
  }

  function baseId(id) { id = String(id || ''); var i = id.indexOf('/'); return i < 0 ? id : id.substring(0, i); }
  function isTarget(id) { return hidden.indexOf(baseId(id)) >= 0; }

  var style = document.getElementById('winv-panel-tweaks-style');
  if (hidden.length) {
    if (!style) {
      style = document.createElement('style');
      style.id = 'winv-panel-tweaks-style';
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = hidden.map(function (h) {
      return '[id^="navigation-menu-item-container-' + h + '"]{display:none!important}';
    }).join('\n');
  } else if (style) {
    style.parentNode.removeChild(style);
  }

  function hookSizeInfo(provider) {
    if (!provider || typeof provider.onContainerViewSizeInfoUpdated !== 'function') return;
    if (!config.keepScale) {
      if (S.provider) { delete S.provider.onContainerViewSizeInfoUpdated; S.provider = null; }
      return;
    }
    if (S.provider === provider) return;
    var original = Object.getPrototypeOf(provider).onContainerViewSizeInfoUpdated;
    if (typeof original !== 'function') return;
    provider.onContainerViewSizeInfoUpdated = function (info) {
      var c = window.__winvPanelTweaks && window.__winvPanelTweaks.config;
      if (c && c.keepScale && info) {
        info = Object.assign({}, info);
        if (typeof info.totalViewWidth === 'number') info.totalViewWidth = c.contentWidth;
        if (typeof info.totalViewHeight === 'number') info.totalViewHeight = (info.collapsedViewHeight || 0) + c.contentHeight;
      }
      return original.call(this, info);
    };
    S.provider = provider;
  }

  function stopSearchDelegation() {
    var dm = S.delegationModel;
    var wasMine = !!(dm && S.delegationTarget && dm.htmlDelegationTarget === S.delegationTarget);
    if (wasMine && typeof dm.stopDelegationAsync === 'function') {
      try {
        var p = dm.stopDelegationAsync(0);
        if (p && typeof p.catch === 'function') p.catch(function () {});
      } catch (err) {}
    }
    if (S.forcedSearchBoxVisible && dm && typeof dm.isSearchBoxVisible === 'function') {
      S.forcedSearchBoxVisible = false;
      if (wasMine) dm.isSearchBoxVisible(false);
    }
    if (S.searchInput && S.searchInput.classList) {
      S.searchInput.classList.remove('winv-search-input-hide-text');
    }
    S.delegationTarget = null;
  }

  function startSearchDelegation(input) {
    if (S.previewEditor) return;
    var dm = S.delegationModel;
    if (!dm || typeof dm.startDelegationAsync !== 'function' || !input) return;
    if (!S.clipboardHeader || !isElementVisible(S.clipboardHeader)) return;
    if (!S.queryObs && typeof ko !== 'undefined' && typeof ko.observable === 'function') {
      S.queryObs = ko.observable(S.query || '');
      S.queryObsSub = S.queryObs.subscribe(function (val) {
        var s = window.__winvPanelTweaks;
        if (!s) return;
        var next = String(val == null ? '' : val);
        if (s.query === next) return;
        s.query = next;
        s.focusSearch = false;
        if (s.searchInput && s.searchInput.value !== next) s.searchInput.value = next;
        if (s.runPassSync) s.runPassSync();
        else if (s.pinnedPass) s.pinnedPass();
      });
    }
    if (!S.queryObs) return;
    if (S.queryObs.peek ? S.queryObs.peek() !== S.query : S.queryObs() !== S.query) {
      S.queryObs(S.query || '');
    }
    if (typeof dm.isSearchBoxVisible === 'function' && !dm.isSearchBoxVisible()) {
      dm.isSearchBoxVisible(true);
      S.forcedSearchBoxVisible = true;
    }
    var alreadyActive = S.delegationTarget &&
      dm.htmlDelegationTarget === S.delegationTarget &&
      S.delegationTarget.htmlTextBox === input &&
      typeof dm.isDelegationStartedExpectedState === 'function' &&
      dm.isDelegationStartedExpectedState();
    if (alreadyActive) return;
    if (input.classList) input.classList.remove('winv-search-input-hide-text');
    S.delegationTarget = { htmlTextBinding: S.queryObs, htmlTextBox: input };
    try {
      var p = dm.startDelegationAsync(S.delegationTarget, 0);
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (err) {}
  }

  function unhookDelegationModel() {
    stopSearchDelegation();
    if (S.hideTextSub) { S.hideTextSub.dispose(); S.hideTextSub = null; }
    if (S.queryObsSub) { S.queryObsSub.dispose(); S.queryObsSub = null; }
    S.queryObs = null;
    if (S.delegationModel) {
      var listeners = S.delegationModel.keyEventNotificationListeners;
      if (S.keyListener && listeners && typeof listeners.remove === 'function') {
        listeners.remove(S.keyListener);
      } else if (S.keyListener && Array.isArray(listeners)) {
        var index = listeners.indexOf(S.keyListener);
        if (index >= 0) listeners.splice(index, 1);
      }
      if (S.wrappedStopRequested) {
        delete S.delegationModel.keyNotificationStopRequested;
        S.wrappedStopRequested = false;
      }
      S.keyListener = null;
      S.delegationModel = null;
      S.skipUnhandledStop = false;
      S.pasteChord = null;
    }
  }

  function clipboardAcceptsShortcuts() {
    var dm = S.delegationModel;
    return !S.themeDialog && !S.previewEditor && isElementVisible(S.clipboardHeader) &&
      (!dm || typeof dm.isViewPresentedToUsers !== 'function' || dm.isViewPresentedToUsers());
  }

  function queueQuickPaste(code, key) {
    var digit = code >= 48 && code <= 57 ? code - 48 :
      code >= 96 && code <= 105 ? code - 96 :
      key && /^[0-9]$/.test(key) ? Number(key) : -1;
    if (digit < 0) return false;
    // Both the host and DOM may report the same press. Another digit
    // during this Alt hold is an Alt code, including a leading zero.
    if (S.pasteChord) {
      if (S.pasteChord.held !== digit) S.pasteChord.row = null;
      return !!S.pasteChord.row;
    }
    if (S.runPassSync) S.runPassSync();
    S.pasteChord = { held: digit, row: digit && S.visibleItems && S.visibleItems[digit - 1] };
    return !!S.pasteChord.row;
  }

  function releaseQuickPaste(code) {
    if (!S.pasteChord) return;
    if (code !== 18 && code !== 164 && code !== 165) {
      S.pasteChord.held = null;
      return;
    }
    var li = S.pasteChord.row;
    S.pasteChord = null;
    if (!li || !S.config.quickPaste || !clipboardAcceptsShortcuts()) return;
    if (S.runPassSync) S.runPassSync();
    if (S.visibleItems.indexOf(li) >= 0 && isElementVisible(li)) triggerPaste(li);
  }

  function hookDelegationModel(dm) {
    if (!dm || !dm.keyEventNotificationListeners || typeof dm.keyEventNotificationListeners.push !== 'function') return;
    if (!config.quickPaste && !config.clipboardSearch) {
      unhookDelegationModel();
      return;
    }
    if (S.delegationModel === dm) return;
    unhookDelegationModel();

    // The host can request an UnhandledKeyboardInput stop synchronously after
    // notifying listeners. A delegated key may produce no stop request at all.
    function handledShortcut() {
      S.skipUnhandledStop = true;
      Promise.resolve().then(function () { S.skipUnhandledStop = false; });
    }

    // Native text delegation reports shortcuts here even when the page
    // doesn't receive a DOM keydown. The page handler covers ordinary focus.
    var listener = {
      onKeyEventNotified: function (t) {
        S.skipUnhandledStop = false;
        var s = window.__winvPanelTweaks;
        var c = s && s.config;
        if (!c || !clipboardAcceptsShortcuts()) {
          S.pasteChord = null;
          return;
        }
        if (!t || typeof t.virtualKey !== 'number') return;
        var vk = t.virtualKey;
        var mods = t.modifierFlags || 0;
        var isAlt = !!(448 & mods) || !!t.isMenuKeyDown;
        var isCtrl = !!(56 & mods);
        var isShift = !!(7 & mods);

        // Defer Alt+1..9 paste until Alt is released so Windows's injected
        // Ctrl+V isn't received as Ctrl+Alt+V by the target application.
        if (!t.isKeyDown) {
          releaseQuickPaste(vk);
          return;
        }

        if (c.quickPaste && isAlt && !isCtrl && !isShift && queueQuickPaste(vk)) {
          handledShortcut();
          return;
        }
        if (s.pasteChord) s.pasteChord.row = null;

        if (c.clipboardSearch && s.searchInput) {
          var isCtrlF = isCtrl && !isAlt && !isShift && vk === 70;
          var isSlash = !isCtrl && !isAlt && !isShift && vk === 191 && !isEditable(document.activeElement);
          if (isCtrlF || isSlash) {
            handledShortcut();
            if (typeof s.searchInput.focus === 'function') s.searchInput.focus();
            if (typeof s.searchInput.select === 'function') s.searchInput.select();
            startSearchDelegation(s.searchInput);
          }
        }
      }
    };

    dm.keyEventNotificationListeners.push(listener);
    S.keyListener = listener;
    S.delegationModel = dm;

    if (typeof dm.shouldHtmlDelegationTargetHideText === 'function' &&
        typeof dm.shouldHtmlDelegationTargetHideText.subscribe === 'function') {
      S.hideTextSub = dm.shouldHtmlDelegationTargetHideText.subscribe(function (hide) {
        var s = window.__winvPanelTweaks;
        if (!s || !s.searchInput || !s.searchInput.classList) return;
        var mine = s.delegationTarget && dm.htmlDelegationTarget === s.delegationTarget;
        if (mine && hide) {
          s.searchInput.classList.add('winv-search-input-hide-text');
          if (typeof s.searchInput.setSelectionRange === 'function') {
            var len = (s.searchInput.value || '').length;
            try { s.searchInput.setSelectionRange(len, len); } catch (err) {}
          }
        } else {
          s.searchInput.classList.remove('winv-search-input-hide-text');
        }
      });
    }

    var origStop = Object.getPrototypeOf(dm).keyNotificationStopRequested;
    if (typeof origStop === 'function') {
      dm.keyNotificationStopRequested = function (reason) {
        var s = window.__winvPanelTweaks;
        if (s && s.skipUnhandledStop && reason === 1 /* UnhandledKeyboardInput */) {
          s.skipUnhandledStop = false;
          return;
        }
        return origStop.call(this, reason);
      };
      S.wrappedStopRequested = true;
    }
  }

  var kClipboardHeader = 'clipboard-history-list-header-template';
  var kItemSelector = 'li[ux-test-class="expanded-view-list-item"]';
  var pinnedStyle = document.getElementById('winv-panel-tweaks-pinned-style');
  function each(selector, root, f) { Array.prototype.forEach.call((root || document).querySelectorAll(selector), f); }

  function isElementVisible(el) {
    if (!el) return false;
    if (typeof el.getClientRects === 'function') {
      return el.getClientRects().length > 0;
    }
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.style && cur.style.display === 'none') return false;
      cur = cur.parentNode;
    }
    return true;
  }

  function isEditable(el) {
    if (!el) return false;
    var tag = el.tagName ? String(el.tagName).toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || !!el.isContentEditable;
  }

  function getItemText(li) {
    var preview = li.querySelector('.clipboard-history-items-list-item-text');
    var label = li.querySelector('.winv-preview-label');
    return ((preview ? preview.textContent : '') + ' ' + (label ? label.textContent : '')).replace(/\s+/g, ' ').trim();
  }

  function triggerPaste(li) {
    if (!li) return;
    if (document.body && typeof document.body.contains === 'function' && !document.body.contains(li)) return;
    var s = window.__winvPanelTweaks;
    if (s) s.focusSearch = false;
    if (typeof li.focus === 'function') li.focus();
    if (typeof li.click === 'function') li.click();
  }

  function hideItem(li) {
    if (!li.hasAttribute('data-winv-hidden')) li.setAttribute('data-winv-hidden', '');
    if (li.hasAttribute('data-winv-unpinned')) li.removeAttribute('data-winv-unpinned');
    if (li.hasAttribute('data-winv-index')) li.removeAttribute('data-winv-index');
    [li].concat(Array.prototype.slice.call(li.querySelectorAll('[tabindex]'))).forEach(function (e) {
      if (!e.hasAttribute('tabindex')) return;
      e.setAttribute('data-winv-tabindex', e.getAttribute('tabindex'));
      e.removeAttribute('tabindex');
    });
  }
  function showItem(li) {
    if (li.hasAttribute('data-winv-hidden')) li.removeAttribute('data-winv-hidden');
    if (li.hasAttribute('data-winv-unpinned')) li.removeAttribute('data-winv-unpinned');
    [li].concat(Array.prototype.slice.call(li.querySelectorAll('[data-winv-tabindex]'))).forEach(function (e) {
      if (!e.hasAttribute('data-winv-tabindex')) return;
      if (!e.hasAttribute('tabindex')) e.setAttribute('tabindex', e.getAttribute('data-winv-tabindex'));
      e.removeAttribute('data-winv-tabindex');
    });
  }
  function clearPinned() {
    if (S.previewEditor) S.previewEditor.close();
    each(kItemSelector, null, restorePreviewActionCount);
    each('.winv-pinned-action,.winv-pinned-empty,.winv-search-wrap', null, function (e) {
      if (e.parentNode) e.parentNode.removeChild(e);
    });
    each('.winv-pinned-mode', null, function (e) { e.classList.remove('winv-pinned-mode'); });
    each('.winv-has-preview-label', null, function (e) { e.classList.remove('winv-has-preview-label'); });
    each('.winv-preview-label,.winv-preview-editor,.winv-preview-menu-actions', null,
      function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
    each('.winv-preview-editing', null, function (e) { e.classList.remove('winv-preview-editing'); });
    each('li[data-winv-hidden],li[data-winv-unpinned],li[data-winv-index],li [data-winv-tabindex]', null, function (e) {
      var li = (typeof e.closest === 'function' ? e.closest(kItemSelector) : null) || e;
      showItem(li);
      if (li.hasAttribute('data-winv-index')) li.removeAttribute('data-winv-index');
    });
    if (pinnedStyle && pinnedStyle.parentNode) { pinnedStyle.parentNode.removeChild(pinnedStyle); pinnedStyle = null; }
    unhookDelegationModel();
    S.query = '';
    S.focusSearch = false;
    S.visibleItems = [];
    S.clipboardHeader = null;
    S.searchInput = null;
  }

  // Save the inline value as well as the count: Windows may own it through a
  // binding, or inherit it from elsewhere. Disable must restore that ownership.
  function restorePreviewActionCount(li) {
    li.classList.remove('winv-preview-menu-open');
    li.style.removeProperty('--winv-preview-strip');
    var saved = li.__winvPreviewActionCount;
    if (!saved) return;
    if (saved.value) li.style.setProperty('--secondary-view-item-count', saved.value, saved.priority);
    else li.style.removeProperty('--secondary-view-item-count');
    delete li.__winvPreviewActionCount;
  }

  function installPinned(expandedView, delegation) {
    if ((config.quickPaste || config.theme) && delegation && ko.isObservable(delegation.isViewPresentedToUsers)) {
      S.subs.push(delegation.isViewPresentedToUsers.subscribe(function (visible) {
        if (!visible) { S.pasteChord = null; if (S.themeDialog) S.themeDialog(); }
      }));
    }
    if (!config.clipboardSearch) {
      S.query = '';
      S.focusSearch = false;
      S.searchInput = null;
    }
    if (!pinnedStyle) {
      pinnedStyle = document.createElement('style');
      pinnedStyle.id = 'winv-panel-tweaks-pinned-style';
      (document.head || document.documentElement).appendChild(pinnedStyle);
    }
    pinnedStyle.textContent = [
        'li[data-winv-hidden],li[data-winv-unpinned]{display:none!important}',
        '.winv-pinned-action{margin-left:auto;margin-right:calc(var(--expanded-view-scale-ratio, 1) * 0.25rem)}',
        'body[dir=rtl] .winv-pinned-action{margin-right:auto;margin-left:calc(var(--expanded-view-scale-ratio, 1) * 0.25rem)}',
        '.category-header .category-header-action-content.winv-pinned-on{background:var(--system-accent-color)!important;color:var(--text-on-accent-color)!important}',
        '@media (-ms-high-contrast:active){.category-header .category-header-action-content.winv-pinned-on{background:highlight!important;color:highlighttext!important}}',
        '.clipboard-history-items-list .clipboard-history-items-list-item.winv-has-preview-label .clipboard-history-items-list-item-text{display:none!important}',
        '.clipboard-history-items-list .clipboard-history-items-list-item .winv-preview-label{flex:1 1 auto;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;word-break:break-word;white-space:pre-wrap;font-size:calc(14 * 1px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));line-height:calc(20 * 1px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor))}',
        // Same box as the native text, so a label sits where the text was.
        '.suggestion-ui-floating .clipboard-history-items-list .clipboard-history-items-list-item .winv-preview-label{height:calc(60 * 1px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));margin:calc(var(--expanded-view-scale-ratio) * calc(9 * (1 / 16) * 1rem)) calc(var(--expanded-view-scale-ratio) * calc(4 * (1 / 16) * 1rem)) calc(var(--expanded-view-scale-ratio) * calc(9 * (1 / 16) * 1rem)) calc(var(--expanded-view-scale-ratio) * calc(9 * (1 / 16) * 1rem))}',
        'body[dir=rtl] .suggestion-ui-floating .clipboard-history-items-list .clipboard-history-items-list-item .winv-preview-label{margin:calc(var(--expanded-view-scale-ratio) * calc(9 * (1 / 16) * 1rem)) calc(var(--expanded-view-scale-ratio) * calc(9 * (1 / 16) * 1rem)) calc(var(--expanded-view-scale-ratio) * calc(9 * (1 / 16) * 1rem)) calc(var(--expanded-view-scale-ratio) * calc(4 * (1 / 16) * 1rem))}',
        // A quiet tag glyph tells a label apart from real clipboard text.
        '.clipboard-history-items-list .winv-preview-label:before{content:"\\E8EC";font-family:"Segoe Fluent Icons","Segoe MDL2 Assets",sans-serif;font-size:calc(12 * 1px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));color:var(--foreground-secondary-rest-color,inherit);margin-right:calc(6px * var(--expanded-view-scale-ratio))}',
        'body[dir=rtl] .clipboard-history-items-list .winv-preview-label:before{margin-right:0;margin-left:calc(6px * var(--expanded-view-scale-ratio))}',
        '.clipboard-history-items-list .winv-preview-icon{font-family:"Segoe Fluent Icons","Segoe MDL2 Assets",sans-serif}',
        // Let an open custom menu grow in height when narrow cells wrap native
        // text labels.
        '.suggestion-ui-floating .clipboard-history-items-list .clipboard-history-items-list-item.winv-preview-menu-open{height:auto;min-height:calc(78 * 1px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor))}',
        // Like Windows, the menu takes 81 scaled pixels per action and pushes the
        // full-width content left. Cap it so the content's strip with the "..."
        // button stays visible to close the menu. Cells share the rest equally
        // and wrap onto another row only when they would be too narrow to hit.
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-menu-open .clipboard-history-items-list-item-actions-secondary-view{flex:0 0 var(--secondary-view-width);min-width:0;max-width:calc(100% - var(--winv-preview-strip,calc(32px * var(--expanded-view-scale-ratio))) - calc(16px * var(--expanded-view-scale-ratio)));box-sizing:border-box;display:grid;grid-template-columns:repeat(auto-fit,minmax(calc(40px * var(--expanded-view-scale-ratio)),1fr));grid-gap:0;align-items:stretch;align-content:stretch}',
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-menu-open .clipboard-history-items-list-item-actions-secondary-view>.clipboard-history-items-list-item-action{min-width:0;box-sizing:border-box;justify-content:center;margin:0;word-break:break-word}',
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-menu-open .clipboard-history-items-list-item-action-icon{flex:0 0 auto}',
        // EdgeHTML ignores word-break:break-word. word-wrap breaks a native text
        // label only when one word cannot fit its narrow cell.
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-menu-open .clipboard-history-items-list-item-action-textlabel{max-width:100%;min-width:0;word-wrap:break-word;overflow-wrap:break-word;text-align:center}',
        // Outrank Windows' secondary-view separator rule, including :not().
        // Otherwise its separators become grid cells and displace real actions.
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-menu-open .clipboard-history-items-list-item-actions-secondary-view>.clipboard-history-items-list-item-action-separator{display:none}',
        // Reuse the clipboard's theme tokens. Keep editor sizes on one scaled
        // four-pixel rhythm and avoid flex gap, which this EdgeHTML host omits.
        '.clipboard-history-items-list .winv-preview-menu-open{--winv-preview-space:calc(4px * var(--expanded-view-scale-ratio));--winv-preview-gap:calc(2 * var(--winv-preview-space));--winv-preview-pad:calc(3 * var(--winv-preview-space));--winv-preview-radius:calc(4px * var(--expanded-view-scale-ratio));--winv-preview-stroke:1px;--winv-preview-focus:2px;--winv-preview-control-height:calc(32px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));--winv-preview-button-width:calc(72px * var(--expanded-view-scale-ratio));--winv-preview-font:calc(14px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));--winv-preview-label-font:calc(12px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));--winv-preview-line:calc(20px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));--winv-preview-label-line:calc(16px * var(--expanded-view-scale-ratio) * var(--debug-text-scale-factor));--winv-preview-motion:120ms;--winv-preview-foreground:var(--foreground-primary-rest-color,inherit);--winv-preview-surface:var(--history-card-item-content-floating-background,transparent);--winv-preview-field:var(--search-box-background,transparent);--winv-preview-border:var(--input-stroke-color-default,currentColor);--winv-preview-accent:var(--system-accent-color,Highlight);--winv-preview-on-accent:var(--text-on-accent-color,HighlightText)}',
        '.clipboard-history-items-list .clipboard-history-items-list-item.winv-preview-editing{position:relative}',
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-editing .clipboard-history-items-list-item-actions-secondary-view{flex:0 0 100%;width:100%;max-width:100%;grid-template-columns:minmax(0,1fr);grid-gap:0;animation:none!important;transform:none!important}',
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-editing .clipboard-history-items-list-item-actions-secondary-view>.clipboard-history-items-list-item-action:not(.winv-preview-edit-cell){display:none}',
        '.suggestion-ui-floating .clipboard-history-items-list .winv-preview-editing .clipboard-history-items-list-item-actions-secondary-view>.winv-preview-edit-cell{grid-column:1 / -1;align-items:stretch;justify-content:flex-start;width:100%;padding:var(--winv-preview-pad);border:0;background:var(--winv-preview-surface);box-shadow:none;cursor:default;animation:none!important;transform:none!important}',
        '.clipboard-history-items-list .winv-preview-editing .winv-preview-edit-cell>.winv-preview-icon{display:none}',
        '.winv-preview-editor{position:relative;z-index:5;box-sizing:border-box;width:100%;min-width:0;padding:0;display:flex;flex-direction:column;background:transparent;color:var(--winv-preview-foreground);font-family:inherit;font-size:var(--winv-preview-font);line-height:var(--winv-preview-line);animation:none!important;transform:none!important}',
        // Windows draws its native textbox over the input's border box with its
        // own text inset, like the search box. Keep padding and borders on the
        // field around the input, or native text shifts up and to the left.
        '.winv-preview-editor .winv-preview-field{display:flex;align-items:stretch;box-sizing:border-box;width:100%;height:var(--winv-preview-control-height);min-width:0;flex:0 0 auto;padding:0 var(--winv-preview-gap);margin:0;border:var(--winv-preview-stroke) solid var(--search-box-border,var(--winv-preview-border));border-bottom-width:var(--winv-preview-focus);border-radius:var(--winv-preview-radius);background:var(--winv-preview-field);cursor:text}',
        '.winv-preview-editor .winv-preview-field.winv-preview-field-focus{border-bottom-color:var(--winv-preview-accent)}',
        '.clipboard-history-items-list .winv-preview-editor input.winv-preview-menu-input{box-sizing:border-box;flex:1 1 auto;width:100%;height:100%;min-width:0;min-height:0;font:inherit;padding:0;margin:0;border:0;border-radius:0;background:transparent;color:var(--winv-preview-foreground);outline:none;box-shadow:none;white-space:nowrap;word-break:normal;text-align:left;cursor:text}',
        '.winv-preview-editor input::-ms-input-placeholder{color:var(--search-box-placeholder,inherit)}',
        '.winv-preview-editor input::placeholder{color:var(--search-box-placeholder,inherit)}',
        // EdgeHTML's own clear glyph would empty the HTML field behind the native textbox.
        '.winv-preview-editor input::-ms-clear{display:none}',
        '.clipboard-history-items-list .winv-preview-editor input.winv-preview-menu-input.winv-native-text{color:transparent;caret-color:transparent}',
        '.clipboard-history-items-list .winv-preview-editor input.winv-preview-menu-input.winv-native-text::selection{color:transparent;background:transparent}',
        '.winv-preview-editor button{box-sizing:border-box;-webkit-appearance:none;appearance:none;flex:0 1 auto;width:var(--winv-preview-button-width);min-height:var(--winv-preview-control-height);max-width:100%;min-width:0;padding:var(--winv-preview-space) var(--winv-preview-gap);margin:var(--winv-preview-space) 0 0 var(--winv-preview-gap);font:inherit;font-size:var(--winv-preview-label-font);line-height:var(--winv-preview-label-line);color:var(--winv-preview-foreground);background:var(--input-button-fill-color-default,transparent);border:var(--winv-preview-stroke) solid var(--winv-preview-border);border-bottom:0;border-radius:var(--winv-preview-radius);box-shadow:0 var(--winv-preview-stroke) 0 var(--input-stroke-color-secondary,var(--winv-preview-border));cursor:pointer;transition:background-color var(--winv-preview-motion),border-color var(--winv-preview-motion)}',
        '.winv-preview-editor button:first-child{margin-left:0}',
        '.winv-preview-editor .winv-preview-clear{margin-right:auto}',
        'body[dir=rtl] .winv-preview-editor .winv-preview-clear{margin-left:auto}',
        '.winv-preview-editor button:hover{background:var(--input-button-fill-color-hover,var(--input-button-fill-color-default,transparent))}',
        '.winv-preview-editor button:active{background:var(--input-button-fill-color-pressed,var(--input-button-fill-color-default,transparent))}',
        '.winv-preview-editor button:focus{outline:var(--winv-preview-focus) solid var(--winv-preview-foreground);outline-offset:var(--winv-preview-focus)}',
        '.winv-preview-editor button:disabled{opacity:.45;cursor:default}',
        '.winv-preview-editor .winv-preview-save{background:var(--winv-preview-accent);color:var(--winv-preview-on-accent);border-color:transparent;box-shadow:none;font-weight:600}',
        '.winv-preview-editor .winv-preview-save:hover{background:var(--winv-preview-accent);filter:brightness(.94)}',
        '.winv-preview-editor .winv-preview-save:active{background:var(--winv-preview-accent);filter:brightness(.88)}',
        '.winv-preview-editor-buttons{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;margin-top:var(--winv-preview-space)}',
        'body[dir=rtl] .winv-preview-editor button{margin-right:var(--winv-preview-gap);margin-left:0}',
        'body[dir=rtl] .winv-preview-editor button:first-child{margin-right:0}',
        '@media (prefers-reduced-motion:reduce){.winv-preview-editor button{transition:none}}',
        '.animations-disabled .winv-preview-editor button{transition:none}',
        // "Clear all" keeps pinned items, so in the pinned view it would seem to
        // do nothing while it erases everything else.
        '.winv-pinned-mode > .category-header-action:not(.winv-pinned-action){display:none!important}',
        '.winv-pinned-empty{flex-basis:100%;opacity:.7;font-size:calc(12px * var(--expanded-view-scale-ratio, 1));padding:calc(var(--expanded-view-scale-ratio, 1) * 0.5rem) 0}',
        '.winv-search-wrap{flex-basis:100%;display:flex;align-items:center;position:relative;box-sizing:border-box;height:calc(30px * var(--expanded-view-scale-ratio, 1));margin-top:calc(8px * var(--expanded-view-scale-ratio, 1));margin-bottom:calc(4px * var(--expanded-view-scale-ratio, 1));padding:0 calc(4px * var(--expanded-view-scale-ratio, 1)) 0 calc(10px * var(--expanded-view-scale-ratio, 1));border-radius:calc(4px * var(--expanded-view-scale-ratio, 1));background-color:var(--search-box-background, rgba(128,128,128,0.12));border-style:solid;border-width:calc(1px * var(--expanded-view-scale-ratio, 1));border-color:var(--search-box-border, rgba(128,128,128,0.22)) var(--search-box-border, rgba(128,128,128,0.22)) var(--search-box-border-underline-rest, rgba(128,128,128,0.48)) var(--search-box-border, rgba(128,128,128,0.22))}',
        'body[dir=rtl] .winv-search-wrap{padding:0 calc(10px * var(--expanded-view-scale-ratio, 1)) 0 calc(4px * var(--expanded-view-scale-ratio, 1))}',
        '.winv-search-wrap::before{content:"\\e721";font-family:"Segoe Fluent Icons","Segoe MDL2 Assets",sans-serif;font-size:calc(13px * var(--expanded-view-scale-ratio, 1));line-height:1;color:var(--foreground-secondary-rest-color, currentColor);opacity:.8;margin-right:calc(8px * var(--expanded-view-scale-ratio, 1));flex:0 0 auto;pointer-events:none}',
        'body[dir=rtl] .winv-search-wrap::before{margin-right:0;margin-left:calc(8px * var(--expanded-view-scale-ratio, 1))}',
        '.winv-search-wrap.winv-search-focused{border-bottom-color:var(--system-accent-color);box-shadow:inset 0 calc(-1px * var(--expanded-view-scale-ratio, 1)) 0 0 var(--system-accent-color)}',
        '.winv-search-input{box-sizing:border-box;flex:1 1 auto;min-width:0;width:100%;height:auto;max-height:100%;padding:0;margin:0;border:0;border-radius:0;background:transparent;color:var(--foreground-primary-rest-color, inherit);font-family:"Segoe UI Variable","Segoe UI Variable Text","Segoe UI",sans-serif;font-size:calc(14px * var(--expanded-view-scale-ratio, 1));line-height:normal;outline:none;box-shadow:none}',
        '.winv-search-input.winv-search-input-hide-text{color:transparent;caret-color:transparent}',
        '.winv-search-input.winv-search-input-hide-text::selection{color:transparent;background:transparent}',
        '.winv-search-input::-ms-input-placeholder{color:var(--search-box-placeholder, rgba(128,128,128,0.75))}',
        '.winv-search-input::placeholder{color:var(--search-box-placeholder, rgba(128,128,128,0.75))}',
        '.winv-search-input::-ms-clear{display:none}',
        '.winv-search-clear{flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:calc(22px * var(--expanded-view-scale-ratio, 1));height:calc(22px * var(--expanded-view-scale-ratio, 1));border:none;border-radius:calc(4px * var(--expanded-view-scale-ratio, 1));background:transparent;color:var(--foreground-secondary-rest-color, inherit);opacity:.75;cursor:pointer;font-size:calc(13px * var(--expanded-view-scale-ratio, 1));line-height:1;padding:0}',
        '.winv-search-clear:hover{opacity:1;background:var(--transparent-button-hover, rgba(128,128,128,0.18))}',
        // Note: .clipboard-history-items-list-item:before is already used by
        // Windows for the card's border overlay (top/right/bottom/left: 0), so
        // badges must use ::after to avoid colliding with it.
        'li[data-winv-index]{position:relative}',
        'li[data-winv-index]:not(.winv-preview-editing) .clipboard-history-items-list-item-content{padding-left:calc(26px * var(--expanded-view-scale-ratio, 1))}',
        'body[dir=rtl] li[data-winv-index]:not(.winv-preview-editing) .clipboard-history-items-list-item-content{padding-left:0;padding-right:calc(26px * var(--expanded-view-scale-ratio, 1))}',
        'li[data-winv-index]:not(.winv-preview-editing)::after{content:attr(data-winv-index);position:absolute;top:calc(10px * var(--expanded-view-scale-ratio, 1));left:calc(8px * var(--expanded-view-scale-ratio, 1));box-sizing:border-box;min-width:calc(18px * var(--expanded-view-scale-ratio, 1));height:calc(18px * var(--expanded-view-scale-ratio, 1));line-height:calc(16px * var(--expanded-view-scale-ratio, 1));padding:0 calc(4px * var(--expanded-view-scale-ratio, 1));border-radius:calc(4px * var(--expanded-view-scale-ratio, 1));font-family:"Segoe UI Variable","Segoe UI",sans-serif;font-size:calc(11px * var(--expanded-view-scale-ratio, 1));font-weight:600;text-align:center;background:var(--search-box-background, rgba(128,128,128,0.16));color:var(--foreground-secondary-rest-color, inherit);border:1px solid var(--history-card-item-border-color, rgba(128,128,128,0.28));pointer-events:none;z-index:21}',
        'body[dir=rtl] li[data-winv-index]:not(.winv-preview-editing)::after{left:auto;right:calc(8px * var(--expanded-view-scale-ratio, 1))}',
        'li[data-winv-index]:not(.winv-preview-editing):hover::after,li[data-winv-index]:not(.winv-preview-editing):focus::after{background:var(--system-accent-color);color:var(--text-on-accent-color);border-color:transparent}',
        '@media (-ms-high-contrast:active){.clipboard-history-items-list .winv-preview-editing .winv-preview-edit-cell{background:Window}.winv-preview-editor .winv-preview-field{background:Window;border-color:WindowText}.clipboard-history-items-list .winv-preview-editor input.winv-preview-menu-input{background:Window;color:WindowText}.winv-preview-editor button{background:ButtonFace;color:ButtonText;border-color:ButtonText}.winv-preview-editor .winv-preview-save{background:Highlight;color:HighlightText}.winv-preview-editor button:focus{outline-color:Highlight}li[data-winv-index]:not(.winv-preview-editing)::after{background:highlight!important;color:highlighttext!important;border-color:highlighttext!important}.winv-search-wrap{border:1px solid windowtext!important;background:window!important;color:windowtext!important}}'
      ].join('\n');

    var list = null, pinWatch = null, itemWatch = null, timer = 0, focusTimer = 0;
    function schedule() { if (!timer) timer = setTimeout(function () { timer = 0; pass(); }, 0); }
    function armFocusRetry() {
      if (focusTimer) return;
      focusTimer = setTimeout(function () {
        focusTimer = 0;
        var s = window.__winvPanelTweaks;
        if (!s || !s.focusSearch || s.previewEditor) return;
        if (s.searchInput && isElementVisible(s.clipboardHeader)) {
          if (document.activeElement !== s.searchInput && typeof s.searchInput.focus === 'function') {
            s.searchInput.focus();
          }
          startSearchDelegation(s.searchInput);
        }
        if (Date.now() < (s.focusSearchUntil || 0)) {
          armFocusRetry();
        } else {
          s.focusSearch = false;
        }
      }, 60);
    }
    function watch(newList) {
      if (newList === list) return;
      if (pinWatch) pinWatch.dispose();
      if (itemWatch) itemWatch.dispose();
      list = newList;
      pinWatch = null;
      itemWatch = null;
      if (list && ko.isObservable(list.items)) {
        pinWatch = ko.computed(function () {
          (list.items() || []).forEach(function (item) {
            ko.unwrap(item.isPinned);
            if (ko.isObservable(item.previewType)) ko.unwrap(item.previewType);
          });
          schedule();
        });
        try {
          itemWatch = list.items.subscribe(function (changes) {
            if (!Array.isArray(changes)) return;
            // Emptying several items at once can be a reload, not a deletion.
            // Reconcile and the empty-history message own deletions then.
            var emptied = !(ko.unwrap(list.items) || []).length && changes.filter(function (change) {
              return change && change.status === 'deleted';
            }).length > 1;
            changes.forEach(function (change) {
              if (!change || change.status !== 'deleted') return;
              var id = itemId(change.value);
              // Windows' applyDiff also reports retained-item refreshes as a
              // deleted/added pair, including the very same object. Only an ID
              // absent from the current array is an authoritative removal.
              if (id && (ko.unwrap(list.items) || []).some(function (item) { return itemId(item) === id; })) {
                if (S.previewEditor && S.previewEditor.id === id &&
                    !document.documentElement.contains(S.previewEditor.element)) S.previewEditor.reattach();
                return;
              }
              if (id && !emptied) setPreviewLabel(id, '');
              if (S.previewEditor && S.previewEditor.id === id) S.previewEditor.close();
            });
            schedule();
          }, null, 'arrayChange');
        } catch (e) {
          // A changed Windows binding must not stop the panel from working.
          itemWatch = null;
        }
      }
    }
  function isPinned(item) { return !!ko.unwrap(item && item.isPinned); }
  // ClipboardHistoryItem's installed enum is PartiallyInitialized=0,
  // NoPreview=1, Text=2, Image=3. Keep this numeric check guarded: if a
  // Windows update changes the binding, the row gets no custom action.
  function previewType(item) {
    try { return item && ko.isObservable(item.previewType) ? ko.unwrap(item.previewType) : -1; }
    catch (e) { return -1; }
  }
  function isTextHistoryItem(item) { return previewType(item) === 2; }
  function isReadyNonTextHistoryItem(item) {
    var type = previewType(item);
    return type === 1 || type === 3;
  }
  function itemId(item) {
    try {
      return item && item.id !== undefined && item.id !== null ? String(ko.unwrap(item.id)) : '';
    } catch (e) { return ''; }
  }

  // The native side owns persistence; the page keeps a working snapshot.
  // Native passes labels (and the bridge token) only to the known panel page,
  // so labels are off elsewhere while the other tweaks keep working.
  var labelsEnabled = !!config.labels && !!config.labelToken;
  S.previewLabels = Object.create(null);
  Object.keys(config.labels || {}).forEach(function (id) {
    S.previewLabels[previewCacheKey(id)] = config.labels[id];
  });
  var storeSession = String(Date.now()) + ':' + String(Math.random());
  var storeRequests = Object.create(null), storeSerial = 0, failedDeletes = Object.create(null);
  var storeQueue = Promise.resolve(), storeDisposed = false;
  var storeEdits = Object.create(null), clearRequested = false;
  var acknowledgedLabels = Object.assign(Object.create(null), S.previewLabels);
  var pendingMutations = Object.create(null);
  function notifyPreviewStore(op, id, label) {
    var operation = storeQueue.then(function () { return new Promise(function (resolve) {
      if (storeDisposed || !labelsEnabled) { resolve({ ok: false }); return; }
      var serial = ++storeSerial;
      var timer = setTimeout(function () { delete storeRequests[serial]; resolve({ ok: false }); }, 2000);
      storeRequests[serial] = function (reply) { clearTimeout(timer); resolve(reply); };
      try {
        // A hidden frame carries the message, so the panel's own document never
        // starts a navigation. The tracked WebView cancels the frame navigation;
        // the fragment carries the payload, and nothing goes over the network.
        storeFrame().src = 'about:blank#winv-panel-tweaks.preview:' + encodeURIComponent(JSON.stringify({
          token: config.labelToken, session: storeSession, request: serial, op: op, id: id || '', label: label || ''
        }));
      } catch (e) {
        clearTimeout(timer); delete storeRequests[serial]; resolve({ ok: false });
      }
    }); });
    storeQueue = operation;
    return operation;
  }
  S.previewStoreResult = function (reply) {
    if (!reply || reply.session !== storeSession || !storeRequests[reply.request]) return;
    var finish = storeRequests[reply.request]; delete storeRequests[reply.request]; finish(reply);
  };
  var receiveStoreResult = S.previewStoreResult;
  function storeFrame() {
    if (!S.previewStoreFrame || !document.documentElement.contains(S.previewStoreFrame)) {
      var frame = document.createElement('iframe');
      frame.className = 'winv-preview-store-frame';
      frame.setAttribute('aria-hidden', 'true');
      frame.tabIndex = -1;
      frame.style.display = 'none';
      (document.body || document.documentElement).appendChild(frame);
      S.previewStoreFrame = frame;
    }
    return S.previewStoreFrame;
  }
  function stopPreviewStore() {
    storeDisposed = true;
    if (S.previewStoreFrame && S.previewStoreFrame.parentNode) S.previewStoreFrame.parentNode.removeChild(S.previewStoreFrame);
    S.previewStoreFrame = null;
    Object.keys(storeRequests).forEach(function (serial) { storeRequests[serial]({ ok: false }); });
    storeRequests = Object.create(null);
    if (S.previewStoreResult === receiveStoreResult) delete S.previewStoreResult;
    if (S.previewStoreStop === stopPreviewStore) delete S.previewStoreStop;
  }
  S.previewStoreStop = stopPreviewStore;
  S.subs.push({ dispose: stopPreviewStore });
  // Rows whose label is temporarily set aside to show the original text.
  S.previewRevealed = S.previewRevealed || Object.create(null);
  function isPreviewRevealed(id) { return !!S.previewRevealed[previewCacheKey(id)]; }
  function previewCacheKey(id) { return 'id:' + id; }
  function getPreviewLabel(id) {
    return S.previewLabels[previewCacheKey(id)] || null;
  }
  function setPreviewLabel(id, label, retry) {
    var cacheKey = previewCacheKey(id), desired = label || null;
    if (!labelsEnabled) return Promise.resolve(false);
    if (retry) delete failedDeletes[cacheKey];
    storeEdits[cacheKey] = true;
    delete S.previewRevealed[cacheKey];
    if (pendingMutations[cacheKey] && pendingMutations[cacheKey].label === desired) return pendingMutations[cacheKey].promise;
    if (!pendingMutations[cacheKey] && (acknowledgedLabels[cacheKey] || null) === desired) return Promise.resolve(true);
    if (!label && failedDeletes[cacheKey]) return Promise.resolve(false);
    if (label) S.previewLabels[cacheKey] = label; else delete S.previewLabels[cacheKey];
    var mutation = { label: desired };
    mutation.promise = notifyPreviewStore('set', id, label).then(function (reply) {
      if (reply.ok) {
        if (label) acknowledgedLabels[cacheKey] = label; else delete acknowledgedLabels[cacheKey];
      }
      if (pendingMutations[cacheKey] !== mutation) return !!reply.ok;
      delete pendingMutations[cacheKey];
      if (!reply.ok && window.__winvPanelTweaks === S && S.previewStoreResult === receiveStoreResult &&
          getPreviewLabel(id) === desired) {
        if (acknowledgedLabels[cacheKey]) S.previewLabels[cacheKey] = acknowledgedLabels[cacheKey]; else delete S.previewLabels[cacheKey];
        if (!label) failedDeletes[cacheKey] = true;
        schedule();
      }
      return !!reply.ok;
    });
    pendingMutations[cacheKey] = mutation;
    return mutation.promise;
  }
  function clearAllPreviewLabels() {
    clearRequested = true;
    S.previewLabels = Object.create(null);
    notifyPreviewStore('clear').then(function (reply) { if (reply.ok) acknowledgedLabels = Object.create(null); });
    each(kItemSelector, null, function (li) { clearPreviewDisplay(li); closePreviewEditor(li); });
  }
  notifyPreviewStore('hello').then(function (reply) {
    if (!reply.ok || S.previewStoreResult !== receiveStoreResult) return;
    acknowledgedLabels = Object.create(null);
    Object.keys(S.previewLabels).forEach(function (key) {
      if (!storeEdits[key]) delete S.previewLabels[key];
    });
    Object.keys(reply.labels || {}).forEach(function (id) {
      acknowledgedLabels[previewCacheKey(id)] = reply.labels[id];
      if (!clearRequested && !storeEdits[previewCacheKey(id)]) S.previewLabels[previewCacheKey(id)] = reply.labels[id];
    });
    schedule();
  });
  function reconcilePreviewLabels(views) {
    // A native full-list refresh replaces viewLists without deleting from the
    // old items array. Only a complete, populated clipboard snapshot proves an
    // ID absent: empty, deferred, incremental and category views may be partial.
    var clipboardViews = views.filter(function (view) {
      return view && view.config && ko.unwrap(view.config.datasource) === 7;
    });
    if (clipboardViews.length !== 1) return;
    var view = clipboardViews[0], items = ko.unwrap(view.items);
    if (ko.unwrap(view.messageViewModel) || view.category ||
        !view.config.header || ko.unwrap(view.config.header.template) !== kClipboardHeader ||
        ko.unwrap(view.isItemsBindingDeferred) || ko.unwrap(view.isIncrementalLoading) ||
        !Array.isArray(view.itemsToBind) || !Array.isArray(items) || !items.length ||
        items.length !== view.itemsToBind.length || ko.unwrap(view.totalCategoryItemCount) > items.length) return;
    var ids = Object.create(null);
    if (!items.every(function (item) {
      var id = itemId(item); if (!id) return false;
      ids[previewCacheKey(id)] = true; return true;
    }) || !view.itemsToBind.every(function (item) { return ids[previewCacheKey(itemId(item))]; })) return;
    var removed = Object.create(null);
    Object.keys(S.previewLabels).forEach(function (key) {
      if (!ids[key]) removed[key.substring(3)] = true;
    });
    Object.keys(removed).forEach(function (id) { setPreviewLabel(id, ''); });
    if (S.previewEditor && !ids[previewCacheKey(S.previewEditor.id)]) S.previewEditor.close();
  }
  function showPreviewDisplay(li, id) {
    var label = getPreviewLabel(id);
    if (label && !isPreviewRevealed(id)) updatePreviewDisplay(li, label);
    else clearPreviewDisplay(li);
  }

  function clearPreviewDisplay(li) {
    if (!li) return;
    li.classList.remove('winv-has-preview-label');
    each('.winv-preview-label', li,
      function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
  }

  function updatePreviewDisplay(li, label) {
    var content = li.querySelector('.clipboard-history-items-list-item-content');
    if (!content) return;
    var preview = content.querySelector('.winv-preview-label');
    if (!preview) {
      preview = document.createElement('div');
      preview.className = 'winv-preview-label';
      preview.setAttribute('aria-hidden', 'true');
      var actions = content.querySelector('.clipboard-history-items-list-item-actions-primary-view');
      content.insertBefore(preview, actions || null);
    }
    if (preview.textContent !== label) preview.textContent = label;
    li.classList.add('winv-has-preview-label');
  }

  function stopPreviewEvent(e) { e.stopPropagation(); }

  function registerPreviewControl(element) {
    element.tabIndex = 0;
    // Win+V's tabindex binding adds this separately. Native focus validation
    // does not recognize a plain tabindex on a dynamically inserted control.
    element.setAttribute('data-suggestionui-clickable', String(element.tabIndex));
    element.setAttribute('data-custom-tabindex', '2');
  }

  function nativeCompletion(operation) {
    // Host promises can reject or never acknowledge focus on unsupported
    // versions. Bound our cleanup queue without allowing an unhandled rejection.
    return new Promise(function (resolve) {
      var timer = setTimeout(resolve, 1500);
      Promise.resolve(operation).then(done, done);
      function done() { clearTimeout(timer); resolve(); }
    });
  }

  function previewInputPalette(editor) {
    var canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
    var context = canvas.getContext('2d');
    function color(value) {
      if (!value) return null;
      context.fillStyle = '#010203'; context.fillStyle = value; var first = context.fillStyle;
      context.fillStyle = '#040506'; context.fillStyle = value;
      if (first !== context.fillStyle) return null;
      context.clearRect(0, 0, 1, 1); context.fillRect(0, 0, 1, 1);
      var rgba = context.getImageData(0, 0, 1, 1).data;
      return { r: rgba[0], g: rgba[1], b: rgba[2], a: rgba[3] / 255 };
    }
    function over(front, back) {
      var alpha = front.a + back.a * (1 - front.a), result = { a: alpha };
      ['r', 'g', 'b'].forEach(function (key) {
        result[key] = alpha ? Math.round((front[key] * front.a + back[key] * back.a * (1 - front.a)) / alpha) : 0;
      });
      return result;
    }
    function luminance(c) {
      var channels = [c.r, c.g, c.b].map(function (value) {
        value /= 255; return value <= .04045 ? value / 12.92 : Math.pow((value + .055) / 1.055, 2.4);
      });
      return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
    }
    function contrast(a, b) {
      var x = luminance(a), y = luminance(b);
      return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
    }
    var style = getComputedStyle(editor), host = editor.closest('.suggestion-ui-floating,.suggestion-ui-docked') || document.body;
    // A theme's menu sets the editor's own colors; otherwise follow Windows' tokens.
    function token(name) { return color(style.getPropertyValue(name).trim()); }
    var foreground = token('--winv-preview-foreground') || token('--foreground-primary-rest-color') ||
      color(getComputedStyle(host).color) || { r: 0, g: 0, b: 0, a: 1 };
    var white = { r: 255, g: 255, b: 255, a: 1 }, black = { r: 0, g: 0, b: 0, a: 1 };
    var background = { r: 0, g: 0, b: 0, a: 0 };
    for (var element = editor; element && background.a < .999; element = element.parentElement) {
      var layer = color(getComputedStyle(element).backgroundColor);
      if (layer) background = over(background, layer);
    }
    background = over(background, luminance(foreground) > .5 ? black : white);
    var field = token('--winv-preview-field') || token('--search-box-background');
    if (field) background = over(field, background);
    foreground = over(foreground, background);
    if (contrast(foreground, background) < 4.5) {
      foreground = contrast(black, background) >= contrast(white, background) ? black : white;
    }
    return { foreground: foreground, background: background };
  }

  function previewColorCss(color) { return 'rgb(' + color.r + ',' + color.g + ',' + color.b + ')'; }

  function delegatePreviewInput(editor, input) {
    var d = delegation, closed = false, saved = null, subs = [], positionFrame = 0, focusedControl = input;
    var target = { htmlTextBinding: ko.observable(input.value), htmlTextBox: input };
    var palette = previewInputPalette(editor), restoreNativeColors = null;
    function paintColors() {
      input.style.backgroundColor = previewColorCss(palette.background);
      if (input.parentNode && input.parentNode.classList.contains('winv-preview-field')) input.parentNode.style.backgroundColor = input.style.backgroundColor;
      input.style.color = input.classList.contains('winv-native-text') ? 'transparent' : previewColorCss(palette.foreground);
    }
    paintColors();
    function owns() { return d && d.htmlDelegationTarget === target; }
    function call(method, args) {
      try { return nativeCompletion(d[method].apply(d, args || [])); }
      catch (e) { return Promise.resolve(); }
    }
    function usable() {
      return d && d.bridge1 && typeof d.startDelegationAsync === 'function' &&
        typeof d.stopDelegationAsync === 'function' && typeof d.setTextBoxContent === 'function' &&
        ko.isWriteableObservable(d.isSearchBoxVisible) && ko.isWriteableObservable(d.isDelegationRequested) &&
        ko.isWriteableObservable(d.isUserWorkingOnDelegationTextBox) &&
        (!d.isNativeBridgeCapableOfInputDelegation || ko.unwrap(d.isNativeBridgeCapableOfInputDelegation));
    }
    function checkPosition() {
      if (closed || !owns() || !ko.unwrap(d.isDelegationTextBoxOpen) ||
          typeof d.getTextBoxPositionAndSize !== 'function' || !d.textBoxPositionAndSize) return;
      // Knockout may recreate a retained item's row. Reattach the same input
      // before comparing geometry, so a temporary detached rectangle is not
      // mistaken for a scroll/filter movement.
      if (!document.documentElement.contains(input) &&
          (!S.previewEditor || S.previewEditor.element !== editor || !S.previewEditor.reattach())) return;
      // A retained ID's new row initializes its preview asynchronously. Keep
      // the editor/draft until that row has a final type and stable geometry.
      if (S.previewEditor && S.previewEditor.element === editor &&
          previewType(ko.dataFor(S.previewEditor.row)) === 0) return;
      // This is the same geometry Windows caches when it configures its native
      // overlay (including RTL/text scaling). Scroll/filter changes do not call
      // native onWindowResize. Close instead of repainting from hidden HTML text.
      var current, configured = d.textBoxPositionAndSize;
      try { current = d.getTextBoxPositionAndSize(); }
      catch (e) {
        if (S.previewEditor && S.previewEditor.element === editor) S.previewEditor.close();
        return;
      }
      if (['left', 'top', 'width', 'height'].some(function (key) {
        return Math.abs(current[key] - configured[key]) >= 1;
      }) && S.previewEditor && S.previewEditor.element === editor) S.previewEditor.close();
    }
    function watchPosition() {
      positionFrame = 0;
      if (closed) return;
      checkPosition();
      if (!closed) positionFrame = requestAnimationFrame(watchPosition);
    }
    // Element scroll events do not bubble. Capture them at document/window,
    // and also check frames for layout shifts without a scrolling event.
    document.addEventListener('scroll', checkPosition, true);
    window.addEventListener('scroll', checkPosition, true);
    positionFrame = requestAnimationFrame(watchPosition);
    function focus(event) {
      if (closed) return;
      // Native empty-text handling focuses a default list item. Keep this modal
      // editor's focus bounded, including that host callback and mouse focus.
      if (!editor.contains(event.target)) { input.focus(); return; }
      focusedControl = event.target;
      if (owns()) d.isUserWorkingOnDelegationTextBox(event.target === input);
    }
    document.addEventListener('focusin', focus, true);
    function outsidePointer(event) {
      if (!closed && !editor.contains(event.target) && S.previewEditor && S.previewEditor.element === editor) S.previewEditor.close();
    }
    document.addEventListener('pointerdown', outsidePointer, true);
    document.addEventListener('mousedown', outsidePointer, true);
    subs.push(target.htmlTextBinding.subscribe(function (text) {
      if (closed) return;
      input.value = String(text).substring(0, input.maxLength);
      if (input.value !== text && owns()) {
        try { d.setTextBoxContent(input.value); } catch (e) {}
      }
    }));
    input.addEventListener('input', function () {
      target.htmlTextBinding(input.value);
      if (owns()) { try { d.setTextBoxContent(input.value); } catch (e) {} }
    });
    var ready = Promise.resolve();
    var supported = usable();
    if (supported) {
      // The host paints a separate native textbox. Its empty-text background
      // must be opaque too; a CSS-only preview cannot verify that surface.
      if (typeof d.openDelegationTextBox === 'function') {
        var nativeOpen = d.openDelegationTextBox;
        var nativeOpenOwn = Object.getOwnPropertyDescriptor(d, 'openDelegationTextBox');
        var openForPreview = function (options) {
          if (this === d && owns()) {
            palette = previewInputPalette(editor); paintColors();
            options = Object.assign({}, options, { foreground: palette.foreground,
              background: palette.background, backgroundWithEmptyText: palette.background });
          }
          return nativeOpen.call(this, options);
        };
        d.openDelegationTextBox = openForPreview;
        restoreNativeColors = function () {
          if (d.openDelegationTextBox !== openForPreview) return;
          if (nativeOpenOwn) Object.defineProperty(d, 'openDelegationTextBox', nativeOpenOwn);
          else delete d.openDelegationTextBox;
        };
      }
      ready = Promise.resolve(d.__winvPreviewPending).then(function () {
        if (closed) return;
        saved = { target: d.htmlDelegationTarget, visible: d.isSearchBoxVisible(),
          requested: d.isDelegationRequested(), working: d.isUserWorkingOnDelegationTextBox(),
          keys: ko.unwrap(d.isKeyNotificationRequested) };
        return saved.requested ? call('stopDelegationAsync', [7]) : null;
      }).then(function () {
        if (closed || !saved) return;
        // SearchViewModel passes this exact target to startDelegationAsync.
        // DelegationEvent.TextBoxFocusChange=7; its expected-state computed also
        // requires isSearchBoxVisible, even for a clipboard-only text editor.
        d.isSearchBoxVisible(true);
        return call('startDelegationAsync', [target, 7]);
      }).then(function () {
        if (!closed && owns() && ko.isObservable(d.shouldHtmlDelegationTargetHideText)) {
          function hideText(hide) {
            input.classList.toggle('winv-native-text', !!hide); paintColors();
            // The native textbox does not receive the HTML selection, and EdgeHTML
            // paints selected text even when it is transparent. Collapse it so
            // only the native text shows and typing continues after the label.
            if (hide) { try { input.setSelectionRange(input.value.length, input.value.length); } catch (e) {} }
          }
          hideText(d.shouldHtmlDelegationTargetHideText());
          subs.push(d.shouldHtmlDelegationTargetHideText.subscribe(hideText));
        }
      }).catch(function () { /* Unsupported host: retain ordinary HTML editing. */ });
      if (ko.isObservable(d.isViewPresentedToUsers)) {
        subs.push(d.isViewPresentedToUsers.subscribe(function (visible) {
          if (!visible && S.previewEditor && S.previewEditor.element === editor) S.previewEditor.close();
        }));
      }
    }
    function release() {
      if (closed) return;
      closed = true;
      if (positionFrame) cancelAnimationFrame(positionFrame);
      document.removeEventListener('scroll', checkPosition, true);
      window.removeEventListener('scroll', checkPosition, true);
      document.removeEventListener('focusin', focus, true);
      document.removeEventListener('pointerdown', outsidePointer, true);
      document.removeEventListener('mousedown', outsidePointer, true);
      subs.forEach(function (sub) { sub.dispose(); });
      input.classList.remove('winv-native-text'); paintColors();
      if (restoreNativeColors) restoreNativeColors();
      if (!supported) return;
      // Stop synchronously to invalidate a pending start before the DOM goes
      // away. Serialize acknowledgements/restoration before another editor.
      var stopped = owns() ? call('stopDelegationAsync', [7]) : Promise.resolve();
      var pending = ready.then(function () { return stopped; }).then(function () {
        if (!saved) return;
        if (owns()) return call('stopDelegationAsync', [7]);
      }).then(function () {
        if (!saved || d.htmlDelegationTarget) return;
        d.isSearchBoxVisible(saved.visible);
        var restore = saved.requested && saved.target &&
          document.documentElement.contains(saved.target.htmlTextBox) && ko.unwrap(d.isViewPresentedToUsers);
        return (restore ? call('startDelegationAsync', [saved.target, 7]) : Promise.resolve()).then(function () {
          d.isUserWorkingOnDelegationTextBox(restore ? saved.working : false);
          if (saved.keys === false && typeof d.stopKeyNotification === 'function') d.stopKeyNotification();
        });
      }).catch(function () { /* Cleanup must not affect native panel operations. */ });
      d.__winvPreviewPending = pending;
      pending.then(function () { if (d.__winvPreviewPending === pending) delete d.__winvPreviewPending; });
    }
    release.checkPosition = checkPosition;
    release.restoreFocus = function () { (editor.contains(focusedControl) ? focusedControl : input).focus(); };
    return release;
  }

  function consumeKeyRelease(key) {
    // The host synthesizes keyup on the *new* active element after save/cancel.
    // In particular native Escape keyup would otherwise collapse the panel.
    var timer = setTimeout(remove, 1500);
    function remove() { clearTimeout(timer); document.removeEventListener('keyup', release, true); }
    function release(e) {
      if (e.key !== key) return;
      e.preventDefault(); e.stopImmediatePropagation(); remove();
    }
    document.addEventListener('keyup', release, true);
  }

  function closePreviewEditor(li) {
    if (S.previewEditor && S.previewEditor.row === li) { S.previewEditor.close(); return; }
    each('.winv-preview-editor', li, function (e) {
      if (e.parentNode) e.parentNode.removeChild(e);
    });
    li.classList.remove('winv-preview-editing');
  }

  function openPreviewEditor(li, id, currentLabel, group) {
    if (S.previewEditor && S.previewEditor.row === li) return;
    if (S.previewEditor) S.previewEditor.close();
    S.pasteChord = null;
    stopSearchDelegation();
    S.focusSearch = false;
    var editor = document.createElement('div');
    editor.className = 'winv-preview-editor';
    editor.setAttribute('role', 'group');
    editor.setAttribute('aria-label', 'Custom preview label');
    var input = document.createElement('input');
    input.className = 'winv-preview-menu-input';
    input.type = 'text';
    input.maxLength = 160;
    input.value = currentLabel || '';
    input.placeholder = 'Preview label';
    input.setAttribute('aria-label', 'Custom preview label');
    registerPreviewControl(input);
    var buttons = document.createElement('div');
    buttons.className = 'winv-preview-editor-buttons';
    function button(text, action, className) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = className || '';
      b.textContent = text;
      registerPreviewControl(b);
      b.addEventListener('click', function (e) {
        e.preventDefault();
        stopPreviewEvent(e);
        action();
      });
      return b;
    }
    var saving = false;
    var error = document.createElement('div');
    error.className = 'winv-preview-save-error'; error.setAttribute('role', 'alert');
    function commit(label) {
      if (saving) return;
      saving = true; save.disabled = true; if (clear) clear.disabled = true;
      error.textContent = '';
      setPreviewLabel(id, label, true).then(function (ok) {
        saving = false; save.disabled = false; if (clear) clear.disabled = false;
        if (S.previewEditor !== session) return;
        if (!ok) { error.textContent = 'Could not save the label. Try again.'; return; }
        showPreviewDisplay(li, id);
        closePreviewEditor(li);
        refreshPreviewMenu(li, id, label || null);
      });
    }
    var save = button('Save', function () { commit(input.value.replace(/^\s+|\s+$/g, '')); }, 'winv-preview-save');
    var clear = currentLabel ? button('Clear', function () { commit(''); }, 'winv-preview-clear') : null;
    var cancel = button('Cancel', function () { closePreviewEditor(li); }, 'winv-preview-cancel');
    if (clear) buttons.appendChild(clear);
    buttons.appendChild(save);
    buttons.appendChild(cancel);
    var field = document.createElement('div');
    field.className = 'winv-preview-field';
    field.appendChild(input);
    input.addEventListener('focus', function () { field.classList.add('winv-preview-field-focus'); });
    input.addEventListener('blur', function () { field.classList.remove('winv-preview-field-focus'); });
    editor.appendChild(field);
    editor.appendChild(buttons);
    editor.appendChild(error);
    // Only the Set/Edit cell opens the full-width form. Opening the native menu
    // does not create or focus a textbox, or request native text delegation.
    li.classList.add('winv-preview-editing');
    group.appendChild(editor);
    var releaseDelegation = delegatePreviewInput(editor, input);
    var session = { row: li, id: id, element: editor, group: group, checkPosition: releaseDelegation.checkPosition, reattach: function () {
      if (!list || !(ko.unwrap(list.items) || []).some(function (item) { return itemId(item) === id; })) return false;
      var replacement = null;
      each(kItemSelector, null, function (row) {
        if (replacement) return;
        var item = ko.dataFor(row);
        if (itemId(item) === id && isPinned(item) &&
            (isTextHistoryItem(item) || previewType(item) === 0)) replacement = row;
      });
      if (!replacement) return false;
      var secondary = replacement.querySelector('.clipboard-history-items-list-item-actions-secondary-view');
      if (!secondary) return false;
      removePreviewCells(secondary, group);
      li.classList.remove('winv-preview-editing');
      li = replacement; session.row = li;
      li.classList.add('winv-preview-editing');
      if (group.parentNode !== secondary) secondary.appendChild(group);
      updatePreviewActionCount(li, secondary, true);
      releaseDelegation.restoreFocus();
      return true;
    }, close: function () {
      releaseDelegation();
      if (editor.parentNode) editor.parentNode.removeChild(editor);
      li.classList.remove('winv-preview-editing');
      if (S.previewEditor === session) S.previewEditor = null;
      group.__winvPreviewLabel = undefined;
      if (document.documentElement.contains(li)) refreshPreviewMenu(li, id, getPreviewLabel(id));
      if (li.contains(document.activeElement) || document.activeElement === document.body) li.focus();
    } };
    S.previewEditor = session;
    editor.addEventListener('click', stopPreviewEvent);
    editor.addEventListener('keydown', function (e) {
      stopPreviewEvent(e);
      if (e.isComposing || e.keyCode === 229 ||
          delegation && ko.unwrap(delegation.isCompositionStartedOnDelegationTextBox)) return;
      if (e.key === 'Tab' && !e.altKey && !e.ctrlKey) {
        e.preventDefault(); consumeKeyRelease(e.key);
        var controls = Array.prototype.slice.call(editor.querySelectorAll('input,button:not(:disabled)'));
        var next = (controls.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + controls.length) % controls.length;
        controls[next].focus();
      } else if (e.key === 'Enter' && (e.target === input || e.target.tagName === 'BUTTON')) {
        e.preventDefault(); consumeKeyRelease(e.key);
        (e.target === input ? save : e.target).click();
      } else if (e.key === 'Escape') {
        e.preventDefault(); consumeKeyRelease(e.key); closePreviewEditor(li);
      }
    });
    editor.addEventListener('keyup', stopPreviewEvent);
    input.focus();
    input.select();
  }

  function updatePreviewActionCount(li, secondary, customAction) {
      var cellCount = 0;
      Array.prototype.forEach.call(secondary.children, function (child) {
        if (child.classList.contains('clipboard-history-items-list-item-action')) cellCount++;
      });
      if (!customAction) { restorePreviewActionCount(li); return; }
      li.classList.add('winv-preview-menu-open');
      if (!li.__winvPreviewActionCount) {
        li.__winvPreviewActionCount = {
          value: li.style.getPropertyValue('--secondary-view-item-count'),
          priority: li.style.getPropertyPriority('--secondary-view-item-count')
        };
      }
      var count = String(cellCount);
      if (li.style.getPropertyValue('--secondary-view-item-count') !== count) {
        li.style.setProperty('--secondary-view-item-count', count);
      }
      // Width of the content's "..." column (and border), which the open menu
      // must leave visible so it can be closed again, at whatever item scale.
      var content = li.querySelector('.clipboard-history-items-list-item-content');
      var primary = content && content.querySelector('.clipboard-history-items-list-item-actions-primary-view');
      if (primary && primary.offsetWidth) {
        var strip = Math.ceil(primary.offsetWidth + content.offsetWidth - content.clientWidth) + 'px';
        if (li.style.getPropertyValue('--winv-preview-strip') !== strip) li.style.setProperty('--winv-preview-strip', strip);
      }
  }

  function refreshPreviewMenu(li, id, label) {
    var secondary = li.querySelector('.clipboard-history-items-list-item-actions-secondary-view');
    var existing = secondary && secondary.querySelector('.winv-preview-menu-actions');
    var currentLabel = label || '';
    var menuKey = currentLabel + (label && isPreviewRevealed(id) ? '|revealed' : '');
    if (!secondary) {
      restorePreviewActionCount(li);
      return;
    }
    if (existing && (existing.__winvPreviewLabel === menuKey ||
        S.previewEditor && S.previewEditor.group === existing)) {
      updatePreviewActionCount(li, secondary, true);
      return;
    }
    removePreviewCells(secondary, null);
    if (!isPinned(ko.dataFor(li)) || !isTextHistoryItem(ko.dataFor(li))) {
      updatePreviewActionCount(li, secondary, false);
      return;
    }
    // Icon cells that match the native actions: one opens the editor (Set or
    // Edit), and a saved label adds a second that toggles the original preview.
    function cell(glyph, text, className, action) {
      var c = document.createElement('li');
      c.className = 'clipboard-history-items-list-item-action winv-preview-menu-actions ' + className;
      c.setAttribute('role', 'cell');
      c.setAttribute('aria-label', text);
      c.setAttribute('data-tooltip', text);
      registerPreviewControl(c);
      var icon = document.createElement('span');
      icon.className = 'clipboard-history-items-list-item-action-icon winv-preview-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = glyph;
      c.appendChild(icon);
      c.addEventListener('click', function (event) {
        stopPreviewEvent(event);
        if (S.previewEditor && S.previewEditor.group === c) return;
        event.preventDefault(); action();
      });
      c.addEventListener('keydown', function (event) {
        if (S.previewEditor && S.previewEditor.group === c) return;
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
          event.preventDefault(); stopPreviewEvent(event); consumeKeyRelease(event.key); c.click();
        }
      });
      return c;
    }
    var group = cell('\uE70F', label ? 'Edit preview label' : 'Set preview label', 'winv-preview-edit-cell', function () {
      openPreviewEditor(li, id, getPreviewLabel(id), group);
    });
    group.__winvPreviewLabel = menuKey;
    secondary.appendChild(group);
    if (label) {
      var revealed = isPreviewRevealed(id);
      secondary.appendChild(cell(revealed ? '\uED1A' : '\uE890', revealed ? 'Show preview label' : 'Show original text',
        'winv-preview-reveal-cell', function () {
          var key = previewCacheKey(id);
          if (revealed) delete S.previewRevealed[key]; else S.previewRevealed[key] = true;
          showPreviewDisplay(li, id);
          refreshPreviewMenu(li, id, label);
          // Close the menu like a native action, so the row shows the result.
          var item = ko.dataFor(li);
          if (item && typeof item.hideSecondaryViewAsync === 'function') {
            try { Promise.resolve(item.hideSecondaryViewAsync()).catch(function () {}); } catch (e) {}
          }
        }));
    }
    updatePreviewActionCount(li, secondary, true);
  }

  function removePreviewCells(secondary, keep) {
    each('.winv-preview-menu-actions', secondary, function (e) {
      if (e !== keep && e.parentNode) e.parentNode.removeChild(e);
    });
  }

  function syncPreviewLabels(items) {
    if (!labelsEnabled) return;
    (items || []).forEach(function (item) {
      var id = itemId(item);
      if (!id || !ko.isObservable(item.isPinned)) return;
      if (!isPinned(item) || isReadyNonTextHistoryItem(item)) setPreviewLabel(id, '');
    });

    each(kItemSelector, null, function (li) {
      var item = ko.dataFor(li);
      if (!item || !ko.isObservable(item.isPinned)) {
        clearPreviewDisplay(li);
        closePreviewEditor(li);
        each('.winv-preview-menu-actions', li, function (e) { e.parentNode.removeChild(e); });
        restorePreviewActionCount(li);
        return;
      }
      var id = itemId(item);
      if (!id || !isPinned(item) || !isTextHistoryItem(item)) {
        clearPreviewDisplay(li);
        if (id && isPinned(item) && previewType(item) === 0 &&
            S.previewEditor && S.previewEditor.id === id && S.previewEditor.row === li) return;
        closePreviewEditor(li);
        each('.winv-preview-menu-actions', li, function (e) {
          if (e.parentNode) e.parentNode.removeChild(e);
        });
        restorePreviewActionCount(li);
        return;
      }
      showPreviewDisplay(li, id);
      refreshPreviewMenu(li, id, getPreviewLabel(id));
    });
  }

    function clearSearch(input) {
      S.query = '';
      S.focusSearch = false;
      input.value = '';
      if (S.queryObs) S.queryObs('');
      stopSearchDelegation();
      if (typeof input.focus === 'function') input.focus();
      startSearchDelegation(input);
      if (S.runPassSync) S.runPassSync();
      else if (S.pinnedPass) S.pinnedPass();
    }

    function ensureSearchBox(header) {
      var wrap = header.querySelector('.winv-search-wrap');
      if (!config.clipboardSearch) {
        if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
        stopSearchDelegation();
        S.query = '';
        S.focusSearch = false;
        S.searchInput = null;
        return null;
      }
      var input, clearBtn;
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'winv-search-wrap';
        input = document.createElement('input');
        input.type = 'text';
        input.className = 'winv-search-input js-exclude-default-focus js-exclude-up-down-focus';
        input.setAttribute('placeholder', 'Search clipboard...');
        input.setAttribute('aria-label', 'Search clipboard');
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('spellcheck', 'false');
        input.addEventListener('focus', function () {
          wrap.classList.add('winv-search-focused');
          startSearchDelegation(input);
        });
        input.addEventListener('mousedown', function () {
          startSearchDelegation(input);
        });
        input.addEventListener('blur', function () {
          wrap.classList.remove('winv-search-focused');
        });
        input.addEventListener('input', function () {
          var s = window.__winvPanelTweaks;
          if (!s) return;
          s.query = input.value;
          s.focusSearch = false;
          if (s.runPassSync) s.runPassSync();
          else if (s.pinnedPass) s.pinnedPass();
        });
        input.addEventListener('keydown', function (e) {
          var s = window.__winvPanelTweaks;
          if (!s) return;
          // Let Alt+1..9 bubble/capture to the quick-paste handler.
          if (e.altKey) return;
          var kc = e.keyCode || 0;
          if (kc === 13 || e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            if (s.runPassSync) s.runPassSync();
            if (s.visibleItems && s.visibleItems.length > 0) {
              triggerPaste(s.visibleItems[0]);
            }
            return;
          }
          if (kc === 40 || e.key === 'ArrowDown' || e.key === 'Down') {
            e.preventDefault();
            e.stopPropagation();
            s.focusSearch = false;
            if (s.runPassSync) s.runPassSync();
            if (s.visibleItems && s.visibleItems.length > 0 && typeof s.visibleItems[0].focus === 'function') {
              s.visibleItems[0].focus();
            }
            return;
          }
          if (kc === 27 || e.key === 'Escape' || e.key === 'Esc') return;
          // Keep typing keys inside the input so the page doesn't intercept Space, letters, etc.
          if (!e.ctrlKey && !e.metaKey) {
            e.stopPropagation();
          }
        });
        clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'winv-search-clear js-exclude-default-focus js-exclude-up-down-focus';
        clearBtn.setAttribute('aria-label', 'Clear filter');
        clearBtn.setAttribute('tabindex', '-1');
        clearBtn.textContent = '\u00D7';
        clearBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          clearSearch(input);
        });
        wrap.appendChild(input);
        wrap.appendChild(clearBtn);
        var empty = header.querySelector('.winv-pinned-empty');
        header.insertBefore(wrap, empty || null);
      } else {
        input = wrap.querySelector('.winv-search-input');
        clearBtn = wrap.querySelector('.winv-search-clear');
      }
      if (input && input.value !== S.query) {
        input.value = S.query;
      }
      if (clearBtn) {
        clearBtn.style.display = S.query ? '' : 'none';
      }
      S.searchInput = input;
      return input;
    }

    function updateHeader(header, evl) {
      if (header.classList.contains('winv-pinned-mode') !== !!S.pinnedOnly) header.classList.toggle('winv-pinned-mode');

      var action = header.querySelector('.winv-pinned-action');
      if (action && !config.pinnedButton) {
        action.parentNode.removeChild(action);
        action = null;
      } else if (!action && config.pinnedButton) {
        action = document.createElement('div');
        action.className = 'category-header-action winv-pinned-action';
        var button = document.createElement('button');
        button.className = 'category-header-action-content js-exclude-default-focus js-exclude-up-down-focus';
        button.setAttribute('tabindex', '0');
        button.setAttribute('data-custom-tabindex', '3');
        var text = document.createElement('div');
        text.className = 'category-header-action-content-text';
        text.textContent = 'Pinned';
        button.appendChild(text);
        button.addEventListener('click', function (e) {
          e.stopPropagation();
          var s = window.__winvPanelTweaks;
          if (s) {
            s.focusSearch = false;
            s.pinnedOnly = !s.pinnedOnly;
            if (s.runPassSync) s.runPassSync();
            else if (s.pinnedPass) s.pinnedPass();
          }
        });
        action.appendChild(button);
        // Right after the header text, outside the page's Knockout blocks.
        var label = header.querySelector('.category-header-text');
        header.insertBefore(action, label ? label.nextSibling : header.firstChild);
      }
      if (action) {
        var b = action.firstChild;
        if (b.classList.contains('winv-pinned-on') !== !!S.pinnedOnly) b.classList.toggle('winv-pinned-on');
        if (b.getAttribute('aria-pressed') !== String(!!S.pinnedOnly)) b.setAttribute('aria-pressed', String(!!S.pinnedOnly));
      }

      return ensureSearchBox(header);
    }

    function updateEmptyState(header, evl, visibleCount) {
      var empty = header.querySelector('.winv-pinned-empty');
      var hasAnyPinned = (ko.unwrap(evl.items) || []).some(isPinned);
      var msg = '';
      if (S.pinnedOnly && !hasAnyPinned) {
        msg = 'No pinned items';
      } else if (config.clipboardSearch && S.query && visibleCount === 0) {
        msg = 'No matching items';
      }
      if (msg) {
        if (!empty) {
          empty = document.createElement('div');
          empty.className = 'winv-pinned-empty';
          header.appendChild(empty);
        }
        if (empty.textContent !== msg) empty.textContent = msg;
      } else if (empty && empty.parentNode) {
        empty.parentNode.removeChild(empty);
      }
    }

    // Rebuild the clipboard area as the preset's concept: a search bar with a
    // menu, All and Pinned tabs, typed rows or cards and Alt shortcut chips.
    // Native rows stay in place, so Knockout keeps their order for paste,
    // pinning and deletion, including while a search hides some of them.
    function installTheme() {
      var name = config.theme;
      // Layout, appearance, material, accent, density, corners, motion.
      var defaults = {
        command:  [1,3,1,1,2,2,2], paper: [2,2,1,1,2,3,2],
        studio:   [4,3,1,1,2,2,2], shelf: [3,2,2,1,2,3,3],
        oled:     [1,4,1,1,2,3,1], terminal: [1,3,1,1,2,1,1],
        glass:    [1,2,2,1,2,3,2], neo: [2,2,1,1,2,1,1],
        compact:  [1,1,1,1,1,2,1]
      }[name];
      if (!defaults) return null;
      var controls = [
        ['Layout','List','Grid','Shelf','Split'],
        ['Appearance','System','Light','Dark','OLED'],
        ['Material','Solid','Translucent'],
        ['Accent','Preset','Windows','Custom'],
        ['Density','Compact','Normal','Comfortable'],
        ['Corners','Square','Soft','Round'],
        ['Animation','None','Fade','Slide','Spring']
      ];
      // Accents for light and dark panels; a light panel needs a deeper accent to read.
      var accents = { command:['#4f5bd5','#a5b4fc'], paper:['#c4501b','#e0703a'], studio:['#7be8bb','#7be8bb'],
        shelf:['#7221bd','#b78cff'], oled:['#000000','#ffffff'], terminal:['#0b5a2b','#5dff92'],
        glass:['#1f6feb','#6ea8ff'], neo:['#ffe600','#ffe600'], compact:['#005fb8','#4cc2ff'] };
      // Light and dark colors taken from each concept. sel is the selected row.
      var palettes = {
        command:  [{bg:'#f4f5fb',card:'#ffffff',ink:'#1b1e2b',muted:'#5d6380',line:'#dfe2ee',sel:'#e5e8f8'},
                   {bg:'#151926',card:'#1d2233',ink:'#eceef8',muted:'#9aa1bd',line:'#262b3b',sel:'#2a3047'}],
        paper:    [{bg:'#f7ede1',card:'#fffaf2',ink:'#2b2118',muted:'#6f5e4f',line:'#e3d3c1',sel:'#fffaf2'},
                   {bg:'#241d17',card:'#2f2720',ink:'#f4e9dc',muted:'#b9a794',line:'#3d332a',sel:'#3a3027'}],
        studio:   [{bg:'#f3f4f6',card:'#ffffff',ink:'#16181d',muted:'#5e6470',line:'#e1e3e8',sel:'#e3f7ef'},
                   {bg:'#1c1d21',card:'#26282d',ink:'#eef0f3',muted:'#9a9ea8',line:'#2e3036',sel:'#22352e'}],
        shelf:    [{bg:'#e9defb',card:'#ffffff',ink:'#3b0f5e',muted:'#6d4b8c',line:'#d6c4f2',sel:'#ffffff'},
                   {bg:'#24163a',card:'#33224f',ink:'#f3eaff',muted:'#c2acdf',line:'#40305e',sel:'#3f2b62'}],
        oled:     [{bg:'#ffffff',card:'#ffffff',ink:'#000000',muted:'#555555',line:'#dddddd',sel:'#000000'},
                   {bg:'#000000',card:'#000000',ink:'#ffffff',muted:'#8a8a8a',line:'#2a2a2a',sel:'#ffffff'}],
        terminal: [{bg:'#effaf2',card:'#effaf2',ink:'#0b5a2b',muted:'#2f7a4b',line:'#7cc59a',sel:'#0b5a2b'},
                   {bg:'#03140c',card:'#03140c',ink:'#5dff92',muted:'#3cc46d',line:'#2a8c51',sel:'#5dff92'}],
        glass:    [{bg:'rgba(226,236,252,.86)',card:'rgba(255,255,255,.58)',ink:'#0f1f3a',muted:'#4b5b78',line:'rgba(255,255,255,.9)',sel:'rgba(160,195,255,.55)'},
                   {bg:'rgba(22,28,44,.86)',card:'rgba(255,255,255,.08)',ink:'#eef3ff',muted:'#a9b5cf',line:'rgba(255,255,255,.18)',sel:'rgba(80,140,255,.35)'}],
        neo:      [{bg:'#fbf5e6',card:'#ffffff',ink:'#111111',muted:'#333333',line:'#111111',sel:'#ffffff'},
                   {bg:'#1a1a1a',card:'#2a2a2a',ink:'#ffffff',muted:'#dddddd',line:'#ffffff',sel:'#2a2a2a'}],
        compact:  [{bg:'#eef3fb',card:'#eef3fb',ink:'#1b1b1b',muted:'#5f6b7a',line:'#d6dde8',sel:'#d8e6fa'},
                   {bg:'#1f2228',card:'#1f2228',ink:'#f1f3f6',muted:'#a3abb8',line:'#30343c',sel:'#2a3a52'}]
      };
      // Inverting themes draw the selected row in the text color.
      var inverts = name === 'oled' || name === 'terminal';
      // Segoe Fluent Icons code points and the Terminal type labels.
      var kinds = { img:[0xE91B,'IMG'], url:[0xE71B,'URL'], pin:[0xE718,'PIN'], cmd:[0xE756,'CMD'],
        hex:[0xE790,'HEX'], mail:[0xE715,'MAIL'], file:[0xE7C3,'FILE'], note:[0xE8A5,'TXT'], txt:[0xE8A5,'TXT'] };
      var commandPattern = /^(\$|>|#!|git|npm|npx|pnpm|yarn|node|python3?|py|pip|cargo|go|dotnet|docker|kubectl|ssh|scp|sudo|cd|ls|dir|cat|grep|curl|wget|winget|choco|scoop|pwsh|powershell|cmd|echo|rm|del|mv|cp|mkdir|make|cmake|code|start|set|export)(\s|$)/i;
      var iconFont = '"Segoe Fluent Icons","Segoe MDL2 Assets",sans-serif';
      var saved = config.themeOptions || '', header, listNode, layout, rows = [], selected, lastMedia;
      var style = document.createElement('style'), more = document.createElement('button');
      var all = document.createElement('button'), footer = document.createElement('div');
      var pane = document.createElement('div'), dialog, menu, disposed = false, active = false;
      style.id = 'winv-theme-style';
      document.head.appendChild(style);
      [more, all].forEach(function (b) {
        registerPreviewControl(b);
        b.type = 'button';
        b.onkeydown = activate;
      });
      more.className = 'winv-theme-more js-exclude-default-focus js-exclude-up-down-focus';
      more.title = 'More options';
      more.setAttribute('aria-label', more.title);
      more.setAttribute('aria-haspopup', 'true');
      more.textContent = String.fromCharCode(0xE712);
      more.onclick = function (e) { stopPreviewEvent(e); if (menu) closeMenu(); else openMenu(); };
      all.className = 'category-header-action-content winv-theme-all js-exclude-default-focus js-exclude-up-down-focus';
      all.textContent = 'All';
      all.onclick = function (e) {
        stopPreviewEvent(e);
        if (!S.pinnedOnly) return;
        S.focusSearch = false;
        S.pinnedOnly = false;
        if (S.runPassSync) S.runPassSync();
      };
      footer.className = 'winv-theme-footer';
      footer.setAttribute('aria-hidden', 'true');
      footer.innerHTML = name === 'terminal' ? '<span>Enter Paste</span><span>Esc Close</span>' :
        '<span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Paste</span><span><kbd>Esc</kbd> Close</span>';
      pane.className = 'winv-theme-pane';
      pane.innerHTML = '<div class="winv-theme-media"></div><div class="winv-theme-title"></div>' +
        '<div class="winv-theme-meta"></div><div class="winv-theme-actions"></div>';
      var paneButtons = pane.lastChild;
      var pinButton = paneButtons.appendChild(document.createElement('button'));
      var pasteButton = paneButtons.appendChild(document.createElement('button'));
      [pinButton, pasteButton].forEach(function (b) {
        registerPreviewControl(b); b.type = 'button'; b.onkeydown = activate;
        b.className = 'js-exclude-default-focus js-exclude-up-down-focus';
      });
      pinButton.className += ' winv-theme-pin';
      pinButton.textContent = String.fromCharCode(0xE718);
      pinButton.onclick = function (e) {
        stopPreviewEvent(e);
        var action = pinAction(selected);
        if (action) action.click();
      };
      pasteButton.className += ' winv-theme-paste';
      pasteButton.textContent = 'Paste ↵';
      pasteButton.onclick = function (e) { stopPreviewEvent(e); triggerPaste(selected); };

      function activate(e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault(); stopPreviewEvent(e); consumeKeyRelease(e.key); e.target.click();
        }
      }
      function flag(el, name, on) {
        if (el && el.classList.contains(name) !== !!on) el.classList.toggle(name);
      }
      function attr(el, name, value) {
        if (!el) return;
        if (value == null) { if (el.hasAttribute(name)) el.removeAttribute(name); }
        else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
      }
      function remove(node) { if (node && node.parentNode) node.parentNode.removeChild(node); }

      function options(value) {
        var fields = value.split('.');
        return controls.map(function (choices, i) {
          var n = Number(fields[i]);
          return n > 0 && n < choices.length && n === Math.floor(n) ? n : 0;
        }).concat(/^[0-9a-f]{6}$/.test(fields[7]) ? fields[7] : '3278ff');
      }
      function effective(o, i) { return o[i] || defaults[i]; }
      // The WCAG relative luminance of a #rrggbb color.
      function luminance(hex) {
        return [1, 3, 5].map(function (i) {
          var v = parseInt(hex.substr(i, 2), 16) / 255;
          return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4);
        }).reduce(function (sum, v, i) { return sum + v * [.2126, .7152, .0722][i]; }, 0);
      }
      // Near-black or white text, whichever reads better on the color.
      function inkOn(hex) {
        var l = luminance(hex);
        return (l + .05) / .0566 >= 1.05 / (l + .05) ? '#111111' : '#ffffff';
      }
      function translucent(color, amount) {
        var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
        return m ? 'rgba(' + parseInt(m[1],16) + ',' + parseInt(m[2],16) + ',' + parseInt(m[3],16) + ',' + amount + ')' : color;
      }
      function colors(o) {
        var mode = effective(o, 1), light = mode === 2 || (mode === 1 && !!config.lightTheme);
        var c = Object.assign({}, palettes[name][light ? 0 : 1]);
        if (mode === 4 && !inverts) {
          c = { bg:'#000000', card:'#000000', ink:'#ffffff', muted:'#8a8a8a', line:'#262626', sel:'#1d1d1d' };
          light = false;
        }
        c.accent = [null, accents[name][light ? 0 : 1], 'var(--system-accent-color,#0078d4)', '#' + o[7]][effective(o, 3)];
        c.onAccent = c.accent.charAt(0) === '#' ? inkOn(c.accent) : 'var(--text-on-accent-color,#ffffff)';
        // Menus stay opaque so their text reads over the clips.
        c.solid = c.card.indexOf('rgba') === 0 ? c.bg : c.card;
        if (effective(o, 2) === 2 && config.effects) {
          c.bg = translucent(c.bg, .86);
          c.card = translucent(c.card, .72);
        }
        c.light = light;
        c.radius = [0,0,6,14][effective(o,5)];
        return c;
      }

      function pinAction(row) {
        var found = null;
        if (row) each('.clipboard-history-items-list-item-actions-primary-view .clipboard-history-items-list-item-action', row, function (a) {
          var data = ko.dataFor(a);
          if (data && (data.id === 2 || data.id === 3)) found = a;
        });
        return found;
      }
      // A clip's "..." opens Windows' own action list for it. Themes show that
      // list as a menu over the panel instead of sliding it into the row, so
      // nothing around it moves: a popup beside the "..." in lists and grids,
      // a bar inside the card in Shelf and the preview area in Studio. The
      // actions stay Windows' own; the menu only adds Pin or Unpin.
      var kMenu = '.clipboard-history-items-list-item-actions-secondary-view';
      function moreAction(row) {
        var found = null, pin = pinAction(row);
        if (row) each('.clipboard-history-items-list-item-actions-primary-view>li', row, function (li) {
          var a = li.classList.contains('clipboard-history-items-list-item-action') ? li : li.querySelector('button,.clipboard-history-items-list-item-action');
          if (!found && a && a !== pin) found = a;
        });
        return found;
      }
      function openMenus() {
        var open = [];
        rows.forEach(function (row) { var m = row.querySelector(kMenu); if (m) open.push(m); });
        return open;
      }
      function closeItemMenu(row, refocus) {
        var item = ko.dataFor(row);
        if (S.previewEditor && S.previewEditor.row === row) S.previewEditor.close();
        if (item && typeof item.hideSecondaryViewAsync === 'function') {
          try { Promise.resolve(item.hideSecondaryViewAsync()).catch(function () {}); } catch (e) {}
        }
        if (refocus) row.focus();
      }
      function unplace(menu) {
        ['left','top','width','height'].forEach(function (n) { menu.style.removeProperty(n); });
        attr(menu, 'data-winv-place', null);
        each('.winv-theme-pin-cell', menu, function (c) { remove(c); });
        each('.clipboard-history-items-list-item-action', menu, function (a) { attr(a, 'data-winv-label', null); attr(a, 'data-winv-danger', null); });
      }
      function pinCell(row, menu) {
        var pin = pinAction(row), cell = menu.querySelector('.winv-theme-pin-cell');
        if (!pin) { remove(cell); return; }
        var item = ko.dataFor(row), pinned = item && ko.isObservable(item.isPinned) && item.isPinned.peek();
        if (!cell) {
          cell = document.createElement('li');
          cell.className = 'clipboard-history-items-list-item-action winv-theme-pin-cell';
          cell.setAttribute('role', 'cell'); cell.tabIndex = -1;
          cell.innerHTML = '<span class="clipboard-history-items-list-item-action-icon"></span>';
          registerPreviewControl(cell);
          cell.onclick = function (e) {
            stopPreviewEvent(e);
            var action = pinAction(row);
            closeItemMenu(row, true);
            if (action) action.click();
          };
          cell.onkeydown = activate;
          menu.appendChild(cell);
        }
        var text = pinned ? 'Unpin' : 'Pin', glyph = String.fromCharCode(pinned ? 0xE77A : 0xE718);
        if (cell.firstChild.textContent !== glyph) cell.firstChild.textContent = glyph;
        attr(cell, 'aria-label', text);
      }
      // Places each open menu; it is hidden until placed, so it never jumps.
      function placeMenus() {
        var box = panelBox(), gap = 4, top0 = 0, bottom0 = window.innerHeight;
        // Menus stay inside the visible part of the list, above the key hints.
        var scroller = listNode && listNode.closest && listNode.closest('.expanded-view-content');
        if (scroller) {
          var v = scroller.getBoundingClientRect();
          top0 = Math.max(top0, v.top); bottom0 = Math.min(bottom0, v.bottom);
        }
        bottom0 = Math.min(bottom0, window.innerHeight) - (footer.parentNode ? footer.offsetHeight : 0);
        rows.forEach(function (row) { if (!row.querySelector(kMenu)) flag(row, 'winv-theme-acting', false); });
        openMenus().forEach(function (menu) {
          var row = menu.parentNode, editing = row.classList.contains('winv-preview-editing');
          flag(row, 'winv-theme-acting', true);
          pinCell(row, menu);
          each('.clipboard-history-items-list-item-action', menu, function (a) {
            var t = a.querySelector('.clipboard-history-items-list-item-action-textlabel');
            var label = (t && t.textContent) || a.getAttribute('aria-label') || a.getAttribute('data-tooltip') || '';
            attr(a, 'data-winv-label', label.replace(/^\s+|\s+$/g, ''));
            var icon = a.querySelector('.clipboard-history-items-list-item-action-icon');
            attr(a, 'data-winv-danger', icon && icon.textContent.indexOf('\uE74D') >= 0 ? '' : null);
          });
          var place = layout === 4 && pane.parentNode ? 'pane' : layout === 3 && !editing ? 'bar' : 'pop';
          attr(menu, 'data-winv-place', place);
          var s = menu.style, r = row.getBoundingClientRect();
          if (place === 'pane') {
            var p = pane.getBoundingClientRect();
            s.left = p.left + 'px'; s.top = p.top + 'px'; s.width = p.width + 'px'; s.height = p.height + 'px';
            return;
          }
          if (place === 'bar') {
            s.left = r.left + 'px'; s.width = r.width + 'px'; s.removeProperty('height');
            s.top = (r.bottom - menu.offsetHeight) + 'px';
            return;
          }
          s.removeProperty('width'); s.removeProperty('height');
          // Lists open it under the row's end, grids beside the card's "...".
          var more = moreAction(row), a = layout !== 1 && more && more.offsetWidth ? more.getBoundingClientRect() : r;
          var w = menu.offsetWidth, h = menu.offsetHeight;
          var rtl = document.body.dir === 'rtl', inset = layout === 1 ? 6 : 0;
          var left = rtl ? a.left + inset : a.right - w - inset;
          left = Math.max(box.left + gap, Math.min(left, box.right - w - gap));
          var top = a.bottom + gap;
          // A list row flips the menu above it; a card keeps it over itself.
          if (top + h > bottom0 - gap) top = layout === 1 ? a.top - h - gap : bottom0 - h - gap;
          if (top < top0 + gap) top = Math.max(top0 + gap, bottom0 - h - gap);
          s.left = left + 'px'; s.top = top + 'px';
        });
      }
      // Arrow keys move through the open menu, Escape closes it, and Tab
      // stays inside it. Returns true when the key was handled.
      function menuKeys(e, k) {
        var menu = e.target && e.target.closest && e.target.closest(kMenu);
        var row = menu ? menu.parentNode : rows.indexOf(e.target) >= 0 && e.target.querySelector(kMenu) ? e.target : null;
        if (!row || rows.indexOf(row) < 0) return false;
        menu = row.querySelector(kMenu);
        if (k === 27 || e.key === 'Escape' || e.key === 'Esc') {
          e.preventDefault(); e.stopPropagation(); consumeKeyRelease(e.key);
          closeItemMenu(row, true);
          return true;
        }
        if (k < 37 || k > 40 || e.altKey || e.ctrlKey) return false;
        var items = Array.prototype.filter.call(menu.querySelectorAll('.clipboard-history-items-list-item-action'), function (a) {
          return a.parentNode === menu && a.offsetWidth > 0;
        }).sort(function (x, y) {
          var a = x.getBoundingClientRect(), b = y.getBoundingClientRect();
          return a.top - b.top || a.left - b.left;
        });
        if (!items.length) return false;
        var i = items.indexOf(e.target), back = k === 37 || k === 38;
        var next = items[i < 0 ? (back ? items.length - 1 : 0) : (i + (back ? -1 : 1) + items.length) % items.length];
        e.preventDefault(); e.stopPropagation();
        next.focus();
        return true;
      }
      function contextMenu(e) {
        var row = e.target && e.target.closest && e.target.closest(kItemSelector);
        if (!active || rows.indexOf(row) < 0 || isEditable(e.target)) return;
        e.preventDefault();
        if (row.querySelector(kMenu)) return;
        openMenus().forEach(function (m) { closeItemMenu(m.parentNode); });
        var more = moreAction(row);
        if (more) { row.focus(); more.click(); }
      }
      function outsideClick(e) {
        openMenus().forEach(function (menu) {
          var row = menu.parentNode, more = moreAction(row);
          if (menu.contains(e.target) || (more && more.contains(e.target))) return;
          closeItemMenu(row);
        });
      }
      // Windows keeps more about each clip than its rows show: the files that
      // were copied and the page an image came from. The page's own bridge
      // reads them. Protected and labeled clips are left alone.
      var meta = {}, metaAsked = {}, metaLoading = false;
      function itemKey(id) { return String(id == null ? '' : id).replace(/[{}]/g, '').toLowerCase(); }
      function nativeBridge() {
        for (var v = 12; v >= 0; v--) if (window['NativeBridge_' + v]) return window['NativeBridge_' + v];
        return null;
      }
      function count(list) { return list ? (list.size != null ? list.size : list.length) || 0 : 0; }
      function hostOf(url) {
        var m = /^[a-z][a-z0-9+.-]*:\/\/(?:[^@\/?#]*@)?([^\/?#:]+)/i.exec(String(url || ''));
        return m ? m[1].replace(/^www\./i, '') : '';
      }
      function fileOf(url) {
        var m = /\/([^\/?#]+\.(?:png|jpe?g|gif|webp|bmp|svg|avif|tiff?))(?:[?#]|$)/i.exec(String(url || ''));
        if (!m) return '';
        try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
      }
      function readMeta(item) {
        var key = itemKey(item.id);
        if (!key || meta[key] || item.isDataProtected) return;
        var m = meta[key] = {}, data = item.data, formats = [];
        try { var f = data.availableFormats; for (var i = 0; i < count(f); i++) formats.push(f[i]); } catch (e) { return; }
        function done() { if (!disposed) schedule(); }
        function read(format, call, use) {
          if (formats.indexOf(format) < 0) return;
          try { call().then(function (value) { use(value); done(); }, function () {}); } catch (e) {}
        }
        read('StorageItems', function () { return data.getStorageItemsAsync(); }, function (files) {
          if (count(files)) { m.file = String(files[0].name); m.files = count(files); }
        });
        read('HTML Format', function () { return data.getHtmlFormatAsync(); }, function (html) {
          var source = /SourceURL:(\S+)/.exec(html), image = /<img[^>]+src="([^"]+)"/i.exec(html);
          m.host = m.host || hostOf(source && source[1]) || hostOf(image && image[1]);
          m.name = m.name || fileOf(image && image[1]);
        });
        read('UniformResourceLocatorW', function () { return data.getUriAsync(); }, function (uri) {
          var url = uri && (uri.absoluteUri || uri.rawUri);
          m.host = m.host || hostOf(url); m.name = m.name || fileOf(url);
        });
      }
      function loadMeta() {
        var bridge = nativeBridge();
        if (metaLoading || disposed || !bridge || typeof bridge.getClipboardItemsAsync !== 'function') return;
        metaLoading = true;
        try {
          bridge.getClipboardItemsAsync().then(function (items) {
            metaLoading = false;
            for (var i = 0; i < count(items); i++) readMeta(items[i]);
          }, function () { metaLoading = false; });
        } catch (e) { metaLoading = false; }
      }
      function metaFor(row) {
        var data = ko.dataFor(row), key = data ? itemKey(data.id) : '';
        if (!key) return {};
        if (!meta[key] && !metaAsked[key]) { metaAsked[key] = true; loadMeta(); }
        return meta[key] || {};
      }
      function describe(m, parts) {
        return parts.concat([m.host]).filter(function (p, i, all) { return p && all.indexOf(p) === i; }).join(' · ');
      }
      function imageSize(row) {
        var img = row && row.querySelector('.clipboard-history-items-list-item-imageframe img');
        return img && img.naturalWidth ? img.naturalWidth + ' × ' + img.naturalHeight : '';
      }
      function classify(row) {
        if (row.querySelector('.winv-preview-label')) return { kind:'pin' };
        var m = metaFor(row);
        var frame = row.querySelector('.clipboard-history-items-list-item-imageframe');
        if (frame) {
          var name = m.name || m.file;
          return { kind:'img', named: !!name, caption: name || imageSize(row) || frame.getAttribute('data-tooltip') || 'Image' };
        }
        if (m.file) return { kind:'file', named: true, caption: m.file + (m.files > 1 ? '  +' + (m.files - 1) : '') };
        var node = row.querySelector('.clipboard-history-items-list-item-text');
        var text = node ? node.textContent.replace(/^\s+|\s+$/g, '') : '';
        var hex = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(text);
        if (hex) {
          var h = hex[1].length === 3 ? hex[1].replace(/(.)/g, '$1$1') : hex[1];
          return { kind:'hex', swatch:'#' + h, swatchInk: inkOn('#' + h) };
        }
        if (/^(https?:\/\/|www\.)\S+$/i.test(text) || /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(text)) return { kind:'url' };
        if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(text)) return { kind:'mail' };
        if (commandPattern.test(text)) return { kind:'cmd' };
        // A short single line reads as a note; longer text stays plain.
        return { kind: text.length <= 40 && text.indexOf('\n') < 0 ? 'note' : 'txt' };
      }
      function decorate(row) {
        var info = classify(row), data = ko.dataFor(row);
        var content = row.querySelector('.clipboard-history-items-list-item-content');
        var pinned = info.kind !== 'pin' && data && ko.isObservable(data.isPinned) && data.isPinned.peek();
        attr(row, 'data-winv-row', info.kind);
        attr(row, 'data-winv-pinned', pinned ? '' : null);
        if (info.swatch) {
          if (row.style.getPropertyValue('--winv-swatch') !== info.swatch) row.style.setProperty('--winv-swatch', info.swatch);
          if (row.style.getPropertyValue('--winv-swatch-ink') !== info.swatchInk) row.style.setProperty('--winv-swatch-ink', info.swatchInk);
        } else if (row.style.getPropertyValue('--winv-swatch')) {
          row.style.removeProperty('--winv-swatch'); row.style.removeProperty('--winv-swatch-ink');
        }
        attr(content, 'data-winv-glyph', String.fromCharCode(kinds[info.kind][0]));
        attr(content, 'data-winv-type', kinds[info.kind][1]);
        attr(content, 'data-winv-caption', info.caption || null);
        attr(row, 'data-winv-named', info.named ? '' : null);
      }
      function undecorate(row) {
        attr(row, 'data-winv-row', null); attr(row, 'data-winv-pinned', null); attr(row, 'data-winv-named', null);
        each('.clipboard-history-items-list-item-actions-secondary-view', row, unplace);
        flag(row, 'winv-theme-acting', false);
        row.style.removeProperty('--winv-swatch'); row.style.removeProperty('--winv-swatch-ink');
        var content = row.querySelector('.clipboard-history-items-list-item-content');
        ['data-winv-glyph','data-winv-type','data-winv-caption'].forEach(function (n) { attr(content, n, null); });
      }

      function paint() {
        var o = options(saved), c = colors(o), density = effective(o,4);
        var motion = config.animations ? effective(o,6) : 1;
        var on = 'body.winv-theme-on';
        var list = '.winv-theme-list';
        var row = list + ' .clipboard-history-items-list-item';
        var excl = '';
        var normal = row + excl;
        // Rows of the list layouts and cards of the Grid and Shelf layouts.
        var at = function (layouts, suffix) {
          return layouts.map(function (l) {
            return list + '[data-layout="' + l + '"] .clipboard-history-items-list-item' + excl + (suffix || '');
          }).join(',');
        };
        var rowSel = function (suffix) { return at([1,4], suffix); };
        var cardSel = function (suffix) { return at([2,3], suffix); };
        var lit = rowSel(':focus') + ',' + rowSel(':hover');
        var content = normal + ' .clipboard-history-items-list-item-content';
        var text = normal + ' .clipboard-history-items-list-item-text,' + normal + ' .winv-preview-label';
        var actions = normal + ' .clipboard-history-items-list-item-actions-primary-view';
        var action = normal + ' .clipboard-history-items-list-item-action';
        var chip = normal + '[data-winv-index]:after';
        var scale = ' * var(--expanded-view-scale-ratio,1) * var(--debug-text-scale-factor,1))';
        var u = function (n) { return 'calc(' + n + 'px' + scale; };
        var r = u(c.radius);
        var rowHeight = [0,36,48,60][density], cardHeight = [0,100,128,156][density];
        var shelfHeight = [0,150,180,210][density];
        var kMenu = '.clipboard-history-items-list-item-actions-secondary-view';
        var pop = on + ' ' + list + ' .clipboard-history-items-list-item ' + kMenu;
        var popBg = name === 'glass' ? c.bg : name === 'neo' ? '#ffffff' : c.solid;
        var popHover = inverts ? c.sel : c.accent.charAt(0) === '#' ? translucent(c.accent, c.light ? .18 : .28) : c.sel;
        // Neo's menu is always a white sheet; the others use the theme's own text colors.
        var popInk = name === 'neo' ? '#111111' : c.ink, popMuted = name === 'neo' ? '#333333' : c.muted;
        var popLine = name === 'neo' ? '#111111' : c.line;
        var popLight = popBg.charAt(0) === '#' ? inkOn(popBg) === '#111111' : c.light;
        var danger = popLight ? '#c42b1c' : '#ff99a4';
        // The label editor takes its colors from the menu, not from Windows' light or dark mode.
        var editorVars = '--winv-preview-foreground:' + popInk + ';--winv-preview-field:' + (popLight ? '#ffffff' : 'rgba(0,0,0,.28)') +
          ';--winv-preview-border:' + (popLight ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.32)') + ';--search-box-border:' + (popLight ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.32)') +
          ';--search-box-placeholder:' + popMuted + ';--input-stroke-color-secondary:transparent;--input-button-fill-color-default:' + (popLight ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.06)') +
          ';--input-button-fill-color-hover:' + popHover + ';--input-button-fill-color-pressed:' + popHover +
          ';--winv-preview-accent:' + (name === 'neo' ? '#111111' : c.accent) + ';--winv-preview-on-accent:' + (name === 'neo' ? '#ffffff' : c.onAccent) + ';';
        var menuRow = [0,28,34,38][density], menuFont = density === 1 ? 13 : 14;
        var mono = 'Consolas,"Cascadia Mono",monospace';
        var css = [
          // Panel surface and the native tokens the tabs and header text use. A
          // theme restyles the panel, not what it offers: Windows' own tabs
          // (Emoji, GIF, Symbols, ...) stay, in the theme's colors, and the
          // "Hide tabs" setting still applies to them.
          'body.winv-theme{background:' + c.bg + '!important;color:' + c.ink + ';--foreground-primary-rest-color:' + c.ink +
            ';--foreground-secondary-rest-color:' + c.muted +
            (c.accent.indexOf('--system-accent-color') < 0 ? ';--system-accent-color:' + c.accent + ';--text-on-accent-color:' + c.onAccent : '') + '}',
          'body.winv-theme .expanded-view-top-container{background:transparent!important}',
          '.winv-theme-header{flex-shrink:0!important;display:grid!important;grid-template-columns:auto auto minmax(0,1fr) auto;align-items:center;justify-content:stretch!important;color:' + c.ink + ';padding:' + u(2) + ' 0 0;box-sizing:border-box;max-width:100%}',
          '.winv-theme-header>.category-header-action:not(.winv-pinned-action){display:none!important}',
          '.winv-theme-header.winv-theme-tabs>.category-header-text{display:none}',
          '.winv-theme-header .category-header-text{grid-row:2;grid-column:1 / 4;font-weight:600}',
          // Search with a magnifier, then the menu button on the same line.
          '.winv-theme-header .winv-search-wrap{grid-row:1;grid-column:1 / 4;min-width:0;margin:0 0 ' + u(6) + ';height:' + u(36) +
            ';padding-left:' + u(34) + ';background:' + c.card + '!important;border:1px solid ' + c.line + '!important;border-radius:' + r +
            ';position:relative;box-shadow:none}',
          '.winv-theme-header .winv-search-wrap:before{content:"\\E721";font-family:' + iconFont + ';position:absolute;left:' + u(11) +
            ';top:50%;transform:translateY(-50%);font-size:' + u(15) + ';color:' + c.muted + '}',
          '.winv-theme-header .winv-search-wrap.winv-search-focused{border-color:' + c.accent + '!important}',
          '.winv-theme-header .winv-search-input{font-size:' + u(14) + '}',
          '.winv-theme-header .winv-search-input::-ms-input-placeholder{color:' + c.muted + ';opacity:1}',
          '.winv-theme-header .category-header-text,.winv-theme-header .winv-search-clear,.winv-theme-header .winv-search-input:not(.winv-search-input-hide-text){color:' + c.ink + '!important}',
          '.winv-theme-more{grid-row:1;grid-column:4;background:transparent;color:' + c.ink + ';border:0;border-radius:' + r + ';cursor:pointer;font:' + u(16) + ' ' + iconFont +
            ';width:' + u(36) + ';height:' + u(36) + ';margin:0 0 ' + u(6) + ' ' + u(4) + '}',
          '.winv-theme-header:not(.winv-theme-search)>*{grid-row:1!important}',
          // Windows leaves room above and below its header; the tabs sit close to the rows.
          '.winv-theme-header-host{flex-shrink:0!important;position:-webkit-sticky;position:sticky;top:0;z-index:30;background:' + c.bg + ';margin:0 ' + u(14) + ' ' + u(4) + '!important;padding-top:' + u(10) + '}',
          '.winv-theme-header:not(.winv-theme-search) .winv-theme-more{height:' + u(30) + ';margin-bottom:0}',
          '.winv-theme-more:hover{background:' + c.sel + '}',
          // All and Pinned tabs with an accent underline.
          '.winv-theme-header>.winv-pinned-action{grid-row:2;grid-column:2;margin:0!important}',
          '.winv-theme-header .winv-theme-all{grid-row:2;grid-column:1}',
          '.winv-theme-header .winv-theme-all,.winv-theme-header .winv-pinned-action .category-header-action-content{background:transparent!important;color:' + c.muted +
            '!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:' + u(6) + ' ' + u(10) + ' ' + u(7) + '!important;margin:0 ' + u(4) + ' 0 0;font-size:' + u(14) + ';cursor:pointer;min-width:0}',
          '.winv-theme-header .winv-theme-all.winv-tab-on,.winv-theme-header .winv-pinned-action .category-header-action-content.winv-pinned-on{color:' + c.ink +
            '!important;font-weight:600;box-shadow:inset 0 -' + u(3) + ' 0 ' + c.accent + '!important}',
          '.winv-theme-header .winv-pinned-empty{grid-row:3!important;grid-column:1 / 5;color:' + c.muted + '}',
          // Rows: icon, one line of text, hover actions and the Alt chip.
          list + '{flex-shrink:0!important;padding:' + u(4) + ' 0!important;margin:0 0 0 ' + u(16) + '!important;max-width:100%;background:transparent}',
          normal + '{box-sizing:border-box;position:relative;background:transparent!important;color:' + c.ink + '!important;border-radius:' + r +
            '!important;margin:0!important;height:' + u(rowHeight) + '!important;min-height:0!important;width:auto!important;min-width:0;box-shadow:none!important;overflow:hidden;outline:none}',
          normal + ':before{display:none!important}',
          content + '{display:flex!important;flex-direction:row;align-items:center;min-width:0;box-sizing:border-box;height:100%;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:inherit!important;padding:0 ' + u(10) + '!important;color:inherit}',
          content + ':before{content:attr(data-winv-glyph);flex:0 0 auto;width:' + u(24) + ';margin-right:' + u(10) + ';text-align:center;font:' + u(16) + '/1 ' + iconFont + ';color:' + c.muted + '}',
          normal + '[data-winv-row="hex"] .clipboard-history-items-list-item-content:before{content:"";height:' + u(20) + ';width:' + u(20) + ';margin-left:' + u(2) + ';margin-right:' + u(12) + ';border-radius:' + u(5) + ';background:var(--winv-swatch)}',
          normal + '[data-winv-row="img"] .clipboard-history-items-list-item-content:before{display:none}',
          text + '{display:block!important;flex:1 1 auto;order:1;min-width:0;height:auto!important;max-height:none!important;margin:0!important;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;word-break:normal!important;color:inherit!important;' +
            'font-size:' + u(14) + ';line-height:' + u(20) + ';-webkit-line-clamp:none}',
          normal + ' .winv-preview-label:before{display:none}',
          // A label masks the original text in every layout.
          at([1,2,3,4], '.winv-has-preview-label .clipboard-history-items-list-item-text') + ',' + list + ' .winv-has-preview-label .clipboard-history-items-list-item-text{display:none!important}',
          normal + '[data-winv-row="cmd"] .clipboard-history-items-list-item-text{font-family:' + mono + '}',
          normal + '[data-winv-pinned] .clipboard-history-items-list-item-content:after{content:"\\E840";order:2;flex:0 0 auto;margin:0 ' + u(6) + ';font:' + u(13) + '/1 ' + iconFont + ';color:' + c.accent + '}',
          // An image becomes a thumbnail with its size beside it.
          normal + ' .clipboard-history-items-list-item-imageframe{flex:0 0 auto;order:0;width:' + u(rowHeight * 1.25) + ';height:' + u(rowHeight - 10) + ';margin:0 ' + u(10) + ' 0 0;border-radius:' + u(5) + ';overflow:hidden;display:flex}',
          normal + ' .clipboard-history-items-list-item-imageframe img{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover;border-radius:0}',
          normal + '[data-winv-row="img"] .clipboard-history-items-list-item-content:after,' + normal + '[data-winv-row="file"] .clipboard-history-items-list-item-content:after{content:attr(data-winv-caption);order:1;flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:' + u(14) + '}',
          actions + '{order:3;flex:0 0 auto!important;flex-direction:row!important;align-items:center;justify-content:flex-end;color:inherit}',
          action + '{opacity:0;color:inherit!important;margin:0 ' + u(1) + '!important;padding:' + u(4) + ' ' + u(6) + '!important;transition:opacity 80ms}',
          normal + ':hover .clipboard-history-items-list-item-action,' + normal + ':focus .clipboard-history-items-list-item-action,' + action + ':focus{opacity:1}',
          // In lists the actions float over the row end, so text keeps the full width.
          rowSel(' .clipboard-history-items-list-item-actions-primary-view') + '{position:absolute;top:0;bottom:0;right:' + u(6) + ';z-index:22;border-radius:' + r + '}',
          rowSel('[data-winv-index] .clipboard-history-items-list-item-actions-primary-view') + '{right:' + u(54) + '}',
          rowSel(':hover .clipboard-history-items-list-item-actions-primary-view') + ',' + rowSel(':focus .clipboard-history-items-list-item-actions-primary-view') + '{background:' + c.sel + '}',
          action + ':hover{background:' + translucent(c.ink.length === 7 ? c.ink : '#808080', .12) + '!important;border-color:transparent!important}',
          normal + '[data-winv-index] .clipboard-history-items-list-item-content{padding-left:' + u(10) + '!important;padding-right:' + u(58) + '!important}',
          // The base badge rule skips rows whose label is being edited; themes keep the badge in place.
          chip + '{content:"Alt " attr(data-winv-index)!important;position:absolute!important;box-sizing:border-box;white-space:nowrap;pointer-events:none;font-family:inherit;left:auto!important;right:' + u(10) + '!important;top:50%!important;transform:translateY(-50%);height:auto!important;min-width:0!important;padding:0!important;line-height:' + u(20) +
            '!important;font-size:' + u(13) + '!important;font-weight:400!important;background:transparent!important;color:' + c.muted + '!important;border:0!important;border-radius:' + u(5) + '!important;z-index:21}',
          'body[dir=rtl] ' + chip + '{right:auto!important;left:' + u(10) + '!important}',
          lit + '{background:' + c.sel + '!important}',
          rowSel(':focus') + '{box-shadow:inset 0 0 0 ' + u(2) + ' ' + c.accent + '!important}',
          rowSel(':hover[data-winv-index]:after') + ',' + rowSel(':focus[data-winv-index]:after') + '{background:transparent!important;color:inherit!important}',
          // Card layouts: Grid and Shelf.
          list + '[data-layout="2"]{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-gap:' + u(8) + ';padding:' + u(4) + ' ' + u(2) + '!important}',
          list + '[data-layout="3"]{display:flex!important;flex-flow:row nowrap!important;overflow-x:auto!important;overflow-y:hidden;padding:' + u(4) + ' ' + u(2) + ' ' + u(12) + '!important}',
          list + '[data-layout="3"]>li{flex:0 0 46%!important;margin-right:' + u(8) + '!important}',
          cardSel() + '{height:' + u(cardHeight) + '!important;background:' + c.card + '!important;border:1px solid ' + c.line + '!important}',
          at([3]) + '{height:' + u(shelfHeight) + '!important}',
          cardSel(' .clipboard-history-items-list-item-content') + '{flex-direction:column;align-items:flex-start;justify-content:flex-end;overflow:hidden;padding:' + u(12) + '!important}',
          cardSel(' .clipboard-history-items-list-item-content:before') + '{margin:0 0 auto;width:auto;font-size:' + u(24) + ';color:inherit;text-align:left}',
          cardSel('[data-winv-row="hex"] .clipboard-history-items-list-item-content:before') + '{display:none}',
          cardSel(' .clipboard-history-items-list-item-text') + ',' + cardSel(' .winv-preview-label') + '{flex:0 1 auto;order:1;width:100%;max-height:' + u(54) + ';display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:3;white-space:pre-wrap!important;word-break:normal!important;word-wrap:break-word;overflow-wrap:break-word;font-size:' + u(14) + ';line-height:' + u(18) + '!important;font-weight:600}',
          cardSel('[data-winv-row="hex"]') + '{background:var(--winv-swatch)!important;color:var(--winv-swatch-ink)!important}',
          cardSel('[data-winv-row="hex"] .clipboard-history-items-list-item-text') + '{font-size:' + u(22) + ';line-height:' + u(28) + '!important;max-height:none}',
          // A card image fills the card and keeps its shortcut chip on top.
          cardSel(' .clipboard-history-items-list-item-imageframe') + '{position:absolute;top:0;left:0;right:0;bottom:0;width:auto;height:auto;margin:0;border-radius:0}',
          cardSel('[data-winv-row="img"] .clipboard-history-items-list-item-content:after') + '{display:none}',
          normal + '[data-winv-row="file"] .clipboard-history-items-list-item-no-preview{display:none!important}',
          // A known file name labels an image card, as in the concepts.
          cardSel('[data-winv-named][data-winv-row="img"] .clipboard-history-items-list-item-content:after') + '{display:block!important;position:absolute;left:' + u(10) + ';right:' + u(10) + ';bottom:' + u(8) + ';z-index:3;padding:' + u(3) + ' ' + u(8) + ';background:' + c.card + ';color:' + c.ink + ';border-radius:' + r + ';font-weight:600;font-size:' + u(13) + '}',
          cardSel('[data-winv-row="file"] .clipboard-history-items-list-item-content:after') + '{order:1;width:100%;white-space:normal;font-weight:600}',
          cardSel(' .clipboard-history-items-list-item-actions-primary-view') + '{position:absolute;top:' + u(4) + ';right:' + u(4) + ';z-index:22}',
          cardSel(' .clipboard-history-items-list-item-action') + '{background:' + c.card + '!important;border-radius:' + u(6) + '!important}',
          cardSel('[data-winv-index] .clipboard-history-items-list-item-content') + '{padding:' + u(12) + ' ' + u(12) + ' ' + u(32) + '!important}',
          cardSel('[data-winv-index]:after') + '{top:auto!important;bottom:' + u(8) + '!important;right:' + u(8) + '!important;transform:none;padding:0 ' + u(6) +
            '!important;font-size:' + u(12) + '!important;background:' + translucent(c.light ? '#ffffff' : '#000000', .78) + '!important;color:' + c.ink + '!important;border:1px solid ' + c.line + '!important}',
          cardSel(':focus') + '{box-shadow:0 0 0 ' + u(2) + ' ' + c.accent + '!important;border-color:' + c.accent + '!important}',
          // Split: the list on the left and a preview with actions on the right.
          // The list sits in Windows' centered, shrink-to-fit wrappers, so its width
          // comes from the panel, not from a percentage of them.
          list + '[data-layout="4"]{width:calc((var(--total-width-pixels,100vw) - ' + u(24) + ') * .56)!important;max-width:none!important;margin-left:' + u(12) + '!important;box-sizing:border-box;padding-right:' + u(6) + '!important}',
          on + ' .expanded-view-content-lists-item,' + on + ' .expanded-view-content-lists-item-font-size-container{justify-content:flex-start!important}',
          // The preview has Pin and Paste, so focused rows keep their text width.
          at([4], ':focus .clipboard-history-items-list-item-action') + '{opacity:0}',
          at([4], ':hover .clipboard-history-items-list-item-action') + ',' + at([4], ' .clipboard-history-items-list-item-action:focus') + '{opacity:1}',
          '.winv-theme-pane{position:fixed;z-index:30;box-sizing:border-box;display:flex;flex-direction:column;padding:' + u(4) + ' ' + u(4) + ' ' + u(8) + ' ' + u(10) + ';border-left:1px solid ' + c.line + ';color:' + c.ink + ';font-size:' + u(13) + '}',
          '.winv-theme-media{flex:1 1 auto;min-height:0;overflow:auto;background:' + c.card + ';border-radius:' + r + ';padding:' + u(10) + ';white-space:pre-wrap;word-break:normal;word-wrap:break-word;overflow-wrap:break-word;line-height:1.45}',
          '.winv-theme-media.winv-theme-image{padding:0;overflow:hidden;background:transparent}',
          '.winv-theme-media img{width:100%;height:100%;object-fit:cover;border-radius:' + r + '}',
          '.winv-theme-title{font-size:' + u(15) + ';font-weight:600;margin-top:' + u(8) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
          '.winv-theme-title:empty{display:none}',
          '.winv-theme-meta{color:' + c.muted + ';margin-top:' + u(2) + '}',
          '.winv-theme-actions{display:flex;justify-content:flex-end;margin-top:' + u(8) + '}',
          '.winv-theme-actions button{height:' + u(32) + ';border-radius:' + u(6) + ';cursor:pointer;font:600 ' + u(13) + ' Segoe UI,sans-serif;margin-left:' + u(6) + ';padding:0 ' + u(12) + '}',
          '.winv-theme-pin{background:transparent;color:' + c.ink + ';border:1px solid ' + c.line + ';font-family:' + iconFont + '!important}',
          '.winv-theme-paste{background:' + c.accent + ';color:' + (c.light ? '#ffffff' : '#0d2a1f') + ';border:0}',
          '.winv-theme-actions button:focus{outline:2px solid ' + c.ink + ';outline-offset:1px}',
          // Footer key hints.
          '.winv-theme-footer{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;justify-content:space-between;align-items:center;box-sizing:border-box;height:' + u(36) +
            ';padding:0 ' + u(14) + ';border-top:1px solid ' + c.line + ';background:' + c.bg + ';color:' + c.muted + ';font-size:' + u(12) + '}',
          '.winv-theme-footer kbd{display:inline-block;font:inherit;color:' + c.ink + ';border:1px solid ' + c.line + ';border-radius:' + u(4) + ';padding:0 ' + u(5) + ';margin-right:' + u(4) + ';line-height:' + u(18) + '}',
          on + ' .winv-theme-list.winv-theme-footed{padding-bottom:' + u(44) + '!important}',
          // The menu and the settings view.
          '.winv-theme-menu{position:fixed;z-index:10001;min-width:' + u(160) + ';padding:' + u(4) + ';background:' + (c.light ? '#ffffff' : '#2b2d33') + ';color:' + (c.light ? '#1b1b1b' : '#f3f3f3') +
            ';border:1px solid ' + c.line + ';border-radius:' + u(8) + ';box-shadow:0 8px 24px rgba(0,0,0,.28);font:' + u(14) + ' Segoe UI,sans-serif}',
          '.winv-theme-menu button{display:block;width:100%;text-align:left;background:transparent;color:inherit;border:0;border-radius:' + u(4) + ';padding:' + u(7) + ' ' + u(10) + ';font:inherit;cursor:pointer}',
          '.winv-theme-menu button:hover,.winv-theme-menu button:focus{background:rgba(128,128,128,.2);outline:none}',
          // A clip's own menu (see placeMenus): one menu for every theme, drawn
          // in the theme's colors. Windows' separators give way to a rule above
          // Delete, and the menu stays hidden until it is placed.
          pop + '{position:fixed!important;z-index:45;display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;justify-content:flex-start!important;' +
            'flex:none!important;box-sizing:border-box;min-width:' + u(184) + ';max-width:calc(100vw - 8px)!important;height:auto;margin:0!important;padding:' + u(4) + '!important;overflow:hidden!important;' +
            editorVars + 'background:' + popBg + '!important;color:' + popInk + '!important;border:1px solid ' + popLine + ';border-radius:' + u(Math.max(6, c.radius)) + ';box-shadow:0 ' + u(8) + ' ' + u(24) + ' rgba(0,0,0,.28);' +
            'font-family:inherit;animation:' + (motion > 1 ? 'winv-pop 140ms ease-out both' : 'none') + '!important}',
          pop + ':not([data-winv-place]){visibility:hidden}',
          // EdgeHTML clips a fixed child to a rounded row that hides overflow.
          on + ' ' + list + ' .clipboard-history-items-list-item.winv-theme-acting{overflow:visible!important}',
          pop + '>.clipboard-history-items-list-item-action{display:flex!important;flex:none!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;box-sizing:border-box;' +
            'width:auto!important;min-width:0;height:auto!important;min-height:' + u(menuRow) + ';margin:0!important;padding:0 ' + u(10) + '!important;opacity:1!important;cursor:pointer;color:inherit!important;' +
            'background:transparent!important;border:0!important;border-radius:' + u(Math.max(4, c.radius - 4)) + '!important;box-shadow:none!important;animation:none!important;transform:none!important;outline:none;order:4}',
          pop + '>.clipboard-history-items-list-item-action:hover,' + pop + '>.clipboard-history-items-list-item-action:focus{background:' + popHover + '!important' + (inverts ? ';color:' + c.bg + '!important' : '') + '}',
          pop + ' .clipboard-history-items-list-item-action-icon{flex:0 0 auto!important;display:flex!important;align-items:center;justify-content:center;width:' + u(20) + ';margin:0 ' + u(10) + ' 0 0!important;font-size:' + u(15) + '!important;font-family:' + iconFont + '}',
          pop + ' .clipboard-history-items-list-item-action-textlabel{display:none!important}',
          pop + '>.clipboard-history-items-list-item-action:after{content:attr(data-winv-label);flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:' + u(menuFont) + ';line-height:' + u(20) + '}',
          pop + '>.clipboard-history-items-list-item-action-separator{display:none!important}',
          pop + '>.winv-preview-edit-cell{order:1}',
          pop + '>.winv-preview-reveal-cell{order:2}',
          pop + '>.winv-theme-pin-cell{order:3}',
          pop + '>[data-winv-danger]{order:9;color:' + danger + '!important;margin-top:' + u(5) + '!important;box-shadow:0 -' + u(3) + ' 0 -' + u(2) + ' ' + c.line + '!important}',
          // Label editing happens in the menu: only the form stays.
          on + ' ' + list + ' .winv-preview-editing ' + kMenu + '[data-winv-place="pop"]{width:' + u(280) + '}',
          on + ' ' + list + ' .winv-preview-editing ' + kMenu + '>.clipboard-history-items-list-item-action:not(.winv-preview-edit-cell){display:none!important}',
          on + ' ' + list + ' .winv-preview-editing ' + kMenu + '>.winv-preview-edit-cell{display:block!important;cursor:default;padding:' + u(8) + '!important;background:transparent!important}',
          on + ' ' + list + ' .winv-preview-editing ' + kMenu + '>.winv-preview-edit-cell>.clipboard-history-items-list-item-action-icon,' + on + ' ' + list + ' .winv-preview-editing ' + kMenu + '>.winv-preview-edit-cell:after{display:none!important}',
          on + ' ' + list + ' .winv-preview-editing ' + kMenu + '>.winv-preview-edit-cell:before{content:"Edit label";display:block;font-weight:600;font-size:' + u(15) + ';margin-bottom:' + u(2) + '}',
          on + ' ' + list + ' .winv-preview-editing ' + kMenu + ' .winv-preview-editor:before{content:"Only the label is shown in the list.";display:block;color:' + popMuted + ';font-size:' + u(12) + ';margin-bottom:' + u(8) + '}',
          // Studio: the actions and the label editor take the preview's place.
          pop + '[data-winv-place="pane"]{border:0;border-left:1px solid ' + c.line + ';border-radius:0;box-shadow:none;background:' + c.bg + '!important;padding:' + u(8) + ' ' + u(6) + ' ' + u(8) + ' ' + u(12) + '!important;min-width:0;max-width:none!important}',
          // Shelf: a row of actions along the bottom of the card.
          pop + '[data-winv-place="bar"]{flex-direction:row!important;min-width:0;border-radius:0 0 ' + r + ' ' + r + ';box-shadow:none;border-width:1px 0 0;padding:' + u(4) + '!important}',
          pop + '[data-winv-place="bar"]>.clipboard-history-items-list-item-action{flex:1 1 0!important;flex-direction:column!important;justify-content:center!important;padding:' + u(4) + '!important;min-height:' + u(52) + ';box-shadow:none!important;margin:0!important}',
          pop + '[data-winv-place="bar"] .clipboard-history-items-list-item-action-icon{margin:0 0 ' + u(3) + '!important}',
          list + '[data-layout="3"] .clipboard-history-items-list-item.winv-theme-acting .clipboard-history-items-list-item-content{padding-bottom:' + u(66) + '!important}',
          pop + '[data-winv-place="bar"]>.clipboard-history-items-list-item-action:after{flex:none;font-size:' + u(12) + ';text-align:center;max-width:100%}',
          '@keyframes winv-pop{from{opacity:0;transform:translateY(-' + u(4) + ')}to{opacity:1;transform:none}}',
          '.winv-theme-dialog{position:fixed;top:0;bottom:0;left:0;right:0;z-index:10000;overflow:auto;background:#20232b;color:white;padding:12px;font:14px Segoe UI}',
          '.winv-theme-dialog button{font:inherit;color:inherit;background:#373c48;border:1px solid #707787;border-radius:5px;cursor:pointer;margin:2px;padding:5px}',
          '.winv-theme-dialog button:focus,.winv-theme-more:focus,.winv-theme-all:focus{outline:2px solid currentColor}',
          '.winv-theme-sample{padding:7px;margin:5px 0;overflow:hidden;box-sizing:border-box}',
          '.winv-theme-sample span{display:inline-block;box-sizing:border-box;vertical-align:top;overflow:hidden;white-space:nowrap}'
        ];
        var themed = {
          command: [
            at([1], ':not(:last-child)') + '{border-bottom:1px solid ' + c.line + '!important;border-radius:0!important}',
            lit + '{border-radius:' + r + '!important;box-shadow:inset ' + u(3) + ' 0 0 ' + c.accent + '!important}',
            chip + '{border:1px solid ' + c.muted + '!important;padding:0 ' + u(6) + '!important;color:' + c.ink + '!important}'
          ],
          paper: [
            '.winv-theme-header .winv-search-wrap{background:transparent!important;border-color:transparent transparent ' + c.line + '!important;border-radius:0}',
            normal + '[data-winv-row="pin"]{background:' + (c.light ? '#f9e6ae' : '#4a3c1a') + '!important}',
            normal + '[data-winv-row="cmd"]{background:#262626!important;color:#f1f1f1!important}',
            normal + '[data-winv-row="cmd"] .clipboard-history-items-list-item-content:before{content:"1";font:' + u(14) + '/1 ' + mono + ';color:#a3a3a3;border-right:1px solid #555;padding-right:' + u(10) + ';margin:0 ' + u(10) + ' 0 0}',
            at([2], '[data-winv-row="cmd"] .clipboard-history-items-list-item-content{flex-direction:row;align-items:center;justify-content:flex-start}'),
            at([2], '[data-winv-row="cmd"] .clipboard-history-items-list-item-text{font-weight:400}'),
            at([2], '[data-winv-row="url"] .clipboard-history-items-list-item-content,') + at([2], '[data-winv-row="mail"] .clipboard-history-items-list-item-content{align-items:center;justify-content:center;text-align:center}'),
            at([2], '[data-winv-row="url"] .clipboard-history-items-list-item-content:before{margin:0 0 ') + u(6) + ';font-size:' + u(30) + ';text-align:center}',
            at([2], '[data-winv-row="pin"] .clipboard-history-items-list-item-content{flex-direction:row;align-items:center;justify-content:flex-start}'),
            at([2], '[data-winv-row="pin"] .clipboard-history-items-list-item-content:before{margin:0 ') + u(10) + ' 0 0}',
            normal + '[data-winv-row="note"]{background-image:repeating-linear-gradient(transparent 0,transparent ' + u(27) + ',' + c.line + ' ' + u(27) + ',' + c.line + ' ' + u(28) + ')!important}',
            normal + '[data-winv-row="note"] .clipboard-history-items-list-item-text{font-family:"Ink Free","Segoe Print",cursive!important;font-weight:400!important;font-size:' + u(17) + '!important}',
            normal + '[data-winv-row="note"] .clipboard-history-items-list-item-content:before{display:none}',
            normal + ':focus{box-shadow:0 0 0 ' + u(2) + ' ' + c.accent + '!important}'
          ],
          studio: [
            lit + '{box-shadow:inset 0 0 0 ' + u(1.5) + ' ' + c.accent + '!important}',
            normal + '[data-winv-index] .clipboard-history-items-list-item-content{padding-right:' + u(48) + '!important}'
          ],
          shelf: [
            '.winv-theme-header .winv-search-wrap{border-radius:' + u(18) + ';grid-column:3;margin:0 0 ' + u(6) + ' ' + u(8) + '}',
            '.winv-theme-header>*{grid-row:1!important}',
            '.winv-theme-header .winv-theme-all.winv-tab-on,.winv-theme-header .winv-pinned-action .category-header-action-content.winv-pinned-on{background:' + c.accent + '!important;color:' + c.onAccent + '!important;border-radius:' + u(16) + '!important;box-shadow:none!important}',
            normal + '[data-winv-row="cmd"]{background:#43105a!important;color:#ffffff!important}',
            normal + '[data-winv-row="pin"]{background:' + (c.light ? '#efe4ff' : '#4a2f78') + '!important}',
            at([3], '[data-winv-index]:after,') + at([2], '[data-winv-index]:after{top:') + u(8) + '!important;bottom:auto!important;left:' + u(8) + '!important;right:auto!important;font-weight:600!important}',
            at([3], '[data-winv-row="pin"] .clipboard-history-items-list-item-content:before,') + at([3], '[data-winv-row="url"] .clipboard-history-items-list-item-content:before{align-self:center;margin:auto 0;font-size:') + u(40) + '}',
            at([3], '[data-winv-row="cmd"] .clipboard-history-items-list-item-content{justify-content:center}'),
            at([3], '[data-winv-row="cmd"] .clipboard-history-items-list-item-content:before{display:none}'),
            at([3], '[data-winv-row="cmd"] .clipboard-history-items-list-item-text{font-family:') + mono + ';font-size:' + u(17) + '}',
            at([3], '[data-winv-row="note"] .clipboard-history-items-list-item-content{justify-content:center}'),
            at([3], '[data-winv-row="note"] .clipboard-history-items-list-item-content:before{display:none}'),
            at([3], '[data-winv-row="note"] .clipboard-history-items-list-item-text{font-size:') + u(20) + ';max-height:none}',
            at([3], ':focus') + '{box-shadow:0 0 0 ' + u(3) + ' ' + c.accent + '!important}'
          ],
          oled: [
            pop + '{border:1px solid ' + c.ink + ';box-shadow:none}',
            '.winv-theme-header .winv-search-wrap{background:transparent!important;border-color:' + c.muted + '!important}',
            lit + '{background:' + c.sel + '!important;color:' + c.bg + '!important;box-shadow:none!important}',
            rowSel(':focus .clipboard-history-items-list-item-content:before') + ',' + rowSel(':hover .clipboard-history-items-list-item-content:before') + '{color:inherit}',
            normal + ' .clipboard-history-items-list-item-content:before{color:' + c.ink + '}',
            normal + ' .clipboard-history-items-list-item-imageframe img{filter:grayscale(1)}',
            normal + '[data-winv-row="hex"] .clipboard-history-items-list-item-content:before{content:attr(data-winv-glyph);background:transparent;height:auto;width:' + u(24) + ';margin:0 ' + u(10) + ' 0 0;border-radius:0}'
          ],
          terminal: [
            pop + '{border-radius:0;box-shadow:none;font-family:' + mono + '!important}',
            pop + '>.clipboard-history-items-list-item-action{border-radius:0!important}',
            pop + '>.clipboard-history-items-list-item-action>.clipboard-history-items-list-item-action-icon{display:none!important}',
            pop + '>.clipboard-history-items-list-item-action:before{content:"";flex:0 0 auto;width:' + u(16) + '}',
            pop + '>.clipboard-history-items-list-item-action:hover:before,' + pop + '>.clipboard-history-items-list-item-action:focus:before{content:">"}',
            on + ' ' + list + ' .winv-preview-editing ' + kMenu + '>.winv-preview-edit-cell:before{content:"Edit label"!important;width:auto!important}',
            pop + '>.clipboard-history-items-list-item-action:after{font-family:' + mono + '}',
            on + ',' + on + ' .winv-theme-header,' + on + ' .winv-theme-list,.winv-theme-footer,.winv-theme-header .winv-search-input{font-family:' + mono + '!important}',
            on + ':after{content:"";position:fixed;top:' + u(3) + ';left:' + u(3) + ';right:' + u(3) + ';bottom:' + u(3) + ';border:' + u(4) + ' double ' + c.line + ';pointer-events:none;z-index:40}',
            '.winv-theme-header .winv-search-wrap{background:transparent!important;border:' + u(2) + ' solid ' + c.line + '!important;border-radius:0}',
            '.winv-theme-header .winv-search-wrap:before{content:">";font-family:' + mono + ';color:' + c.ink + '}',
            '.winv-theme-header .winv-theme-all.winv-tab-on,.winv-theme-header .winv-pinned-action .category-header-action-content.winv-pinned-on{background:' + c.ink + '!important;color:' + c.bg + '!important;box-shadow:none!important}',
            '.winv-theme-header{border-bottom:1px solid ' + c.line + ';padding-bottom:' + u(6) + '}',
            content + ':before{content:attr(data-winv-type);font:' + u(14) + '/1 ' + mono + ';width:' + u(46) + ';text-align:left;color:inherit;margin-right:' + u(8) + '}',
            normal + '[data-winv-row="hex"] .clipboard-history-items-list-item-content:before{content:attr(data-winv-type);background:transparent;height:auto;width:' + u(46) + ';margin:0 ' + u(8) + ' 0 0;border-radius:0}',
            normal + '[data-winv-row="img"] .clipboard-history-items-list-item-content:before{display:block}',
            normal + '[data-winv-row="img"] .clipboard-history-items-list-item-imageframe{display:none}',
            text + ',' + normal + '[data-winv-row="img"] .clipboard-history-items-list-item-content:after{font-family:' + mono + '!important}',
            normal + '[data-winv-pinned] .clipboard-history-items-list-item-content:after{content:"*";font-family:' + mono + '}',
            chip + '{color:inherit!important;font-family:' + mono + '!important}',
            lit + '{background:' + c.sel + '!important;color:' + c.bg + '!important;box-shadow:none!important}'
          ],
          glass: [
            pop + '{border-color:rgba(255,255,255,.7);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 ' + u(10) + ' ' + u(30) + ' rgba(30,60,120,.25)}',
            '.winv-theme-header .winv-search-wrap{border-radius:' + u(20) + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.9)}',
            rowSel() + '{margin:0 0 ' + u(6) + '!important}',
            at([1,2,3,4]) + '{background:' + c.card + '!important;border:1px solid ' + c.line + '!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 2px 8px rgba(30,60,120,.10)!important}',
            content + ':before{width:' + u(30) + ';height:' + u(30) + ';line-height:' + u(30) + ';border-radius:' + u(8) + ';color:#ffffff;background:#5b6b86}',
            normal + '[data-winv-row="url"] .clipboard-history-items-list-item-content:before{background:#24292f}',
            normal + '[data-winv-row="mail"] .clipboard-history-items-list-item-content:before{background:#1a73e8}',
            normal + '[data-winv-row="cmd"] .clipboard-history-items-list-item-content:before{background:#2b2f3a}',
            normal + '[data-winv-row="pin"] .clipboard-history-items-list-item-content:before{background:#1f6feb}',
            normal + '[data-winv-row="txt"] .clipboard-history-items-list-item-content:before,' + normal + '[data-winv-row="note"] .clipboard-history-items-list-item-content:before{background:#7b5cf0}',
            normal + '[data-winv-row="hex"] .clipboard-history-items-list-item-content:before{width:' + u(30) + ';height:' + u(30) + ';border-radius:' + u(8) + ';margin-left:0}',
            chip + '{border:1px solid ' + c.line + '!important;background:' + (c.light ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.35)') + '!important;padding:0 ' + u(8) + '!important;color:' + c.ink + '!important;border-radius:' + u(8) + '!important}',
            lit + '{box-shadow:0 0 0 ' + u(1.5) + ' rgba(80,140,255,.7),0 4px 14px rgba(60,120,255,.25)!important}'
          ],
          neo: [
            on + '{font-weight:700}',
            pop + '{border:' + u(2.5) + ' solid #111;border-radius:0;box-shadow:' + u(4) + ' ' + u(4) + ' 0 #111;color:#111!important}',
            pop + '>.clipboard-history-items-list-item-action{border-radius:0!important}',
            pop + '>[data-winv-danger]{box-shadow:0 -' + u(3) + ' 0 -' + u(1) + ' #111!important}',
            '.winv-theme-header .winv-search-wrap{background:#ffffff!important;border:' + u(3) + ' solid #111!important;border-radius:0;box-shadow:' + u(3) + ' ' + u(3) + ' 0 #111}',
            '.winv-theme-header .winv-search-wrap:before{color:#111}',
            '.winv-theme-header .winv-search-input{color:#111!important}',
            '.winv-theme-header .winv-search-input::-ms-input-placeholder{color:#555555}',
            '.winv-theme-header .winv-theme-all,.winv-theme-header .winv-pinned-action .category-header-action-content{border:' + u(2.5) + ' solid #111!important;color:#111!important;background:#ffffff!important;margin:0 ' + u(-2.5) + ' ' + u(6) + ' 0!important;font-weight:700}',
            '.winv-theme-header .winv-theme-all.winv-tab-on,.winv-theme-header .winv-pinned-action .category-header-action-content.winv-pinned-on{background:' + c.accent + '!important;color:' + c.onAccent + '!important;box-shadow:none!important}',
            at([1,2,3,4]) + '{background:#ffffff!important;border:' + u(2.5) + ' solid #111!important;box-shadow:' + u(4) + ' ' + u(4) + ' 0 #111!important;color:#111!important}',
            list + '[data-layout="2"]{grid-gap:' + u(12) + ';padding:' + u(4) + ' ' + u(6) + ' ' + u(8) + ' ' + u(2) + '!important}',
            normal + '[data-winv-row="url"]{background:#8fd3ff!important}',
            normal + '[data-winv-row="pin"]{background:#ff9ad5!important}',
            normal + '[data-winv-row="cmd"]{background:#fff06a!important}',
            normal + '[data-winv-row="txt"],' + normal + '[data-winv-row="note"]{background:#d9c8ff!important}',
            normal + '[data-winv-row="mail"]{background:#9bf0c0!important}',
            normal + '[data-winv-row="img"]{background:#ffffff!important}',
            normal + '[data-winv-row="hex"]{color:#111!important}',
            actions + ' .clipboard-history-items-list-item-action{background:#ffffff!important;color:#111!important}',
            actions + ' .clipboard-history-items-list-item-action:hover{background:#ffe600!important}',
            normal + '[data-winv-row="cmd"] .clipboard-history-items-list-item-content:before{content:">_";font:700 ' + u(18) + '/1 ' + mono + '}',
            normal + ' .clipboard-history-items-list-item-content:before{color:#111!important}',
            cardSel(' .clipboard-history-items-list-item-imageframe') + '{top:' + u(6) + ';left:' + u(6) + ';right:' + u(6) + ';bottom:' + u(6) + ';border:' + u(2) + ' solid #111}',
            '.winv-theme-header .winv-search-wrap{margin-right:' + u(8) + '}',
            at([2], '[data-winv-index]:after,') + at([3], '[data-winv-index]:after,') + chip +
              '{top:' + u(6) + '!important;bottom:auto!important;right:' + u(6) + '!important;transform:none;background:#ffffff!important;color:#111!important;border:' + u(2) + ' solid #111!important;border-radius:0!important;font-weight:700!important;padding:0 ' + u(5) + '!important}',
            at([1,2,3,4], ':focus') + '{box-shadow:' + u(4) + ' ' + u(4) + ' 0 #111,inset 0 0 0 ' + u(3) + ' ' + c.accent + '!important;border-color:#111!important}'
          ],
          compact: [
            pop + '{padding:' + u(3) + '!important;min-width:' + u(160) + '}',
            at([1], ':not(:last-child)') + '{border-bottom:1px solid ' + c.line + '!important;border-radius:0!important}',
            content + ':before{color:' + c.accent + ';font-size:' + u(15) + '}',
            lit + '{border-radius:' + u(4) + '!important;box-shadow:inset ' + u(3) + ' 0 0 ' + c.accent + '!important}'
          ]
        }[name];
        css = css.concat(themed);
        if (motion > 1) css.push(list + '{animation:winv-enter 160ms ' +
          (motion === 4 ? 'cubic-bezier(.2,1.6,.4,1)' : 'ease-out') + '}',
          '@keyframes winv-enter{from{opacity:0;transform:' + (motion === 3 ? 'translateY(6px)' : motion === 4 ? 'scale(.94)' : 'none') + '}to{opacity:1;transform:none}}');
        css.push('@media (-ms-high-contrast:active){' + on + ',' + list + ',.winv-theme-header,.winv-theme-pane,.winv-theme-footer,.winv-theme-dialog,.winv-theme-menu,' +
          normal + ',' + normal + ':hover{background:Window!important;color:WindowText!important}' +
          normal + ':focus{background:Highlight!important;color:HighlightText!important}}');
        style.textContent = css.join('\n');
      }

      // Keyboard handling shared by the menu and the settings view.
      function trapKeys(container, dismiss, busy) {
        container.onkeyup = stopPreviewEvent;
        container.onkeydown = function (e) {
          stopPreviewEvent(e);
          if (e.key === 'Escape' || e.key === 'Esc') {
            e.preventDefault(); consumeKeyRelease(e.key);
            if (!busy || !busy()) dismiss();
          } else if (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'Down' || e.key === 'ArrowUp' || e.key === 'Up') {
            e.preventDefault(); consumeKeyRelease(e.key);
            var visible = Array.prototype.filter.call(container.querySelectorAll('button'),isElementVisible);
            var back = e.shiftKey || e.key === 'ArrowUp' || e.key === 'Up';
            var i = visible.indexOf(document.activeElement);
            visible[(i + visible.length + (back ? -1 : 1)) % visible.length].focus();
          } else activate(e);
        };
      }

      function clearAllButton() {
        return header && header.querySelector('.category-header-action:not(.winv-pinned-action) .category-header-action-content');
      }
      function closeMenu() {
        if (!menu) return;
        document.removeEventListener('mousedown', outside, true);
        remove(menu); menu = null;
        if (S.themeDialog === closeMenu) S.themeDialog = null;
        if (!disposed) schedule();
      }
      function outside(e) {
        if (menu && !menu.contains(e.target) && e.target !== more) closeMenu();
      }
      function openMenu() {
        if (menu || dialog || S.previewEditor) return;
        S.focusSearch = false;
        S.pasteChord = null;
        stopSearchDelegation();
        menu = document.createElement('div');
        menu.className = 'winv-theme-menu';
        menu.setAttribute('role', 'menu');
        function item(title, action) {
          var b = menu.appendChild(document.createElement('button'));
          registerPreviewControl(b);
          b.type = 'button'; b.textContent = title; b.setAttribute('role', 'menuitem');
          b.onclick = function (e) { stopPreviewEvent(e); action(); };
        }
        var clear = clearAllButton();
        if (clear && !S.pinnedOnly) item('Clear all', function () { closeMenu(); clear.click(); });
        item('Theme settings', function () { closeMenu(); openOptions(); });
        trapKeys(menu, function () { closeMenu(); more.focus(); });
        S.themeDialog = closeMenu;
        document.body.appendChild(menu);
        var bounds = more.getBoundingClientRect();
        menu.style.top = Math.round(bounds.bottom + 4) + 'px';
        menu.style.left = Math.max(4, Math.round(Math.min(bounds.right, window.innerWidth - 4) - menu.offsetWidth)) + 'px';
        document.addEventListener('mousedown', outside, true);
        menu.firstChild.focus();
      }

      function openOptions() {
        if (dialog || S.previewEditor) return;
        S.focusSearch = false;
        S.pasteChord = null;
        stopSearchDelegation();
        var draft = options(saved), buttons = [], saving = false;
        dialog = document.createElement('div');
        dialog.className = 'winv-theme-dialog';
        dialog.setAttribute('role','dialog');
        dialog.setAttribute('aria-modal','true');
        dialog.setAttribute('aria-label', 'Theme settings');
        dialog.textContent = 'Theme settings';
        function child(tag) { return dialog.appendChild(document.createElement(tag)); }
        function button(title, action) {
          var b = child('button');
          registerPreviewControl(b);
          b.type = 'button'; b.textContent = title;
          b.onclick = function (e) { e.stopPropagation(); if (!saving) action(); };
          return b;
        }
        var sample = child('div');
        sample.className = 'winv-theme-sample';
        controls.forEach(function (choices,i) {
          var b = button('', function () { draft[i] = (effective(draft,i) % (choices.length-1)) + 1; refresh(); });
          b.style.width = '96%';
          buttons.push(b);
        });
        var digits = [];
        for (var i = 0; i < 6; i++) (function (pos) {
          var b = button('', function () {
            var n = (parseInt(draft[7].charAt(pos),16) + 1) % 16;
            draft[7] = draft[7].slice(0,pos) + n.toString(16) + draft[7].slice(pos+1);
            refresh();
          });
          b.title = 'Cycle hex digit ' + (pos+1);
          digits.push(b);
        })(i);
        function refresh() {
          var c = colors(draft), shape = effective(draft,0);
          buttons.forEach(function (b,i) { b.textContent = controls[i][0] + ': ' + controls[i][effective(draft,i)]; });
          digits.forEach(function (b,i) {
            b.style.display = effective(draft,3) === 3 ? '' : 'none';
            b.textContent = draft[7].charAt(i);
          });
          sample.textContent = '';
          sample.style.background = c.bg; sample.style.color = c.ink;
          sample.style.borderRadius = c.radius + 'px';
          ['Project notes','Work email','git status'].forEach(function (label,index) {
            var item = sample.appendChild(document.createElement('span'));
            item.textContent = label;
            item.style.cssText = 'width:' + [0,100,50,33,50][shape] + '%;background:' + (index ? c.card : c.sel) +
              ';border-radius:' + c.radius + 'px;padding:' + effective(draft,4)*3 + 'px;border:2px solid ' +
              (index ? 'transparent' : c.accent);
          });
          if (shape === 4) sample.lastChild.textContent = 'Preview';
        }
        function close() {
          remove(dialog); dialog = null; S.themeDialog = null;
          if (!disposed) schedule();
        }
        function dismiss() { close(); more.focus(); }
        S.themeDialog = close;
        button('Reset to preset', function () { draft = options(''); refresh(); });
        button('Cancel', dismiss);
        var apply = button('Apply', function () {
          var value = draft.slice(0,7).map(function (n,i) { return n === defaults[i] ? 0 : n; });
          if (value[3] === 3) value.push(draft[7]);
          var encoded = value.join('.');
          saving = true;
          apply.textContent = 'Saving...';
          notifyPreviewStore('theme', name, encoded).then(function (reply) {
            if (disposed) return;
            saving = false;
            if (reply.ok) {
              saved = encoded; paint(); schedule();
              if (S.themeDialog === close) dismiss();
            } else apply.textContent = 'Retry save';
          });
        });
        trapKeys(dialog, dismiss, function () { return saving; });
        refresh(); document.body.appendChild(dialog); buttons[0].focus();
      }

      // The panel's box: Windows wraps the list in shrink-to-fit rows, so the
      // first ancestor outside them is measured, within the window.
      function panelBox() {
        var node = listNode && listNode.parentNode;
        while (node && node.classList && (node.classList.contains('expanded-view-content-lists-item') ||
            node.classList.contains('expanded-view-content-lists-item-font-size-container'))) node = node.parentNode;
        var box = node && node.getBoundingClientRect ? node.getBoundingClientRect() : { left: 0, right: window.innerWidth };
        var left = Math.max(0, box.left), right = Math.min(window.innerWidth, box.right);
        return { left: left, right: right, width: Math.max(0, right - left) };
      }
      function preview() {
        if (dialog || layout !== 4 || !selected || !listNode || !active) {
          remove(pane); lastMedia = null; return;
        }
        var bounds = listNode.getBoundingClientRect();
        var rtl = document.body.dir === 'rtl';
        var footerHeight = footer.parentNode ? footer.offsetHeight : 0;
        var box = panelBox();
        var width = Math.max(0, (rtl ? bounds.left - box.left : box.right - bounds.right) - 8);
        pane.style.left = (rtl ? box.left + 4 : bounds.right + 2) + 'px';
        pane.style.top = Math.max(0,bounds.top) + 'px';
        pane.style.width = width + 'px';
        pane.style.height = Math.max(0, window.innerHeight - Math.max(0,bounds.top) - footerHeight - 8) + 'px';
        var media = pane.firstChild, title = media.nextSibling, meta = title.nextSibling;
        var label = selected.querySelector('.winv-preview-label');
        var image = selected.querySelector('.clipboard-history-items-list-item-imageframe img');
        var source = !label && image && image.getAttribute('src');
        var key, heading = '', details = '';
        if (source && /^(data:image\/|blob:|ms-appdata:|https?:)/i.test(source)) {
          key = 'img:' + source;
          var frame = selected.querySelector('.clipboard-history-items-list-item-imageframe');
          var m = metaFor(selected), name = m.name || m.file;
          heading = name || (frame && frame.getAttribute('data-tooltip')) || 'Image';
          var ext = /\.([a-z0-9]{2,5})$/i.exec(name || '');
          details = describe(m, [imageSize(selected), ext && ext[1].toUpperCase()]);
          if (lastMedia !== key) {
            media.textContent = '';
            media.appendChild(document.createElement('img')).src = source;
          }
        } else {
          var original = selected.querySelector('.clipboard-history-items-list-item-text');
          var content = label ? label.textContent : original ? original.textContent : '';
          key = 'text:' + content;
          var file = !label && metaFor(selected);
          if (file && file.file) {
            heading = file.file; content = file.files > 1 ? file.files + ' files' : file.file;
            details = describe(file, [file.files > 1 ? file.files + ' files' : 'File']);
          } else {
            details = label ? 'Label · original hidden' : describe(metaFor(selected), [content.length + (content.length === 1 ? ' character' : ' characters')]);
          }
          if (lastMedia !== key) { media.textContent = content; media.scrollTop = 0; }
        }
        flag(media, 'winv-theme-image', key.indexOf('img:') === 0);
        lastMedia = key;
        if (title.textContent !== heading) title.textContent = heading;
        if (meta.textContent !== details) meta.textContent = details;
        pinButton.style.display = pinAction(selected) ? '' : 'none';
        var item = ko.dataFor(selected), pinned = item && ko.isObservable(item.isPinned) && item.isPinned.peek();
        var pinLabel = pinned ? 'Unpin' : 'Pin';
        if (pinButton.title !== pinLabel) { pinButton.title = pinLabel; pinButton.setAttribute('aria-label', pinLabel); }
        if (!pane.parentNode) document.body.appendChild(pane);
      }
      function detach() {
        if (listNode) {
          listNode.classList.remove('winv-theme-list');
          listNode.classList.remove('winv-theme-footed');
          listNode.removeAttribute('data-layout');
          each('.clipboard-history-items-list-item', listNode, undecorate);
        }
        listNode = null;
      }
      function update(h, items) {
        if (header !== h) {
          if (header) {
            ['winv-theme-header','winv-theme-tabs','winv-theme-search'].forEach(function (n) { header.classList.remove(n); });
            if (header.parentNode) header.parentNode.classList.remove('winv-theme-header-host');
          }
          remove(more); remove(all);
          if (S.themeDialog) S.themeDialog();
          header = h;
        }
        active = !!header && isElementVisible(header);
        flag(document.body, 'winv-theme-on', active);
        if (header) {
          var tabs = !!header.querySelector('.winv-pinned-action');
          header.classList.add('winv-theme-header');
          flag(header, 'winv-theme-tabs', tabs);
          flag(header, 'winv-theme-search', !!header.querySelector('.winv-search-wrap'));
          flag(header.parentNode, 'winv-theme-header-host', true);
          if (labelsEnabled && !more.parentNode) header.appendChild(more);
          if (tabs && !all.parentNode) header.insertBefore(all, header.querySelector('.winv-pinned-action'));
          if (!tabs) remove(all);
          flag(all, 'winv-tab-on', !S.pinnedOnly);
          attr(all, 'aria-pressed', String(!S.pinnedOnly));
        }
        var footed = active && (name === 'command' || name === 'terminal');
        if (footed && !footer.parentNode) document.body.appendChild(footer);
        else if (!footed) remove(footer);
        rows = h ? items.filter(function (row) { return row.classList.contains('clipboard-history-items-list-item'); }) : [];
        if (rows.indexOf(selected) < 0) selected = rows[0];
        var next = rows.length ? rows[0].parentNode : null;
        if (next !== listNode) { detach(); listNode = next; }
        layout = effective(options(saved),0);
        if (listNode) {
          listNode.classList.add('winv-theme-list');
          flag(listNode, 'winv-theme-footed', footed);
          rows.forEach(decorate);
          var width = panelBox().width;
          if ((layout === 4 && width < 320) || (layout === 2 && width < 280)) layout = 1;
          attr(listNode, 'data-layout', String(layout));
        }
        preview();
        placeMenus();
      }
      function select(e) {
        if (layout !== 4) return;
        var row = e.target.closest && e.target.closest(kItemSelector);
        if (rows.indexOf(row) >= 0 && row !== selected) {
          selected = row; preview();
        }
      }
      function navigate(e,k) {
        k = k || {ArrowRight:39,ArrowLeft:37,ArrowDown:40,ArrowUp:38,Right:39,Left:37,Down:40,Up:38}[e.key];
        if (active && menuKeys(e, k)) return true;
        if (!k) return;
        if (layout !== 2 && layout !== 3 || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
        var i = rows.indexOf(e.target);
        if (i < 0 || k < 37 || k > 40) return;
        var horizontal = k === 37 || k === 39;
        if (layout === 3 && !horizontal) return;
        var delta = horizontal ? (document.body.dir === 'rtl' ? -1 : 1) : 2;
        var next = i + (k < 39 ? -delta : delta);
        var target = rows[next];
        if (layout === 2 && horizontal && Math.floor(i / 2) !== Math.floor(next / 2)) target = null;
        e.preventDefault(); e.stopPropagation();
        if (target) target.focus();
        return true;
      }
      function moved() { preview(); placeMenus(); }
      // Image sizes are known once the native thumbnails load.
      function loaded(e) { if (e.target && e.target.tagName === 'IMG' && !disposed) schedule(); }
      paint();
      document.body.classList.add('winv-theme');
      document.addEventListener('focusin',select,true);
      document.addEventListener('mouseover',select,true);
      document.addEventListener('scroll',moved,true);
      document.addEventListener('load',loaded,true);
      document.addEventListener('contextmenu',contextMenu,true);
      document.addEventListener('mousedown',outsideClick,true);
      window.addEventListener('resize',schedule);
      S.subs.push({dispose:function () {
        disposed = true;
        closeMenu();
        if (S.themeDialog) S.themeDialog();
        document.removeEventListener('focusin',select,true);
        document.removeEventListener('mouseover',select,true);
        document.removeEventListener('scroll',moved,true);
        document.removeEventListener('load',loaded,true);
        document.removeEventListener('contextmenu',contextMenu,true);
        document.removeEventListener('mousedown',outsideClick,true);
        window.removeEventListener('resize',schedule);
        update(null,[]); remove(style); remove(pane); remove(footer);
        document.body.classList.remove('winv-theme');
      }});
      return {update:update,navigate:navigate,place:placeMenus};
    }

    var theme = config.theme ? installTheme() : null;

    function pass() {
      var found = null, activeHeader = null, activeEvl = null, searchInput = null;
      each('.category-header-container', null, function (header) {
        // The lists are rendered with foreach ... as: 'expandedViewList', so
        // the list is a context variable (and the data itself).
        var context = ko.contextFor(header);
        var evl = context && (context.expandedViewList || context.$data);
        var headerConfig = evl && evl.config && evl.config.header;
        if (!headerConfig || ko.unwrap(headerConfig.template) !== kClipboardHeader) return;
        found = evl;
        activeHeader = header;
        activeEvl = evl;
        searchInput = updateHeader(header, evl);
      });
      watch(found);
      S.clipboardHeader = activeHeader;
      if (!activeHeader) S.searchInput = null;
      if (S.previewEditor && (!document.documentElement.contains(S.previewEditor.row) ||
          !document.documentElement.contains(S.previewEditor.element)) && !S.previewEditor.reattach()) S.previewEditor.close();

      if (found) syncPreviewLabels(ko.unwrap(found.items) || []);

      var queryLower = (config.clipboardSearch && S.query) ? S.query.toLowerCase() : '';
      var active = document.activeElement, focusLost = false, visibleItems = [];
      each(kItemSelector, null, function (li) {
        var item = ko.dataFor(li);
        if (!item || !ko.isObservable(item.isPinned)) return;
        var hideByPin = S.pinnedOnly && !item.isPinned.peek();
        var hideBySearch = queryLower.length > 0 && getItemText(li).toLowerCase().indexOf(queryLower) < 0;
        if (hideByPin || hideBySearch) {
          if (active && typeof li.contains === 'function' && li.contains(active)) focusLost = true;
          hideItem(li);
        } else {
          showItem(li);
          visibleItems.push(li);
          if (config.quickPaste && visibleItems.length <= 9) {
            var idxStr = String(visibleItems.length);
            if (li.getAttribute('data-winv-index') !== idxStr) li.setAttribute('data-winv-index', idxStr);
          } else if (li.hasAttribute('data-winv-index')) {
            li.removeAttribute('data-winv-index');
          }
        }
      });
      S.visibleItems = visibleItems;
      if (theme) theme.update(activeHeader, visibleItems);

      if (activeHeader && activeEvl) {
        updateEmptyState(activeHeader, activeEvl, visibleItems.length);
      }

      if (!activeHeader || !isElementVisible(activeHeader)) {
        S.pasteChord = null;
        stopSearchDelegation();
      }
      if (!S.themeDialog && !S.previewEditor && config.clipboardSearch && S.focusSearch && searchInput && isElementVisible(activeHeader)) {
        if (document.activeElement !== searchInput && typeof searchInput.focus === 'function') {
          searchInput.focus();
        }
        startSearchDelegation(searchInput);
        if (Date.now() < (S.focusSearchUntil || 0)) {
          armFocusRetry();
        } else {
          S.focusSearch = false;
        }
      } else if (clipboardAcceptsShortcuts() && (focusLost || (S.pinnedOnly && S.focusPinned && !config.clipboardSearch))) {
        // A focused row can disappear when unpinned or filtered out.
        S.focusPinned = false;
        var nextFocus = visibleItems[0] || searchInput;
        if (nextFocus && typeof nextFocus.focus === 'function') nextFocus.focus();
      }
      // Menu cells added in this pass change the menu's size.
      if (theme) theme.place();
      if (S.previewEditor) S.previewEditor.checkPosition();
    }

    function onMouseDown(e) {
      var s = window.__winvPanelTweaks;
      if (s && s.focusSearch && e.target !== s.searchInput) {
        s.focusSearch = false;
      }
    }

    function onKeyDown(e) {
      var s = window.__winvPanelTweaks;
      if (!s || !clipboardAcceptsShortcuts()) return;
      var kc = e.keyCode || 0;

      if (theme && theme.navigate(e, kc)) return;

      // Cancel pending auto-focus if the user manually navigates with Tab.
      if (kc === 9 || e.key === 'Tab') {
        s.focusSearch = false;
      }

      // Alt+1 through Alt+9 (top row or Numpad) quick-paste the matching visible item.
      if (config.quickPaste && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && queueQuickPaste(kc, e.key)) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (s.pasteChord) s.pasteChord.row = null;

      // Ctrl+F or '/' jumps focus back to the clipboard search input.
      if (config.clipboardSearch && s.searchInput) {
        if (s.query && !e.altKey && (kc === 27 || e.key === 'Escape' || e.key === 'Esc') &&
            (e.target === s.searchInput || s.visibleItems.indexOf(e.target) >= 0)) {
          e.preventDefault();
          e.stopPropagation();
          consumeKeyRelease(e.key);
          clearSearch(s.searchInput);
          return;
        }
        var isCtrlF = e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey && (kc === 70 || e.key === 'f' || e.key === 'F');
        var isSlash = !e.ctrlKey && !e.altKey && !e.metaKey && (e.key === '/' || (!e.shiftKey && kc === 191)) && !isEditable(e.target);
        if (isCtrlF || isSlash) {
          e.preventDefault();
          e.stopPropagation();
          if (typeof s.searchInput.focus === 'function') s.searchInput.focus();
          if (typeof s.searchInput.select === 'function') s.searchInput.select();
          startSearchDelegation(s.searchInput);
        }
      }
    }

    function onKeyUp(e) {
      releaseQuickPaste(e.key === 'Alt' ? 18 : e.keyCode);
    }
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('mousedown', onMouseDown, true);
    var observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, characterData: !!config.clipboardSearch,
      attributes: true, attributeFilter: ['tabindex'] });
    S.pinnedPass = schedule;
    S.runPassSync = pass;
    S.subs.push({ dispose: function () {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('keyup', onKeyUp, true);
      document.removeEventListener('mousedown', onMouseDown, true);
      observer.disconnect();
      if (pinWatch) pinWatch.dispose();
      if (itemWatch) itemWatch.dispose();
      if (timer) clearTimeout(timer);
      if (focusTimer) clearTimeout(focusTimer);
      S.pinnedPass = null;
      S.runPassSync = null;
    } });
    // Installed Windows replaces viewLists with a message view for the final
    // deletion, leaving the old list.items intact and resetting its header to
    // the generic template. Its config retains ClipboardHistory datasource=7.
    // ClipboardHistoryEmpty=2 is authoritative; [] and new lists can be reloads.
    // Observe the result instead of wrapping selection/paste or native actions.
    if (labelsEnabled && expandedView && ko.isObservable(expandedView.viewLists)) {
      S.subs.push(ko.computed(function () {
        var views = ko.unwrap(expandedView.viewLists) || [];
        if (views.some(function (view) {
          var message = view && ko.unwrap(view.messageViewModel);
          return view && view.config && ko.unwrap(view.config.datasource) === 7 &&
            message && ko.unwrap(message.resultStatus) === 2;
        })) clearAllPreviewLabels();
        else reconcilePreviewLabels(views);
        schedule();
      }));
    }
    schedule();
  }

  function install() {
    if (typeof ko === 'undefined') return false;
    var container = document.getElementById('navigation-menu-container');
    var root = container && ko.dataFor(container);
    var nav = root && root.navigationMenuViewModel;
    if (!nav || !nav.navigationMenuItems) return false;

    hookSizeInfo(root.viewDimensionsProvider);
    hookDelegationModel(root.delegationModel);
    if (config.pinnedView || config.clipboardSearch || config.quickPaste) {
      installPinned(root.expandedViewModel, root.delegationModel);
    } else {
      clearPinned();
    }

    var itemSubs = [];
    function apply() {
      itemSubs.forEach(function (s) { s.dispose(); });
      itemSubs = [];
      (ko.unwrap(nav.navigationMenuItems) || []).forEach(function (item) {
        var flag = item.shouldBeHidden;
        if (!ko.isWriteableObservable(flag)) return;
        var id = baseId(ko.unwrap(item.id));
        if (isTarget(id)) {
          if (!flag.peek()) { flag(true); S.changed[id] = true; }
          itemSubs.push(flag.subscribe(function (v) { if (!v) flag(true); }));
        } else if (S.changed[id]) {
          flag(false);
          delete S.changed[id];
        }
      });
    }
    apply();
    S.subs.push({ dispose: function () { itemSubs.forEach(function (s) { s.dispose(); }); itemSubs = []; } });
    if (ko.isObservable(nav.navigationMenuItems)) {
      S.subs.push(nav.navigationMenuItems.subscribe(apply));
    }
    return true;
  }

  if (!install()) {
    var tries = 0;
    S.timer = setInterval(function () {
      if (install() || ++tries > 100) { clearInterval(S.timer); S.timer = 0; }
    }, 200);
    return 'waiting';
  }
  if (!hidden.length && !config.keepScale && !config.pinnedView && !config.clipboardSearch && !config.quickPaste &&
      (!config.itemScale || config.itemScale === 100)) {
    // Everything was restored: drop the subscriptions and the state.
    S.subs.forEach(function (s) { s.dispose(); });
    delete window.__winvPanelTweaks;
    return 'removed';
  }
  return 'installed';
})(%CONFIG%))JS";

std::wstring BuildScript(const std::wstring& pageConfig) {
    std::wstring script = kScriptTemplate;
    script.replace(script.find(L"%CONFIG%"), 8, pageConfig);
    return script;
}

////////////////////////////////////////////////////////////////////////////////
// Preview metadata belongs to the mod. Slot names never contain history IDs.
// Each value holds one bounded ID/label pair, below Windhawk's value-size limit.
constexpr int kMaxPreviewLabels = 256;
constexpr size_t kMaxPreviewIdLength = 256;
constexpr size_t kMaxPreviewLabelLength = 160;
constexpr std::wstring_view kPreviewNotifyPrefix = L"winv-panel-tweaks.preview:";
std::mutex g_previewStorageMutex;
std::wstring g_previewStoragePrefix;
// Random per injected script; a bridge message must carry it.
std::wstring g_previewToken;

void InitializePreviewStorage() {
    HANDLE token;
    if (!OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &token)) return;
    DWORD bytes = 0;
    GetTokenInformation(token, TokenUser, nullptr, 0, &bytes);
    std::vector<BYTE> data(bytes);
    bool obtained = bytes && GetTokenInformation(token, TokenUser, data.data(), bytes, &bytes);
    CloseHandle(token);
    if (!obtained) return;
    LPWSTR sid = nullptr;
    if (!ConvertSidToStringSidW(reinterpret_cast<TOKEN_USER*>(data.data())->User.Sid, &sid)) return;
    g_previewStoragePrefix = std::wstring(L"PreviewLabels.") + sid + L".";
    LocalFree(sid);
}

std::wstring PreviewStorageName(std::wstring_view name) {
    return g_previewStoragePrefix + std::wstring(name);
}

struct PreviewLabelRecord {
    int slot;
    std::wstring id;
    std::wstring label;
};

bool IsPreviewString(std::wstring_view text, size_t limit) {
    return !text.empty() && text.size() <= limit &&
           std::none_of(text.begin(), text.end(), [](wchar_t c) {
               return c < L' ' || c == 0x7f;
           });
}

std::wstring PreviewSlotName(int slot) {
    return PreviewStorageName(L"PreviewLabel" + std::to_wstring(slot));
}

std::vector<PreviewLabelRecord> ReadPreviewLabels(int* slotCount) {
    *slotCount = g_previewStoragePrefix.empty() ? 0 : std::clamp(
                            Wh_GetIntValue(PreviewStorageName(L"PreviewLabelSlots").c_str(), 0),
                            0, kMaxPreviewLabels);
    std::vector<PreviewLabelRecord> records;
    for (int i = 0; i < *slotCount; i++) {
        wchar_t value[(kMaxPreviewIdLength + kMaxPreviewLabelLength) * 6 + 32] = {};
        auto name = PreviewSlotName(i);
        if (!Wh_GetStringValue(name.c_str(), value, ARRAYSIZE(value))) continue;
        try {
            auto pair = wj::JsonArray::Parse(value);
            if (pair.Size() != 2) continue;
            std::wstring id(pair.GetStringAt(0)), label(pair.GetStringAt(1));
            if (!IsPreviewString(id, kMaxPreviewIdLength) ||
                !IsPreviewString(label, kMaxPreviewLabelLength)) continue;
            records.push_back({i, std::move(id), std::move(label)});
        } catch (...) { /* Ignore malformed records without affecting the panel. */ }
    }
    return records;
}

bool WritePreviewLabel(std::wstring_view id, std::wstring_view label) {
    if (g_previewStoragePrefix.empty() || !IsPreviewString(id, kMaxPreviewIdLength) ||
        (!label.empty() && !IsPreviewString(label, kMaxPreviewLabelLength))) {
        return false;
    }
    int count;
    auto records = ReadPreviewLabels(&count);
    wj::JsonArray pair;
    pair.Append(wj::JsonValue::CreateStringValue(id));
    pair.Append(wj::JsonValue::CreateStringValue(label));
    auto value = pair.Stringify();
    auto found = std::find_if(records.begin(), records.end(),
                              [&](auto const& record) { return record.id == id; });
    if (found != records.end()) {
        if (found->label == label) return true;
        auto name = PreviewSlotName(found->slot);
        if (label.empty()) return Wh_DeleteValue(name.c_str());
        return Wh_SetStringValue(name.c_str(), value.c_str());
    }
    if (label.empty()) return true;
    int slot = 0;
    while (slot < count && std::any_of(records.begin(), records.end(),
           [&](auto const& record) { return record.slot == slot; })) slot++;
    if (slot == kMaxPreviewLabels) return false;
    auto name = PreviewSlotName(slot);
    if (!Wh_SetStringValue(name.c_str(), value.c_str())) return false;
    if (slot < count || Wh_SetIntValue(PreviewStorageName(L"PreviewLabelSlots").c_str(), count + 1)) return true;
    Wh_DeleteValue(name.c_str());
    return false;
}

bool ClearPreviewLabels() {
    if (g_previewStoragePrefix.empty()) return false;
    int count;
    auto records = ReadPreviewLabels(&count);
    bool ok = true;
    for (auto const& record : records) {
        if (!Wh_DeleteValue(PreviewSlotName(record.slot).c_str())) ok = false;
    }
    return ok && Wh_SetIntValue(PreviewStorageName(L"PreviewLabelSlots").c_str(), 0);
}

wj::JsonObject PreviewLabelsObject() {
    int count;
    wj::JsonObject labels;
    for (auto const& record : ReadPreviewLabels(&count)) {
        labels.Insert(record.id, wj::JsonValue::CreateStringValue(record.label));
    }
    return labels;
}

// JSON is also embedded in an eval argument. Escape JS line separators, which
// are valid JSON characters but terminate string literals in legacy EdgeHTML.
std::wstring PreviewJson(wj::JsonObject const& object) {
    std::wstring result;
    for (wchar_t c : object.Stringify()) {
        if (c == 0x2028) result += L"\\u2028";
        else if (c == 0x2029) result += L"\\u2029";
        else result += c;
    }
    return result;
}

// Only bounded option indexes and an optional RGB value cross the bridge.
// Stored data is validated again on read, before inserting it in the script.
bool ValidThemeOptions(std::wstring_view value) {
    return value.size() <= 32 &&
           value.find_first_not_of(L"0123456789abcdef.") == std::wstring_view::npos;
}

std::wstring ThemeOptions(std::wstring_view theme) {
    wchar_t value[33]{};
    if (!g_previewStoragePrefix.empty() && IsTheme(theme) &&
        Wh_GetStringValue(PreviewStorageName(L"Theme." + std::wstring(theme)).c_str(),
                          value, ARRAYSIZE(value)) && ValidThemeOptions(value)) {
        return value;
    }
    return {};
}

std::wstring HandlePreviewStoreMessage(std::wstring_view message) {
    if (!message.starts_with(kPreviewNotifyPrefix) || message.size() > 4096) return {};
    try {
        auto request = wj::JsonObject::Parse(message.substr(kPreviewNotifyPrefix.size()));
        double serial = request.GetNamedNumber(L"request");
        if (!(serial >= 1 && serial <= INT_MAX) || serial != static_cast<int>(serial)) return {};
        auto session = request.GetNamedString(L"session");
        if (!IsPreviewString(session, 64)) return {};
        std::lock_guard lock(g_previewStorageMutex);
        // Only the script this mod injected knows the current token.
        if (g_previewToken.empty() || request.GetNamedString(L"token") != g_previewToken) return {};
        auto op = request.GetNamedString(L"op");
        bool ok = false;
        wj::JsonObject reply;
        if (op == L"hello") {
            ok = !g_previewStoragePrefix.empty();
            reply.Insert(L"labels", PreviewLabelsObject());
        } else if (op == L"theme") {
            auto id = request.GetNamedString(L"id");
            auto value = request.GetNamedString(L"label");
            if (g_previewStoragePrefix.empty() || !IsTheme(id) || !ValidThemeOptions(value)) return {};
            auto name = PreviewStorageName(L"Theme." + std::wstring(id));
            ok = Wh_SetStringValue(name.c_str(), value.c_str());
        } else if (op == L"set") {
            ok = WritePreviewLabel(request.GetNamedString(L"id"), request.GetNamedString(L"label"));
        } else if (op == L"clear") {
            ok = ClearPreviewLabels();
        } else {
            return {};
        }
        reply.Insert(L"request", wj::JsonValue::CreateNumberValue(serial));
        reply.Insert(L"session", wj::JsonValue::CreateStringValue(session));
        reply.Insert(L"ok", wj::JsonValue::CreateBooleanValue(ok));
        return L"(function(){if(location.protocol !== 'https:' || "
               L"location.hostname !== 'inputsuggestions.msdxcdn.microsoft.com' || "
               L"!location.pathname.endsWith('/WindowsInternal.ComposableShell.Experiences.SuggestionUI.min.html')) return;"
               L"return window.__winvPanelTweaks && window.__winvPanelTweaks.previewStoreResult && window.__winvPanelTweaks.previewStoreResult(" +
               PreviewJson(reply) + L");})()";
    } catch (...) {
        // Ignore malformed messages and notifications owned by Windows.
        return {};
    }
}

// Labels and the bridge token go only to the known panel page. Elsewhere the
// other tweaks still run, without labels.
std::wstring CurrentScript(bool panelPage) {
    std::lock_guard lock(g_settingsMutex);
    auto config = g_pageConfig;
    if (panelPage) {
        std::lock_guard storageLock(g_previewStorageMutex);
        std::random_device random;
        wchar_t token[33];
        swprintf_s(token, L"%08x%08x%08x%08x", random(), random(), random(), random());
        g_previewToken = token;
        if (!g_theme.empty()) {
            config.insert(config.size() - 1, L",themeOptions:'" + ThemeOptions(g_theme) + L"'");
            try {
                using namespace winrt::Windows::UI::ViewManagement;
                UISettings ui;
                if (ui.GetColorValue(UIColorType::Background).R > 127)
                    config.insert(config.size() - 1, L",lightTheme:true");
                if (ui.AdvancedEffectsEnabled()) config.insert(config.size() - 1, L",effects:true");
                if (ui.AnimationsEnabled()) config.insert(config.size() - 1, L",animations:true");
            } catch (...) {
                // Keep opaque surfaces and disable transitions on older hosts.
            }
        }
        config.insert(config.size() - 1, std::wstring(L",labelToken:'") + token +
                      L"',labels:" + PreviewJson(PreviewLabelsObject()));
    }
    return BuildScript(config);
}

// Runs each time the panel opens (TryShow): sets whether only pinned items are
// shown, clears any previous search query, and asks the search box to take
// focus when the Clipboard view is open. May run before the main script has
// installed (both share window.__winvPanelTweaks).
std::wstring PanelOpenScript(bool pinnedOnly) {
    return std::wstring(LR"JS((function (on) {
  var S = window.__winvPanelTweaks || (window.__winvPanelTweaks = { subs: [], changed: {} });
  if (S.themeDialog) S.themeDialog();
  S.pinnedOnly = on;
  S.focusPinned = on;
  S.query = '';
  if (S.queryObs) S.queryObs('');
  S.pasteChord = null;
  S.focusSearch = true;
  S.focusSearchUntil = Date.now() + 250;
  if (S.pinnedPass) S.pinnedPass();
})()JS") +
           (pinnedOnly ? L"true" : L"false") + L")";
}

////////////////////////////////////////////////////////////////////////////////
// The panel's WebView.
//
// The WebView is found from the ResetControlSize hook, which InputApp.dll
// calls on the panel's UI thread each time the panel opens. Its state below is
// only touched on that thread; other threads get there through
// RunOnPanelThread.

std::atomic<bool> g_unloading;

// The panel's UI thread, once the WebView was found there.
std::atomic<DWORD> g_panelThreadId;

winrt::weak_ref<wuxc::WebView> g_webView;
winrt::event_token g_navigationCompletedToken;
winrt::event_token g_previewNavigationToken;

constexpr std::wstring_view kPreviewMessageUri =
    L"about:blank#winv-panel-tweaks.preview:";

bool IsPreviewPanelUri(wf::Uri const& uri) {
    return uri && uri.SchemeName() == L"https" &&
           uri.Host() == L"inputsuggestions.msdxcdn.microsoft.com" &&
           std::wstring_view(uri.Path()).ends_with(
               L"/WindowsInternal.ComposableShell.Experiences.SuggestionUI.min.html");
}

// No completion handler is attached, so nothing from the mod is left on the
// async operation.
void RunScript(wuxc::WebView const& webView, std::wstring const& script) {
    try {
        webView.InvokeScriptAsync(L"eval", {winrt::hstring(script)});
    } catch (...) {
        Wh_Log(L"InvokeScriptAsync error %08X", winrt::to_hresult());
    }
}

void ApplyScript(wuxc::WebView const& webView) {
    RunScript(webView, CurrentScript(IsPreviewPanelUri(webView.Source())));
}

wuxc::WebView FindWebView(wux::DependencyObject const& element) {
    if (auto webView = element.try_as<wuxc::WebView>()) {
        return webView;
    }
    int count = wuxm::VisualTreeHelper::GetChildrenCount(element);
    for (int i = 0; i < count; i++) {
        if (auto webView =
                FindWebView(wuxm::VisualTreeHelper::GetChild(element, i))) {
            return webView;
        }
    }
    return nullptr;
}

// Themes draw their own header, so the "Emoji and more" title row is collapsed
// while one is active. The row is found by the names InputApp gives the title
// text and close button, looking at the WebView's ancestors and their other
// children, so an unknown layout leaves the panel alone. Escape still closes
// the panel.
struct HiddenTitlePart {
    winrt::weak_ref<wux::UIElement> element;
    winrt::weak_ref<wuxc::RowDefinition> row;
    wux::GridLength rowHeight;
};
std::vector<HiddenTitlePart> g_hiddenTitle;

// The elements between the title's grid and the WebView are sized to the
// content row, so they are stretched over the freed title row too.
struct StretchedPart {
    winrt::weak_ref<wux::FrameworkElement> element;
    double height;
    wux::VerticalAlignment alignment;
    int row, rowSpan;
};
std::vector<StretchedPart> g_stretched;

bool ContainsTitle(wux::DependencyObject const& element) {
    if (auto named = element.try_as<wux::FrameworkElement>()) {
        auto name = named.Name();
        if (name == L"SuggestionUIContainerTitleTextPanel" ||
            name == L"SuggestionUIContainerTitleText" ||
            name == L"SuggestionUIContainerCloseButton") {
            return true;
        }
    }
    int count = wuxm::VisualTreeHelper::GetChildrenCount(element);
    for (int i = 0; i < count; i++) {
        if (ContainsTitle(wuxm::VisualTreeHelper::GetChild(element, i))) {
            return true;
        }
    }
    return false;
}

void RestorePanelTitle() {
    for (auto& part : g_stretched) {
        if (auto element = part.element.get()) {
            element.Height(part.height);
            element.VerticalAlignment(part.alignment);
            wuxc::Grid::SetRow(element, part.row);
            wuxc::Grid::SetRowSpan(element, part.rowSpan);
        }
    }
    g_stretched.clear();
    for (auto& part : g_hiddenTitle) {
        if (auto element = part.element.get()) {
            element.Visibility(wux::Visibility::Visible);
        }
        if (auto row = part.row.get()) {
            row.Height(part.rowHeight);
        }
    }
    g_hiddenTitle.clear();
}

void UpdatePanelTitle(wuxc::WebView const& webView) {
    bool themed;
    {
        std::lock_guard lock(g_settingsMutex);
        themed = !g_theme.empty();
    }
    if (!themed || g_unloading) {
        RestorePanelTitle();
        return;
    }
    if (g_hiddenTitle.empty()) {
        wux::DependencyObject child = webView;
        for (int depth = 0; depth < 12 && g_hiddenTitle.empty(); depth++) {
            auto parent = wuxm::VisualTreeHelper::GetParent(child);
            if (!parent) break;
            int count = wuxm::VisualTreeHelper::GetChildrenCount(parent);
            for (int i = 0; i < count; i++) {
                auto sibling = wuxm::VisualTreeHelper::GetChild(parent, i);
                auto element = sibling.try_as<wux::UIElement>();
                if (sibling == child || !element || !ContainsTitle(sibling)) {
                    continue;
                }
                HiddenTitlePart part{winrt::make_weak(element)};
                // A fixed title row would leave a gap.
                auto grid = parent.try_as<wuxc::Grid>();
                auto rows = grid ? grid.RowDefinitions() : nullptr;
                int index = wuxc::Grid::GetRow(element.as<wux::FrameworkElement>());
                if (rows && index >= 0 && index < (int)rows.Size() &&
                    index != wuxc::Grid::GetRow(child.as<wux::FrameworkElement>())) {
                    auto row = rows.GetAt(index);
                    part.row = winrt::make_weak(row);
                    part.rowHeight = row.Height();
                }
                g_hiddenTitle.push_back(part);
                Wh_Log(L"Collapsing the title part %s at depth %d",
                       winrt::get_class_name(sibling).c_str(), depth);
            }
            if (!g_hiddenTitle.empty()) {
                // child holds the WebView in the title's grid.
                for (wux::DependencyObject node = webView; node;
                     node = wuxm::VisualTreeHelper::GetParent(node)) {
                    auto element = node.try_as<wux::FrameworkElement>();
                    if (element) {
                        g_stretched.push_back({winrt::make_weak(element), element.Height(),
                                               element.VerticalAlignment(),
                                               wuxc::Grid::GetRow(element),
                                               wuxc::Grid::GetRowSpan(element)});
                    }
                    if (node == child) break;
                }
            }
            child = parent;
        }
        if (g_hiddenTitle.empty()) {
            Wh_Log(L"The panel's title wasn't found");
            return;
        }
    }
    // The panel may show the title and size its content again when it reopens.
    for (auto& part : g_stretched) {
        if (auto element = part.element.get()) {
            element.Height(std::numeric_limits<double>::quiet_NaN());
            element.VerticalAlignment(wux::VerticalAlignment::Stretch);
        }
    }
    if (!g_stretched.empty()) {
        if (auto top = g_stretched.back().element.get()) {
            wuxc::Grid::SetRow(top, 0);
            wuxc::Grid::SetRowSpan(top, 2);
        }
    }
    for (auto& part : g_hiddenTitle) {
        if (auto element = part.element.get()) {
            element.Visibility(wux::Visibility::Collapsed);
        }
        if (auto row = part.row.get()) {
            row.Height(wux::GridLength{0, wux::GridUnitType::Pixel});
        }
    }
}

void UpdatePanelTitleSafely(wuxc::WebView const& webView) {
    try {
        UpdatePanelTitle(webView);
    } catch (...) {
        Wh_Log(L"UpdatePanelTitle error %08X", winrt::to_hresult());
    }
}

// pageAbi is the ExpressiveSuggestionUIPage the hook was called for.
void TrackPanelWebView(void* pageAbi) {
    if (g_unloading || g_webView.get()) {
        return;
    }

    wf::IInspectable page;
    winrt::copy_from_abi(page, pageAbi);
    auto pageElement = page.try_as<wux::DependencyObject>();
    if (!pageElement) {
        return;
    }

    auto webView = FindWebView(pageElement);
    if (!webView) {
        // Not created yet, the next time the panel opens will retry.
        Wh_Log(L"The panel's WebView wasn't found");
        return;
    }

    // ScriptNotify is permission-gated for the panel's HTTPS document. A
    // canceled about:blank navigation in a hidden frame needs no manifest
    // changes or network I/O, and never navigates the panel's own document.
    g_previewNavigationToken = webView.FrameNavigationStarting(
        [](wuxc::WebView const& sender,
           wuxc::WebViewNavigationStartingEventArgs const& args) {
            if (!args.Uri()) return;
            auto absolute = args.Uri().AbsoluteUri();
            std::wstring_view uri(absolute);
            if (!uri.starts_with(kPreviewMessageUri)) return;
            args.Cancel(true);
            if (g_unloading || !IsPreviewPanelUri(sender.Source()) || uri.size() > 24000) return;
            try {
                auto payload = wf::Uri::UnescapeComponent(uri.substr(kPreviewMessageUri.size()));
                auto reply = HandlePreviewStoreMessage(std::wstring(kPreviewNotifyPrefix) + std::wstring(payload));
                if (!reply.empty()) RunScript(sender, reply);
            } catch (...) {
                Wh_Log(L"Preview message rejected");
            }
        });

    // The page is reloaded at times, and every load starts without the tweaks.
    g_navigationCompletedToken = webView.NavigationCompleted(
        [](wuxc::WebView const& sender, auto const& args) {
            if (!g_unloading) ApplyScript(sender);
        });
    g_webView = winrt::make_weak(webView);
    g_panelThreadId = GetCurrentThreadId();
    Wh_Log(L"Found the panel's WebView on thread %u", GetCurrentThreadId());

    // The page may already be loaded.
    ApplyScript(webView);
    UpdatePanelTitleSafely(webView);
}

void WINAPI ApplyScriptOnPanelThread(PVOID) {
    if (auto webView = g_webView.get()) {
        ApplyScript(webView);
        UpdatePanelTitleSafely(webView);
    }
}

// Detaches from the WebView and runs the given script, which stops the label
// queue and undoes the page tweaks. A message the page sends after the bridge
// is revoked only navigates the hidden frame, and its request times out.
void WINAPI ReleaseWebViewOnPanelThread(PVOID param) {
    auto const& script = *static_cast<std::wstring const*>(param);
    if (auto webView = g_webView.get()) {
        try {
            webView.NavigationCompleted(g_navigationCompletedToken);
        } catch (...) {
            Wh_Log(L"NavigationCompleted revoke error %08X",
                   winrt::to_hresult());
        }
        RunScript(webView, L"if(window.__winvPanelTweaks && window.__winvPanelTweaks.previewStoreStop)"
                           L"window.__winvPanelTweaks.previewStoreStop();" + script);
        try { RestorePanelTitle(); }
        catch (...) { Wh_Log(L"RestorePanelTitle error %08X", winrt::to_hresult()); }
        try { webView.FrameNavigationStarting(g_previewNavigationToken); }
        catch (...) { Wh_Log(L"Preview bridge revoke error %08X", winrt::to_hresult()); }
    }
    g_webView = nullptr;
}

////////////////////////////////////////////////////////////////////////////////
// Panel size.
//
// ExpressiveSuggestionUIPage::ResetControlSize(Size) in InputApp.dll computes
// the panel's size and hands it to the view position and size manager. Its
// callers, TryShow and OnAvailableSizeChanged, pass Size::Empty, whose negative
// width means "use the default": 360 wide, and the title row (32) plus 368
// high. A non-negative size would be used as is. Either way the result is
// capped by the TextInputViewAvailableSize that the shell reports for the
// panel's position type, which is 360 x 418, so a bigger size needs that cap
// raised too. It is read through the IMapView that TextInput.dll implements,
// both by ResetControlSize and, later, when the shell places the panel.

// When the pinned view shortcut last opened the panel (GetTickCount64), or 0.
// The shortcut lives in the mod's tool process and the panel in
// TextInputHost.exe, so the time is kept in a small named shared memory block
// that both open.
HANDLE g_pinnedViewRequestMapping;
LONG64 volatile* g_pinnedViewRequestTime;

void OpenPinnedViewRequest() {
    g_pinnedViewRequestMapping = CreateFileMapping(
        INVALID_HANDLE_VALUE, nullptr, PAGE_READWRITE, 0, sizeof(LONG64),
        L"Local\\" WH_MOD_ID L"_PinnedViewRequest");
    if (!g_pinnedViewRequestMapping) {
        Wh_Log(L"CreateFileMapping error %u", GetLastError());
        return;
    }
    g_pinnedViewRequestTime = static_cast<LONG64 volatile*>(
        MapViewOfFile(g_pinnedViewRequestMapping, FILE_MAP_ALL_ACCESS, 0, 0,
                      sizeof(LONG64)));
    if (!g_pinnedViewRequestTime) {
        Wh_Log(L"MapViewOfFile error %u", GetLastError());
    }
}

void ClosePinnedViewRequest() {
    if (g_pinnedViewRequestTime) {
        UnmapViewOfFile(const_cast<LONG64*>(g_pinnedViewRequestTime));
        g_pinnedViewRequestTime = nullptr;
    }
    if (g_pinnedViewRequestMapping) {
        CloseHandle(g_pinnedViewRequestMapping);
        g_pinnedViewRequestMapping = nullptr;
    }
}

void SetPinnedViewRequest() {
    if (g_pinnedViewRequestTime) {
        InterlockedExchange64(g_pinnedViewRequestTime, GetTickCount64());
    }
}

// True if the panel that is opening was opened by the pinned view shortcut.
// The window is short so that a request the panel never acted on (the
// synthesized Win+V can be dropped, e.g. when an elevated window is in front)
// doesn't apply to a later, unrelated opening.
bool ConsumePinnedViewRequest() {
    constexpr ULONGLONG kMaxDelayMs = 500;
    if (!g_pinnedViewRequestTime) {
        return false;
    }
    ULONGLONG requestTime = InterlockedExchange64(g_pinnedViewRequestTime, 0);
    return requestTime && GetTickCount64() - requestTime < kMaxDelayMs;
}

// The size the last ResetControlSize asked for, or 0 when the panel keeps its
// default size.
std::atomic<float> g_requestedWidth = 0;
std::atomic<float> g_requestedHeight = 0;

// The TextInputViewPositionType the panel asks the limit for. It is read from
// the lookup ResetControlSize makes, so limits of other views in the process,
// such as the touch keyboard, stay as they are.
constexpr int kUnknownPositionType = -1;
std::atomic<int> g_panelPositionType = kUnknownPositionType;
thread_local bool t_inResetControlSize = false;

// The usable area of the monitor the panel opens on, in DIPs.
wf::Size GetWorkAreaSize() {
    HMONITOR monitor =
        MonitorFromWindow(GetForegroundWindow(), MONITOR_DEFAULTTONEAREST);
    MONITORINFO info = {sizeof(info)};
    if (!monitor || !GetMonitorInfo(monitor, &info)) {
        return {FLT_MAX, FLT_MAX};
    }

    UINT dpiX = 96, dpiY = 96;
    switch (GetAwarenessFromDpiAwarenessContext(GetThreadDpiAwarenessContext())) {
        case DPI_AWARENESS_PER_MONITOR_AWARE:
            if (FAILED(GetDpiForMonitor(monitor, MDT_EFFECTIVE_DPI, &dpiX,
                                        &dpiY))) {
                dpiX = dpiY = GetDpiForSystem();
            }
            break;
        case DPI_AWARENESS_SYSTEM_AWARE:
            dpiX = dpiY = GetDpiForSystem();
            break;
        default:
            break;
    }
    return {(info.rcWork.right - info.rcWork.left) * 96.0f / dpiX,
            (info.rcWork.bottom - info.rcWork.top) * 96.0f / dpiY};
}

using ResetControlSize_t = void(WINAPI*)(void* pThis, wf::Size size);
ResetControlSize_t ResetControlSize_Original;
void WINAPI ResetControlSize_Hook(void* pThis, wf::Size size) {
    int widthPercent = g_panelWidthPercent;
    int heightPercent = g_panelHeightPercent;
    Wh_Log(L"ResetControlSize %.1f x %.1f, scale %d%% x %d%%", size.Width,
           size.Height, widthPercent, heightPercent);
    bool resized = widthPercent != 100 || heightPercent != 100;
    if (resized) {
        if (size.Width < 0) {
            size = {kDefaultPanelWidth, kDefaultPanelHeight};
        }
        size.Width *= widthPercent / 100.0f;
        size.Height *= heightPercent / 100.0f;
    }

    g_requestedWidth = resized ? size.Width : 0;
    g_requestedHeight = resized ? size.Height : 0;
    t_inResetControlSize = true;
    ResetControlSize_Original(pThis, size);
    t_inResetControlSize = false;

    try {
        TrackPanelWebView(pThis);
        if (auto webView = g_webView.get(); webView && !g_unloading) {
            UpdatePanelTitleSafely(webView);
        }
    } catch (...) {
        Wh_Log(L"TrackPanelWebView error %08X", winrt::to_hresult());
    }
}

// TryShow runs each time the panel opens (ResetControlSize also runs when the
// available size changes), so the view is set only here: a size change while
// the panel is open keeps the view the user chose.
using TryShow_t = void(WINAPI*)(void* pThis);
TryShow_t TryShow_Original;
void WINAPI TryShow_Hook(void* pThis) {
    TryShow_Original(pThis);

    try {
        if (auto webView = g_webView.get(); webView && !g_unloading) {
            RunScript(webView, PanelOpenScript(ConsumePinnedViewRequest()));
            UpdatePanelTitleSafely(webView);
        }
    } catch (...) {
        Wh_Log(L"TryShow error %08X", winrt::to_hresult());
    }
}

// TextInputViewAvailableSize starts with two Windows::Foundation::Size, both
// holding the available size.
struct AvailableSize {
    wf::Size size[2];
};

using AvailableSizeLookup_t = HRESULT(WINAPI*)(void* pThis,
                                               int key,
                                               AvailableSize* result);
AvailableSizeLookup_t AvailableSizeLookup_Original;
HRESULT WINAPI AvailableSizeLookup_Hook(void* pThis,
                                        int key,
                                        AvailableSize* result) {
    HRESULT hr = AvailableSizeLookup_Original(pThis, key, result);
    if (t_inResetControlSize) {
        g_panelPositionType = key;
    }
    if (FAILED(hr) || key != g_panelPositionType || g_requestedWidth <= 0 ||
        (g_panelWidthPercent == 100 && g_panelHeightPercent == 100)) {
        return hr;
    }
    // The layout of the struct comes from reverse engineering. Both sizes hold
    // the same limit, so leave the result alone if they don't.
    if (result->size[0].Width != result->size[1].Width ||
        result->size[0].Height != result->size[1].Height) {
        return hr;
    }

    wf::Size workArea = GetWorkAreaSize();
    float width = std::min(g_requestedWidth.load(), workArea.Width);
    float height = std::min(g_requestedHeight.load(), workArea.Height);
    for (auto& size : result->size) {
        size.Width = std::max(size.Width, width);
        size.Height = std::max(size.Height, height);
    }
    return hr;
}

bool HookTextInput(HMODULE module) {
    // clang-format off
    WindhawkUtils::SYMBOL_HOOK textInputDllHooks[] = {
        {
            {LR"(?__abi_Windows_Foundation_Collections_?$IMapView@W4TextInputViewPositionType@Common@TextInput@Experiences@ComposableShell@WindowsInternal@@VTextInputViewAvailableSize@23456@____abi_Lookup@?Q?$IMapView@W4TextInputViewPositionType@Common@TextInput@Experiences@ComposableShell@WindowsInternal@@VTextInputViewAvailableSize@23456@@Collections@Foundation@Windows@@?$MapView@W4TextInputViewPositionType@Common@TextInput@Experiences@ComposableShell@WindowsInternal@@VTextInputViewAvailableSize@23456@U?$less@W4TextInputViewPositionType@Common@TextInput@Experiences@ComposableShell@WindowsInternal@@@std@@$00$00@2Platform@@UE$AAAJW4TextInputViewPositionType@Common@TextInput@Experiences@ComposableShell@WindowsInternal@@PEAVTextInputViewAvailableSize@89Experiences@ComposableShell@WindowsInternal@@@Z)"},
            &AvailableSizeLookup_Original,
            AvailableSizeLookup_Hook,
        },
    };
    // clang-format on
    if (!WindhawkUtils::HookSymbols(module, textInputDllHooks,
                                    ARRAYSIZE(textInputDllHooks))) {
        Wh_Log(L"Couldn't hook TextInput.dll, the panel can't grow past its "
               L"default size");
        return false;
    }
    return true;
}

std::atomic<bool> g_inputAppHooked;

bool HookInputApp(HMODULE module) {
    // clang-format off
    WindhawkUtils::SYMBOL_HOOK inputAppDllHooks[] = {
        {
            {LR"(private: void __cdecl WindowsInternal::ComposableShell::Experiences::TextInputUndocked::InputApp::ExpressiveSuggestionUIPage::ResetControlSize(class Windows::Foundation::Size))"},
            &ResetControlSize_Original,
            ResetControlSize_Hook,
        },
        {
            {LR"(private: void __cdecl WindowsInternal::ComposableShell::Experiences::TextInputUndocked::InputApp::ExpressiveSuggestionUIPage::TryShow(void))"},
            &TryShow_Original,
            TryShow_Hook,
            // Optional: without it only the shortcut's pinned view is lost,
            // and resizing keeps working.
            true,
        },
    };
    // clang-format on
    if (!WindhawkUtils::HookSymbols(module, inputAppDllHooks,
                                    ARRAYSIZE(inputAppDllHooks))) {
        Wh_Log(L"Couldn't hook InputApp.dll, the panel can't be changed");
        return false;
    }
    return true;
}

bool IsModuleNamed(HMODULE module, PCWSTR moduleName) {
    WCHAR path[MAX_PATH];
    DWORD length = GetModuleFileName(module, path, ARRAYSIZE(path));
    if (!length || length == ARRAYSIZE(path)) {
        return false;
    }
    PCWSTR name = wcsrchr(path, L'\\');
    return name && _wcsicmp(name + 1, moduleName) == 0;
}

std::atomic<bool> g_textInputHooked;

// Hooks InputApp.dll once, from whichever path sees it loaded first. Hooks set
// after Wh_ModInit need to be applied.
void HookInputAppOnce(HMODULE module, bool applyHookOperations) {
    if (g_inputAppHooked.exchange(true)) {
        return;
    }
    if (HookInputApp(module) && applyHookOperations) {
        Wh_ApplyHookOperations();
    }
}

// The same for TextInput.dll, which loads on its own schedule.
void HookTextInputOnce(HMODULE module, bool applyHookOperations) {
    if (g_textInputHooked.exchange(true)) {
        return;
    }
    if (HookTextInput(module) && applyHookOperations) {
        Wh_ApplyHookOperations();
    }
}

// InputApp.dll and TextInput.dll are usually loaded after the mod, when the
// app activates.
using LoadLibraryExW_t = decltype(&LoadLibraryExW);
LoadLibraryExW_t LoadLibraryExW_Original;
HMODULE WINAPI LoadLibraryExW_Hook(LPCWSTR lpLibFileName,
                                   HANDLE hFile,
                                   DWORD dwFlags) {
    HMODULE module = LoadLibraryExW_Original(lpLibFileName, hFile, dwFlags);
    if (module && !g_inputAppHooked && IsModuleNamed(module, L"InputApp.dll")) {
        Wh_Log(L"InputApp.dll loaded");
        HookInputAppOnce(module, true);
    }
    if (module && !g_textInputHooked &&
        IsModuleNamed(module, L"TextInput.dll")) {
        Wh_Log(L"TextInput.dll loaded");
        HookTextInputOnce(module, true);
    }
    return module;
}

////////////////////////////////////////////////////////////////////////////////
// Browser processes.
//
// Only the main Chrome/Edge process writes clipboard data; child processes
// such as renderers and GPU processes have a --type= command-line switch. The
// browser hook is installed only when the user enables its opt-in setting.

// Chrome and Edge write this format when a page copy should not be added to
// clipboard history. The opt-in setting changes only the local-history DWORD;
// Chromium's separate cloud-upload format (and any explicit exclusion marker)
// remains unchanged.
using SetClipboardData_t = decltype(&SetClipboardData);
SetClipboardData_t SetClipboardData_Original;

HANDLE WINAPI SetClipboardData_Hook(UINT format, HANDLE data) {
    if (g_includePrivateBrowserClipboard &&
        format == g_canIncludeInClipboardHistoryFormat && data) {
        void* value = GlobalLock(static_cast<HGLOBAL>(data));
        if (value) {
            if (GlobalSize(static_cast<HGLOBAL>(data)) >= sizeof(DWORD) &&
                *static_cast<DWORD*>(value) == 0) {
                *static_cast<DWORD*>(value) = 1;
            }
            GlobalUnlock(static_cast<HGLOBAL>(data));
        }
    }

    return SetClipboardData_Original(format, data);
}

bool IsSupportedBrowserProcess() {
    return IsModuleNamed(nullptr, L"chrome.exe") ||
           IsModuleNamed(nullptr, L"msedge.exe");
}

bool IsBrowserMainProcess() {
    int argc;
    LPWSTR* argv = CommandLineToArgvW(GetCommandLine(), &argc);
    if (!argv) {
        Wh_Log(L"CommandLineToArgvW failed");
        return false;
    }

    bool isMainProcess = true;
    for (int i = 1; i < argc; i++) {
        if (wcsncmp(argv[i], L"--type=", sizeof("--type=") - 1) == 0) {
            isMainProcess = false;
            break;
        }
    }

    LocalFree(argv);
    return isMainProcess;
}

bool IsBrowserClipboardHistoryOverrideEnabled() {
    return Wh_GetIntSetting(L"includePrivateBrowserClipboard") != 0;
}

bool g_isBrowserProcess;

BOOL BrowserModInit() {
    g_canIncludeInClipboardHistoryFormat =
        RegisterClipboardFormat(L"CanIncludeInClipboardHistory");
    if (!g_canIncludeInClipboardHistoryFormat) {
        Wh_Log(L"RegisterClipboardFormat failed, error %u", GetLastError());
        return FALSE;
    }

    if (!WindhawkUtils::SetFunctionHook(SetClipboardData,
                                        SetClipboardData_Hook,
                                        &SetClipboardData_Original)) {
        Wh_Log(L"Couldn't hook SetClipboardData");
        return FALSE;
    }
    Wh_Log(L"Clipboard history marker hook installed for browser process");
    return TRUE;
}

////////////////////////////////////////////////////////////////////////////////
// The pinned view shortcut.
//
// TextInputHost.exe can't have a global shortcut: RegisterHotKey fails there
// with ERROR_ACCESS_DENIED, and a low-level keyboard hook installs but is
// never called. So the shortcut runs in the mod's own tool process (a
// windhawk.exe started for this mod, see the end of the file), where it is
// registered with RegisterHotKey on a thread of its own.
//
// Pressing it records the time in the shared pinned view request and presses
// Win+V for the user, which opens the panel as usual; the next TryShow in
// TextInputHost.exe then switches the page to the pinned view. A shortcut that
// another program or the shell has already registered can't be used, and the
// log says so.

constexpr int kHotkeyId = 1;
constexpr UINT kReloadHotkeyMsg = WM_APP + 1;

std::mutex g_hotkeyThreadMutex;
HANDLE g_hotkeyThread;
DWORD g_hotkeyThreadId;

bool IsKeyDown(int vk) {
    return GetAsyncKeyState(vk) < 0;
}

void AddKey(std::vector<INPUT>& inputs, WORD vk, bool up) {
    INPUT input = {INPUT_KEYBOARD};
    input.ki.wVk = vk;
    input.ki.dwFlags = up ? KEYEVENTF_KEYUP : 0;
    if (vk == VK_LWIN || vk == VK_RWIN || vk == VK_RCONTROL || vk == VK_RMENU) {
        input.ki.dwFlags |= KEYEVENTF_EXTENDEDKEY;
    }
    inputs.push_back(input);
}

// An unassigned virtual-key code, pressed before Alt is released so that the
// foreground app doesn't take the release as a lone Alt press and open its
// menu bar (the shortcut's own key was taken by RegisterHotKey).
constexpr WORD kMaskKey = 0xE8;

// Presses Win+V for the user: the shortcut's other modifiers are released
// first, and Win is held only if the user isn't holding it already.
void OpenPinnedView() {
    std::vector<INPUT> inputs;
    if (IsKeyDown(VK_MENU)) {
        AddKey(inputs, kMaskKey, false);
        AddKey(inputs, kMaskKey, true);
    }
    for (WORD vk : {VK_LSHIFT, VK_RSHIFT, VK_LCONTROL, VK_RCONTROL, VK_LMENU,
                    VK_RMENU}) {
        if (IsKeyDown(vk)) {
            AddKey(inputs, vk, true);
        }
    }
    bool winDown = IsKeyDown(VK_LWIN) || IsKeyDown(VK_RWIN);
    if (!winDown) {
        AddKey(inputs, VK_LWIN, false);
    }
    AddKey(inputs, 'V', false);
    AddKey(inputs, 'V', true);
    if (!winDown) {
        AddKey(inputs, VK_LWIN, true);
    }

    SetPinnedViewRequest();
    if (SendInput((UINT)inputs.size(), inputs.data(), sizeof(INPUT)) !=
        inputs.size()) {
        Wh_Log(L"SendInput error %u", GetLastError());
    }
}

// Registers the shortcut from the current settings, replacing the previous
// one. Runs on the shortcut thread, which receives its WM_HOTKEY.
void RegisterPinnedViewHotkey() {
    UnregisterHotKey(nullptr, kHotkeyId);
    UINT vk = g_hotkeyVk;
    if (!vk) {
        return;
    }
    if (RegisterHotKey(nullptr, kHotkeyId, g_hotkeyModifiers | MOD_NOREPEAT,
                       vk)) {
        Wh_Log(L"Pinned view shortcut registered");
    } else {
        DWORD error = GetLastError();
        Wh_Log(L"Couldn't register the pinned view shortcut, error %u%s", error,
               error == ERROR_HOTKEY_ALREADY_REGISTERED
                   ? L" (already used by another program or by Windows)"
                   : L"");
    }
}

DWORD WINAPI HotkeyThreadProc(PVOID readyEvent) {
    // Creates the thread's message queue before the thread is reported ready,
    // so that messages posted to it aren't lost.
    MSG msg;
    PeekMessage(&msg, nullptr, WM_USER, WM_USER, PM_NOREMOVE);
    RegisterPinnedViewHotkey();
    SetEvent(static_cast<HANDLE>(readyEvent));

    while (GetMessage(&msg, nullptr, 0, 0) > 0) {
        if (msg.message == WM_HOTKEY && msg.wParam == kHotkeyId) {
            Wh_Log(L"Pinned view shortcut pressed");
            OpenPinnedView();
        } else if (msg.message == kReloadHotkeyMsg) {
            RegisterPinnedViewHotkey();
        }
    }

    UnregisterHotKey(nullptr, kHotkeyId);
    return 0;
}

// Starts the shortcut thread, from WhTool_ModInit.
void StartHotkeyThread() {
    std::lock_guard lock(g_hotkeyThreadMutex);
    if (g_hotkeyThread || g_unloading) {
        return;
    }
    HANDLE readyEvent = CreateEvent(nullptr, TRUE, FALSE, nullptr);
    if (!readyEvent) {
        return;
    }
    g_hotkeyThread = CreateThread(nullptr, 0, HotkeyThreadProc, readyEvent, 0,
                                  &g_hotkeyThreadId);
    if (g_hotkeyThread) {
        WaitForSingleObject(readyEvent, INFINITE);
    }
    CloseHandle(readyEvent);
}

void ReloadHotkey() {
    std::lock_guard lock(g_hotkeyThreadMutex);
    if (g_hotkeyThread) {
        PostThreadMessage(g_hotkeyThreadId, kReloadHotkeyMsg, 0, 0);
    }
}

void StopHotkeyThread() {
    std::lock_guard lock(g_hotkeyThreadMutex);
    if (!g_hotkeyThread) {
        return;
    }
    PostThreadMessage(g_hotkeyThreadId, WM_QUIT, 0, 0);
    WaitForSingleObject(g_hotkeyThread, INFINITE);
    CloseHandle(g_hotkeyThread);
    g_hotkeyThread = nullptr;
}

////////////////////////////////////////////////////////////////////////////////
// Running code on the panel's UI thread.

using RunFromWindowThreadProc_t = void(WINAPI*)(PVOID parameter);

bool RunFromWindowThread(HWND hWnd,
                         RunFromWindowThreadProc_t proc,
                         PVOID procParam) {
    static const UINT runFromWindowThreadRegisteredMsg =
        RegisterWindowMessage(L"Windhawk_RunFromWindowThread_" WH_MOD_ID);

    struct RUN_FROM_WINDOW_THREAD_PARAM {
        RunFromWindowThreadProc_t proc;
        PVOID procParam;
    };

    DWORD dwThreadId = GetWindowThreadProcessId(hWnd, nullptr);
    if (dwThreadId == 0) {
        return false;
    }

    if (dwThreadId == GetCurrentThreadId()) {
        proc(procParam);
        return true;
    }

    HHOOK hook = SetWindowsHookEx(
        WH_CALLWNDPROC,
        // WINAPI is needed for the 32-bit build.
        [](int nCode, WPARAM wParam, LPARAM lParam) WINAPI -> LRESULT {
            if (nCode == HC_ACTION) {
                const CWPSTRUCT* cwp = (const CWPSTRUCT*)lParam;
                if (cwp->message == runFromWindowThreadRegisteredMsg) {
                    RUN_FROM_WINDOW_THREAD_PARAM* param =
                        (RUN_FROM_WINDOW_THREAD_PARAM*)cwp->lParam;
                    param->proc(param->procParam);
                }
            }

            return CallNextHookEx(nullptr, nCode, wParam, lParam);
        },
        nullptr, dwThreadId);
    if (!hook) {
        return false;
    }

    RUN_FROM_WINDOW_THREAD_PARAM param;
    param.proc = proc;
    param.procParam = procParam;
    SendMessage(hWnd, runFromWindowThreadRegisteredMsg, 0, (LPARAM)&param);

    UnhookWindowsHookEx(hook);

    return true;
}

// Every XAML UI thread owns a message-only XAMLMessageWindowClass window, which
// is a reliable way to reach the thread.
HWND FindXamlMessageWindow(DWORD threadId) {
    HWND hWnd = nullptr;
    while ((hWnd = FindWindowEx(HWND_MESSAGE, hWnd, L"XAMLMessageWindowClass",
                                nullptr))) {
        if (GetWindowThreadProcessId(hWnd, nullptr) == threadId) {
            return hWnd;
        }
    }
    return nullptr;
}

// Runs proc on the panel's UI thread and waits for it, if the panel's WebView
// was found.
void RunOnPanelThread(RunFromWindowThreadProc_t proc, PVOID param) {
    DWORD threadId = g_panelThreadId;
    if (!threadId) {
        return;
    }
    HWND hWnd = FindXamlMessageWindow(threadId);
    if (!hWnd || !RunFromWindowThread(hWnd, proc, param)) {
        Wh_Log(L"Couldn't run on the panel's thread %u", threadId);
    }
}

////////////////////////////////////////////////////////////////////////////////

// The mod runs in TextInputHost.exe for panel changes, in Chrome/Edge for the
// optional clipboard-history setting, and in its own tool process for the
// pinned view shortcut.
bool g_isPanelProcess;

BOOL PanelModInit() {
    InitializePreviewStorage();
    Wh_Log(L">");

    LoadSettings();
    OpenPinnedViewRequest();

    HMODULE inputApp = GetModuleHandle(L"InputApp.dll");
    HMODULE textInput = GetModuleHandle(L"TextInput.dll");
    if (inputApp) {
        HookInputAppOnce(inputApp, false);
    }
    if (textInput) {
        HookTextInputOnce(textInput, false);
    }
    if (!inputApp || !textInput) {
        HMODULE kernelBase = GetModuleHandle(L"kernelbase.dll");
        auto pLoadLibraryExW = (LoadLibraryExW_t)GetProcAddress(
            kernelBase, "LoadLibraryExW");
        WindhawkUtils::SetFunctionHook(pLoadLibraryExW, LoadLibraryExW_Hook,
                                       &LoadLibraryExW_Original);
    }
    return TRUE;
}

void PanelModAfterInit() {
    Wh_Log(L">");

    // The modules may have loaded after the checks in PanelModInit, but before
    // the LoadLibraryExW hook took effect.
    if (!g_inputAppHooked) {
        if (HMODULE inputApp = GetModuleHandle(L"InputApp.dll")) {
            HookInputAppOnce(inputApp, true);
        }
    }
    if (!g_textInputHooked) {
        if (HMODULE textInput = GetModuleHandle(L"TextInput.dll")) {
            HookTextInputOnce(textInput, true);
        }
    }
}

void PanelModSettingsChanged() {
    Wh_Log(L">");
    LoadSettings();
    RunOnPanelThread(ApplyScriptOnPanelThread, nullptr);
}

void PanelModUninit() {
    Wh_Log(L">");
    g_unloading = true;

    // Blocks until the panel's thread has revoked the WebView handlers, so no
    // mod code is left attached to the WebView.
    std::wstring restoreScript = BuildScript(kRestorePageConfig);
    RunOnPanelThread(ReleaseWebViewOnPanelThread, &restoreScript);
    ClosePinnedViewRequest();
}

void Wh_ModBeforeUninit() {
    Wh_Log(L">");
    g_unloading = true;
}

// The tool process: its hotkey thread's message loop keeps it alive.
BOOL WhTool_ModInit() {
    Wh_Log(L">");
    LoadSettings();
    OpenPinnedViewRequest();
    StartHotkeyThread();
    return TRUE;
}

void WhTool_ModSettingsChanged() {
    Wh_Log(L">");
    LoadSettings();
    ReloadHotkey();
}

void WhTool_ModUninit() {
    Wh_Log(L">");
    g_unloading = true;
    StopHotkeyThread();
    ClosePinnedViewRequest();
}

////////////////////////////////////////////////////////////////////////////////
// Windhawk tool mod implementation for mods which don't need to inject to other
// processes or hook other functions. Context:
// https://github.com/ramensoftware/windhawk/wiki/Mods-as-tools:-Running-mods-in-a-dedicated-process
//
// The mod will load and run in a dedicated windhawk.exe process.
//
// Paste the code below as part of the mod code, and use these callbacks:
// * WhTool_ModInit
// * WhTool_ModSettingsChanged
// * WhTool_ModUninit
//
// Currently, other callbacks are not supported.

bool g_isToolModProcessLauncher;
HANDLE g_toolModProcessMutex;

void WINAPI EntryPoint_Hook() {
    Wh_Log(L">");
    ExitThread(0);
}

BOOL Wh_ModInit() {
    // TextInputHost.exe part.
    if (IsModuleNamed(nullptr, L"TextInputHost.exe")) {
        g_isPanelProcess = true;
        return PanelModInit();
    }

    if (IsSupportedBrowserProcess()) {
        // Only the browser process writes to the clipboard. With the option
        // off, keep the mod out of Chrome/Edge entirely; Windhawk reloads the
        // mod when the setting changes.
        if (!IsBrowserMainProcess() ||
            !IsBrowserClipboardHistoryOverrideEnabled()) {
            return FALSE;
        }

        g_isBrowserProcess = true;
        g_includePrivateBrowserClipboard = true;
        return BrowserModInit();
    }

    DWORD sessionId;
    if (ProcessIdToSessionId(GetCurrentProcessId(), &sessionId) &&
        sessionId == 0) {
        return FALSE;
    }

    bool isExcluded = false;
    bool isToolModProcess = false;
    bool isCurrentToolModProcess = false;
    int argc;
    LPWSTR* argv = CommandLineToArgvW(GetCommandLine(), &argc);
    if (!argv) {
        Wh_Log(L"CommandLineToArgvW failed");
        return FALSE;
    }

    for (int i = 1; i < argc; i++) {
        if (wcscmp(argv[i], L"-service") == 0 ||
            wcscmp(argv[i], L"-service-start") == 0 ||
            wcscmp(argv[i], L"-service-stop") == 0) {
            isExcluded = true;
            break;
        }
    }

    for (int i = 1; i < argc - 1; i++) {
        if (wcscmp(argv[i], L"-tool-mod") == 0) {
            isToolModProcess = true;
            if (wcscmp(argv[i + 1], WH_MOD_ID) == 0) {
                isCurrentToolModProcess = true;
            }
            break;
        }
    }

    LocalFree(argv);

    if (isExcluded) {
        return FALSE;
    }

    if (isCurrentToolModProcess) {
        g_toolModProcessMutex =
            CreateMutex(nullptr, TRUE, L"windhawk-tool-mod_" WH_MOD_ID);
        if (!g_toolModProcessMutex) {
            Wh_Log(L"CreateMutex failed");
            ExitProcess(1);
        }

        if (GetLastError() == ERROR_ALREADY_EXISTS) {
            Wh_Log(L"Tool mod already running (%s)", WH_MOD_ID);
            ExitProcess(1);
        }

        if (!WhTool_ModInit()) {
            ExitProcess(1);
        }

        IMAGE_DOS_HEADER* dosHeader =
            (IMAGE_DOS_HEADER*)GetModuleHandle(nullptr);
        IMAGE_NT_HEADERS* ntHeaders =
            (IMAGE_NT_HEADERS*)((BYTE*)dosHeader + dosHeader->e_lfanew);

        DWORD entryPointRVA = ntHeaders->OptionalHeader.AddressOfEntryPoint;
        void* entryPoint = (BYTE*)dosHeader + entryPointRVA;

        Wh_SetFunctionHook(entryPoint, (void*)EntryPoint_Hook, nullptr);
        return TRUE;
    }

    if (isToolModProcess) {
        return FALSE;
    }

    g_isToolModProcessLauncher = true;
    return TRUE;
}

void Wh_ModAfterInit() {
    // TextInputHost.exe part.
    if (g_isPanelProcess) {
        PanelModAfterInit();
        return;
    }

    if (g_isBrowserProcess) {
        return;
    }

    if (!g_isToolModProcessLauncher) {
        return;
    }

    WCHAR currentProcessPath[MAX_PATH];
    switch (GetModuleFileName(nullptr, currentProcessPath,
                              ARRAYSIZE(currentProcessPath))) {
        case 0:
        case ARRAYSIZE(currentProcessPath):
            Wh_Log(L"GetModuleFileName failed");
            return;
    }

    WCHAR
    commandLine[MAX_PATH + 2 +
                (sizeof(L" -tool-mod \"" WH_MOD_ID "\"") / sizeof(WCHAR)) - 1];
    swprintf_s(commandLine, L"\"%s\" -tool-mod \"%s\"", currentProcessPath,
               WH_MOD_ID);

    HMODULE kernelModule = GetModuleHandle(L"kernelbase.dll");
    if (!kernelModule) {
        kernelModule = GetModuleHandle(L"kernel32.dll");
        if (!kernelModule) {
            Wh_Log(L"No kernelbase.dll/kernel32.dll");
            return;
        }
    }

    using CreateProcessInternalW_t = BOOL(WINAPI*)(
        HANDLE hUserToken, LPCWSTR lpApplicationName, LPWSTR lpCommandLine,
        LPSECURITY_ATTRIBUTES lpProcessAttributes,
        LPSECURITY_ATTRIBUTES lpThreadAttributes, WINBOOL bInheritHandles,
        DWORD dwCreationFlags, LPVOID lpEnvironment, LPCWSTR lpCurrentDirectory,
        LPSTARTUPINFOW lpStartupInfo,
        LPPROCESS_INFORMATION lpProcessInformation,
        PHANDLE hRestrictedUserToken);
    CreateProcessInternalW_t pCreateProcessInternalW =
        (CreateProcessInternalW_t)GetProcAddress(kernelModule,
                                                 "CreateProcessInternalW");
    if (!pCreateProcessInternalW) {
        Wh_Log(L"No CreateProcessInternalW");
        return;
    }

    STARTUPINFO si{
        .cb = sizeof(STARTUPINFO),
        .dwFlags = STARTF_FORCEOFFFEEDBACK,
    };
    PROCESS_INFORMATION pi;
    if (!pCreateProcessInternalW(nullptr, currentProcessPath, commandLine,
                                 nullptr, nullptr, FALSE, NORMAL_PRIORITY_CLASS,
                                 nullptr, nullptr, &si, &pi, nullptr)) {
        Wh_Log(L"CreateProcess failed");
        return;
    }

    CloseHandle(pi.hProcess);
    CloseHandle(pi.hThread);
}

BOOL Wh_ModSettingsChanged(BOOL* bReload) {
    *bReload = FALSE;

    // TextInputHost.exe part.
    if (g_isPanelProcess) {
        PanelModSettingsChanged();
        return TRUE;
    }

    if (g_isBrowserProcess) {
        bool enabled = IsBrowserClipboardHistoryOverrideEnabled();
        g_includePrivateBrowserClipboard = enabled;
        if (!enabled) {
            // Remove the browser hook as soon as the user turns the option off.
            *bReload = TRUE;
        }
        return TRUE;
    }

    if (g_isToolModProcessLauncher) {
        return TRUE;
    }

    WhTool_ModSettingsChanged();
    return TRUE;
}

void Wh_ModUninit() {
    // TextInputHost.exe part.
    if (g_isPanelProcess) {
        PanelModUninit();
        return;
    }

    if (g_isBrowserProcess) {
        return;
    }

    if (g_isToolModProcessLauncher) {
        return;
    }

    WhTool_ModUninit();
    ExitProcess(0);
}
