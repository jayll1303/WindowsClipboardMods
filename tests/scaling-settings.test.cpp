// Include the actual mod with Windhawk's editing stubs and in-memory settings.
// No hooks are installed and no live Windhawk settings are accessed.
#define WH_MOD
#define WH_EDITING
#include <windhawk_api.h>

#include <array>
#include <climits>
#include <cmath>
#include <cstring>
#include <fstream>
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>
#include <tuple>
#include <vector>

struct TestSettings {
    int width = 100;
    int maxItems = 0;
    int itemScale = 100;
    bool scaleContent = false;
    int minItems = 1;
    int minLines = 0;
    int maxLines = 0;
    bool hideAllTabs = false;
    PCWSTR position = L"default";
    int hideOneTab = -1;
    bool pinnedButton = false;
    bool clipboardSearch = false;
    bool quickPaste = false;
    bool privateBrowsers = false;
    PCWSTR hotkey = L"";
    // The settings of versions up to 1.7, which may still be stored.
    int oldMinLines = 0;
    int oldMaxLines = 0;
} settings;

int TestGetIntSetting(PCWSTR name, ...) {
    if (wcscmp(name, L"panelWidth") == 0) return settings.width;
    if (wcscmp(name, L"minimumVisibleItems") == 0) return settings.minItems;
    if (wcscmp(name, L"maximumVisibleItems") == 0) return settings.maxItems;
    if (wcscmp(name, L"textLinesMinimum") == 0) return settings.minLines;
    if (wcscmp(name, L"textLinesMaximum") == 0) return settings.maxLines;
    if (wcscmp(name, L"minimumTextLines") == 0) return settings.oldMinLines;
    if (wcscmp(name, L"maximumTextLines") == 0) return settings.oldMaxLines;
    if (wcscmp(name, L"clipboardItemScale") == 0) return settings.itemScale;
    if (wcscmp(name, L"scaleContent") == 0) return settings.scaleContent;
    if (wcscmp(name, L"pinnedView.button") == 0) return settings.pinnedButton;
    if (wcscmp(name, L"clipboardSearch") == 0) return settings.clipboardSearch;
    if (wcscmp(name, L"quickPaste") == 0) return settings.quickPaste;
    if (wcscmp(name, L"includePrivateBrowserClipboard") == 0) return settings.privateBrowsers;
    if (wcsncmp(name, L"hide", 4) == 0) {
        PCWSTR const tabs[] = {L"hideRecent", L"hideEmoji", L"hideGif", L"hideKaomoji", L"hideSymbols"};
        return settings.hideAllTabs ||
               (settings.hideOneTab >= 0 && wcscmp(name, tabs[settings.hideOneTab]) == 0);
    }
    return 0;
}
PCWSTR themeSetting = L"";
PCWSTR TestGetStringSetting(PCWSTR name, ...) {
    if (wcscmp(name, L"clipboardTheme") == 0) return themeSetting;
    if (wcscmp(name, L"pinnedView.hotkey") == 0) return settings.hotkey;
    return wcscmp(name, L"panelPosition") == 0 ? settings.position : L"";
}
void TestFreeStringSetting(PCWSTR) {}

// The mod's own values, which Windhawk keeps between runs.
std::map<std::wstring, int> storedValues;
bool storageFails = false;
int TestGetIntValue(PCWSTR name, int defaultValue) {
    auto found = storedValues.find(name);
    return storageFails || found == storedValues.end() ? defaultValue : found->second;
}
BOOL TestSetIntValue(PCWSTR name, int value) {
    if (!storageFails) storedValues[name] = value;
    return !storageFails;
}

#define Wh_GetIntValue TestGetIntValue
#define Wh_SetIntValue TestSetIntValue
#define Wh_GetIntSetting TestGetIntSetting
#define Wh_GetStringSetting TestGetStringSetting
#define Wh_FreeStringSetting TestFreeStringSetting
#include "mod-under-test.h"

void Check(bool condition, char const* message) {
    if (!condition) throw std::runtime_error(message);
}

int g_sentPositionType = -1;
void WINAPI TestTrySetPositionAndSize(void*, int* info) { g_sentPositionType = *info; }
wf::Size g_recordedSize;
void WINAPI TestRecordResetControlSize(void*, wf::Size size) { g_recordedSize = size; }

int SendPositionType(int type, bool inResetControlSize, bool centerScreenUsable) {
    TrySetPositionAndSize_Original = TestTrySetPositionAndSize;
    int info[0xAC / sizeof(int)] = {type};
    t_centerScreen = {};
    t_centerScreen.check = centerScreenUsable ? CenterScreenCheck::Usable : CenterScreenCheck::NoKey;
    t_inResetControlSize = inResetControlSize;
    TrySetPositionAndSize_Hook(nullptr, info);
    t_inResetControlSize = false;
    t_centerScreen = {};
    return g_sentPositionType;
}

// The available sizes Windows gives the panel, by position type. Each holds
// two sizes, as TextInputViewAvailableSize does; GetPlacement and
// ResetControlSize cap the panel by the second. When the shell sends none,
// TextInput.dll offers FollowingCaret, AboveCaretImmovable,
// RightBottomFloating and CenterBottomDocked, but not CenterScreen.
using SizePair = std::array<wf::Size, 2>;
using AvailableSizes = std::map<int, SizePair>;
constexpr float kWindowsLimit = 100;
SizePair Both(float limit) { return {wf::Size{limit, limit}, wf::Size{limit, limit}}; }
AvailableSizes const kFallbackSizes = {{2, Both(kWindowsLimit * 2)},
                                       {8, Both(kWindowsLimit)},
                                       {11, Both(kWindowsLimit)},
                                       {13, Both(kWindowsLimit)}};

// Results HasKey and Lookup give for CenterScreen, to stand in for failures.
HRESULT g_centerHasKeyResult = S_OK;
HRESULT g_centerLookupResult = S_OK;

HRESULT WINAPI TestHasKey(void* sizes, int key, bool* found) {
    if (key == kCenterScreenPositionType && FAILED(g_centerHasKeyResult)) return g_centerHasKeyResult;
    *found = static_cast<AvailableSizes*>(sizes)->contains(key);
    return S_OK;
}
HRESULT WINAPI TestLookup(void* sizes, int key, AvailableSize* result) {
    if (key == kCenterScreenPositionType && FAILED(g_centerLookupResult)) return g_centerLookupResult;
    auto& limits = *static_cast<AvailableSizes*>(sizes);
    auto it = limits.find(key);
    if (it == limits.end()) return E_BOUNDS;
    result->size[0] = it->second[0];
    result->size[1] = it->second[1];
    return S_OK;
}

// The size the shell caps the panel by: the second one.
wf::Size LookUpLimit(AvailableSizes& sizes, int key) {
    AvailableSize result{};
    return SUCCEEDED(AvailableSizeLookup_Hook(&sizes, key, &result)) ? result.size[1] : wf::Size{};
}
float LookUpWidth(AvailableSizes& sizes, int key) { return LookUpLimit(sizes, key).Width; }

// What the shell did with the last placement it was sent.
struct Placement {
    bool shown;
    int type;
    float width;
    float height;
} g_placement;
bool g_placeNow = true;
int g_sentInfo[0xAC / sizeof(int)];

// GetPlacement in TextInput.dll drops the whole placement when it has no size
// for the sent position type, so the panel doesn't open. Otherwise it caps
// each requested dimension by the second size it looks up for that type. Both
// go through the map's HasKey and Lookup, which the mod hooks.
float Cap(float requested, float limit) {
    return requested <= 0 || requested > limit ? limit : requested;
}
void Place(AvailableSizes& sizes, int const* info) {
    bool found = false;
    // Without the HasKey symbol the mod installs no HasKey hook.
    (AvailableSizeHasKey_Original ? AvailableSizeHasKey_Hook : TestHasKey)(&sizes, info[0], &found);
    if (!found) {
        g_placement = {false, info[0], 0, 0};
        return;
    }
    wf::Size limit = LookUpLimit(sizes, info[0]);
    auto requested = reinterpret_cast<float const*>(info + 1);
    g_placement = {true, info[0], Cap(requested[0], limit.Width), Cap(requested[1], limit.Height)};
}

// The shell places the panel at once when it is shown, or later in TryShow.
void WINAPI TestPlaceAtOnceOrLater(void* sizes, int* info) {
    std::memcpy(g_sentInfo, info, sizeof(g_sentInfo));
    if (g_placeNow) Place(*static_cast<AvailableSizes*>(sizes), info);
}

// InputApp's ResetControlSize looks up the size for its position type, then
// sends that type and its size to the shell.
void WINAPI TestResetControlSize(void* sizes, wf::Size size) {
    AvailableSize available{};
    AvailableSizeLookup_Hook(sizes, kFollowingCaretPositionType, &available);
    int info[0xAC / sizeof(int)] = {kFollowingCaretPositionType};
    auto requested = reinterpret_cast<float*>(info + 1);
    requested[0] = size.Width > 0 ? size.Width : available.size[1].Width;
    requested[1] = size.Height > 0 ? size.Height : available.size[1].Height;
    TrySetPositionAndSize_Hook(sizes, info);
}

// Opens the panel at the size Windows asks for, as TryShow does.
void OpenPanel(AvailableSizes& sizes) {
    AvailableSizeLookup_Original = TestLookup;
    AvailableSizeHasKey_Original = TestHasKey;
    TrySetPositionAndSize_Original = TestPlaceAtOnceOrLater;
    ResetControlSize_Original = TestResetControlSize;
    g_placement = {};
    ResizePanel(&sizes, {-1, -1});
    if (!g_placeNow) Place(sizes, g_sentInfo);
}

// A panel the shell can show: placed, at a finite size inside the work area.
bool IsShownInWorkArea(wf::Size workArea) {
    return g_placement.shown && std::isfinite(g_placement.width) &&
           std::isfinite(g_placement.height) && g_placement.width > 0 && g_placement.height > 0 &&
           g_placement.width <= workArea.Width && g_placement.height <= workArea.Height;
}

int main(int argc, char** argv) {
    if (argc != 2) return 2;
    try {
        int checks = 0;
        // Values this release does not offer keep the native panel.
        Check(std::size(kThemes) == 6 && kThemes[0] == L"command" && kThemes[1] == L"compact" &&
                  kThemes[2] == L"terminal" && kThemes[3] == L"oled" && kThemes[4] == L"paper" &&
                  kThemes[5] == L"neo", "Unexpected theme list");
        themeSetting = L"";
        LoadSettings();
        std::wstring nativeConfig = g_pageConfig;
        for (auto value : {L"native", L"", L"Paper", L"studio", L"shelf", L"OLED", L"Terminal",
                           L"glass", L"neo-brutalism", L"Compact", L"Command", L"oops'bad"}) {
            themeSetting = value;
            LoadSettings();
            Check(g_pageConfig == nativeConfig && g_theme.empty(),
                  "A native or unknown theme changed the page configuration");
            checks++;
        }
        // A theme adds only its name; sizing, position and the tab row stay as set.
        settings = {150, 6, 120, false, 2, 4, 5, true, L"center"};
        themeSetting = L"";
        LoadSettings();
        nativeConfig = g_pageConfig;
        for (auto offered : kThemes) {
            std::wstring name(offered);
            themeSetting = name.c_str();
            LoadSettings();
            Check(g_theme == name && g_pageConfig == nativeConfig.substr(0, nativeConfig.find(L",pinnedView:")) +
                      L",theme:'" + name + L"'" + nativeConfig.substr(nativeConfig.find(L",pinnedView:")),
                  "A theme changed other settings in the page configuration");
            Check(g_panelWidthPercent == 150 && g_centerPanel, "A theme changed the panel size or position");
            checks++;
        }
        // The settings contract: with any theme, every other setting reaches the
        // panel exactly as it does with Windows default.
        {
            std::vector<TestSettings> cases(1);
            auto add = [&cases](auto change) { cases.push_back({}); change(cases.back()); };
            for (int width : {50, 180, 300}) {
                add([=](TestSettings& s) { s.width = width; });
                add([=](TestSettings& s) { s.width = width; s.scaleContent = true; });
            }
            for (int items : {1, 5, 9, 20, 100}) {
                add([=](TestSettings& s) { s.maxItems = items; });
                add([=](TestSettings& s) { s.maxItems = items; s.minItems = 7; s.scaleContent = true; });
            }
            for (auto [low, high] : {std::pair{1, 1}, {1, 3}, {2, 5}, {5, 2}, {3, 100}}) {
                add([=](TestSettings& s) { s.minLines = low; s.maxLines = high; });
            }
            for (int size : {50, 150, 200}) add([=](TestSettings& s) { s.itemScale = size; });
            for (int tab = 0; tab < 5; tab++) add([=](TestSettings& s) { s.hideOneTab = tab; });
            add([](TestSettings& s) { s.hideAllTabs = true; });
            add([](TestSettings& s) { s.position = L"center"; });
            add([](TestSettings& s) { s.pinnedButton = true; });
            add([](TestSettings& s) { s.hotkey = L"Ctrl+Shift+F9"; });
            add([](TestSettings& s) { s.clipboardSearch = true; });
            add([](TestSettings& s) { s.quickPaste = true; });
            add([](TestSettings& s) { s.privateBrowsers = true; });
            for (auto const& one : cases) {
                settings = one;
                themeSetting = L"";
                LoadSettings();
                std::wstring config = g_pageConfig;
                auto state = [] {
                    return std::tuple(g_panelWidthPercent.load(), g_centerPanel.load(),
                                      UINT(g_hotkeyModifiers), UINT(g_hotkeyVk),
                                      IsBrowserClipboardHistoryOverrideEnabled());
                };
                auto native = state();
                for (auto name : kThemes) {
                    std::wstring theme(name), added = L",theme:'" + theme + L"'";
                    themeSetting = theme.c_str();
                    LoadSettings();
                    std::wstring themed = g_pageConfig;
                    size_t at = themed.find(added);
                    Check(at != std::wstring::npos, "A theme did not reach the panel");
                    themed.erase(at, added.size());
                    Check(themed == config && state() == native, "A theme changed what another setting does");
                    checks++;
                }
            }
        }
        themeSetting = L"";
        settings = {};
        // A fitted height counts the title row, which keeps its place with a
        // theme: Windows sizes the WebView to the panel minus that row.
        {
            wf::Size& requested = g_recordedSize;
            ResetControlSize_Original = TestRecordResetControlSize;
            TrySetPositionAndSize_Original = TestTrySetPositionAndSize;
            g_panelWidthPercent = 100;
            g_fittedHeight = 300;
            ResizePanel(nullptr, {-1, -1});
            Check(requested.Height == 300, "Fitted height without a theme changed");
            g_hiddenTitle->push_back({});
            ResizePanel(nullptr, {-1, -1});
            Check(requested.Height == 300, "A hidden title row was taken out of the fitted height");
            g_hiddenTitle->clear();
            g_fittedHeight = 0;
            ResizePanel(nullptr, {-1, -1});
            Check(requested.Width < 0, "The default size was replaced without a fit");
            checks += 3;
        }
        // A WebView that went away leaves no title row state behind: releasing
        // it (unload) and attaching a new one clear entries whose elements are
        // gone, on the panel thread and on another one, with the theme color.
        for (bool panelThread : {true, false}) {
            wf::Size& requested = g_recordedSize;
            ResetControlSize_Original = TestRecordResetControlSize;
            TrySetPositionAndSize_Original = TestTrySetPositionAndSize;
            g_panelWidthPercent = 100;
            g_fittedHeight = 300;
            g_panelThreadId = panelThread ? GetCurrentThreadId() : 0;
            g_hiddenTitle->push_back({});
            g_titleColor = winrt::Windows::UI::Color{255, 21, 25, 38};
            std::wstring restoreScript;
            ReleaseWebViewOnPanelThread(&restoreScript);
            Check(!g_hiddenTitle && !g_titleFrame && !g_titleColor,
                  "Releasing a WebView that went away kept its title row state");
            ResizePanel(nullptr, {-1, -1});
            Check(requested.Height == 300, "A released WebView changed the fitted height");
            g_hiddenTitle.emplace();
            g_hiddenTitle->push_back({});
            g_titleColor = winrt::Windows::UI::Color{255, 21, 25, 38};
            ForgetPanelTitle();
            Check(g_hiddenTitle->empty() && !g_titleColor,
                  "A new WebView would inherit the previous title row state");
            g_fittedHeight = 0;
            g_panelThreadId = 0;
            checks += 2;
        }
        struct LimitCase { int input; int expected; };
        for (auto [input, expected] : {
                 LimitCase{-1, 100}, {0, 100}, {1, 50}, {49, 50}, {50, 50},
                 {75, 75}, {100, 100}, {200, 200}, {201, 200}, {300, 200},
                 {INT_MAX, 200}}) {
            settings.itemScale = input;
            LoadSettings();
            Check(GetClipboardItemScaleSetting() == expected, "Wrong item scale clamp/default");
            Check(g_pageConfig.find(L"itemScale:" + std::to_wstring(expected) + L",") !=
                      std::wstring::npos, "Wrong item scale in the generated script config");
            checks++;
        }
        settings = {};

        // Item and line limits: 0 items keeps the Windows height, and each
        // maximum is raised to its minimum.
        struct FitCase { int minItems, maxItems, minLines, maxLines;
                         PCWSTR expected; };
        for (auto c : {
                 FitCase{1, 0, 3, 3, L"minItems:1,maxItems:0,minLines:3,maxLines:3,"},
                 {0, -5, 0, 0, L"minItems:1,maxItems:0,minLines:0,maxLines:0,"},
                 {1, 5, 0, 2, L"minItems:1,maxItems:5,minLines:1,maxLines:2,"},
                 {1, 5, 0, 8, L"minItems:1,maxItems:5,minLines:1,maxLines:8,"},
                 {1, 5, 2, 0, L"minItems:1,maxItems:5,minLines:2,maxLines:3,"},
                 {1, 5, 6, -1, L"minItems:1,maxItems:5,minLines:6,maxLines:6,"},
                 {5, 2, 4, 2, L"minItems:5,maxItems:5,minLines:4,maxLines:4,"},
                 {3, 8, 2, 6, L"minItems:3,maxItems:8,minLines:2,maxLines:6,"},
                 {200, 300, 200, 300, L"minItems:100,maxItems:100,minLines:100,maxLines:100,"}}) {
            settings = {};
            settings.minItems = c.minItems;
            settings.maxItems = c.maxItems;
            settings.minLines = c.minLines;
            settings.maxLines = c.maxLines;
            LoadSettings();
            Check(g_pageConfig.find(c.expected) != std::wstring::npos,
                  "Wrong item or line limits in the generated script config");
            checks++;
        }
        settings = {};

        // What an update finds: Windhawk keeps the settings of an older version
        // and stores defaults like any other value. Each step is a new load with
        // the values the mod stored before.
        struct LinesStep { int minLines, maxLines, oldMinLines, oldMaxLines; PCWSTR expected; };
        PCWSTR automatic = L",minLines:0,maxLines:0,";
        std::vector<std::vector<LinesStep>> histories = {
            // A new installation, then numbers, then automatic again.
            {{0, 0, 0, 0, automatic}, {3, 3, 0, 0, L",minLines:3,maxLines:3,"}, {0, 0, 0, 0, automatic}},
            // The old defaults were stored, whether the user chose them or not.
            {{0, 0, 3, 3, automatic}, {3, 3, 3, 3, L",minLines:3,maxLines:3,"}, {0, 0, 3, 3, automatic}},
            // An old choice holds until a number is entered, and never comes back.
            {{0, 0, 1, 5, L",minLines:1,maxLines:5,"}, {0, 0, 1, 5, L",minLines:1,maxLines:5,"},
             {2, 4, 1, 5, L",minLines:2,maxLines:4,"}, {0, 0, 1, 5, automatic}},
            {{0, 0, 5, 2, L",minLines:5,maxLines:5,"}, {0, 6, 5, 2, L",minLines:1,maxLines:6,"}, {0, 0, 5, 2, automatic}},
            {{0, 0, 3, 5, L",minLines:3,maxLines:5,"}, {0, 0, 200, 300, L",minLines:100,maxLines:100,"}},
            // Settings saved as YAML drop the names the mod no longer has.
            {{0, 0, 2, 4, L",minLines:2,maxLines:4,"}, {0, 0, 0, 0, automatic}},
            // Half a pair, or a value nobody could have entered.
            {{0, 0, 2, 0, automatic}, {0, 0, 0, 4, automatic}, {0, 0, -7, 4, automatic}, {-1, -9, 0, 0, automatic}}};
        for (bool fails : {false, true}) {
            for (auto const& steps : histories) {
                for (PCWSTR theme : {L"", L"command", L"neo"}) {
                    storedValues.clear();
                    storageFails = fails;
                    themeSetting = theme;
                    for (auto const& step : steps) {
                        settings = {};
                        settings.minLines = step.minLines;
                        settings.maxLines = step.maxLines;
                        settings.oldMinLines = step.oldMinLines;
                        settings.oldMaxLines = step.oldMaxLines;
                        LoadSettings();
                        // Without storage the mod can only forget that a number was entered.
                        Check(fails || g_pageConfig.find(step.expected) != std::wstring::npos,
                              "Wrong text lines after an update");
                        checks++;
                    }
                }
            }
        }
        storageFails = false;
        storedValues.clear();
        themeSetting = L"";
        settings = {};

        // Panel position: only "center" turns the panel's default caret
        // placement into the centered one, and only from ResetControlSize.
        // CenterScreen is sent only when Windows offers a size for it.
        struct PositionCase { PCWSTR setting; int type; bool inReset; bool offered; int expected; };
        for (auto c : {
                 PositionCase{L"default", kFollowingCaretPositionType, true, true, kFollowingCaretPositionType},
                 {L"", kFollowingCaretPositionType, true, true, kFollowingCaretPositionType},
                 {L"Center", kFollowingCaretPositionType, true, true, kFollowingCaretPositionType},
                 {L"center", kFollowingCaretPositionType, true, true, kCenterScreenPositionType},
                 {L"center", kFollowingCaretPositionType, true, false, kFollowingCaretPositionType},
                 {L"center", kFollowingCaretPositionType, false, true, kFollowingCaretPositionType},
                 {L"center", 0, true, true, 0},
                 {L"center", 29, true, true, 29}}) {
            settings = {};
            settings.position = c.setting;
            LoadSettings();
            Check(SendPositionType(c.type, c.inReset, c.offered) == c.expected,
                  "Wrong panel position type sent to Windows");
            checks++;
        }
        settings = {};

        // The panel always opens at a size inside the work area. It is centered
        // with Windows' CenterScreen size, or with the FollowingCaret size when
        // Windows offers none, and keeps the caret placement when the
        // CenterScreen size is unusable. A wider panel keeps its width whether the shell
        // places it at once or when it is next shown, and the limit of other
        // position types stays as Windows set it.
        auto withCenterSizes = [](SizePair center) {
            AvailableSizes sizes = kFallbackSizes;
            sizes[kCenterScreenPositionType] = center;
            return sizes;
        };
        AvailableSizes const withCenter = withCenterSizes(Both(kWindowsLimit));
        AvailableSizes const zeroCenter = withCenterSizes(Both(0));
        wf::Size workArea = GetWorkAreaSize();
        float workWidth = workArea.Width;
        float wider = std::min(kDefaultPanelWidth * 2, workWidth);
        Check(wider > kWindowsLimit, "The work area is too small for the limit test");
        for (auto const* offered : {&kFallbackSizes, &withCenter, &zeroCenter}) {
            for (bool center : {false, true}) {
                for (int width : {100, 200}) {
                    for (bool placeNow : {true, false}) {
                        AvailableSizes sizes = *offered;
                        settings = {};
                        settings.width = width;
                        if (center) settings.position = L"center";
                        LoadSettings();
                        g_placeNow = placeNow;
                        OpenPanel(sizes);
                        bool centered = center && offered != &zeroCenter;
                        Check(g_placement.shown, "The shell dropped the panel's placement");
                        Check(IsShownInWorkArea(workArea),
                              "The panel was placed outside the work area");
                        Check(g_placement.type == (centered ? kCenterScreenPositionType
                                                            : kFollowingCaretPositionType),
                              "Wrong position type placed");
                        Check(g_placement.width == (width == 100 ? kWindowsLimit : wider),
                              "The shell capped the panel");
                        Check(LookUpWidth(sizes, 13) == kWindowsLimit,
                              "The limit of another position type was raised");
                        checks++;
                    }
                }
            }
        }

        // A theme with a wider, centered panel and fitted items: the width and
        // position stay as set and the fitted height keeps the title row,
        // whether the shell places the panel at once or later.
        for (auto [theme, placeNow] : {std::pair{L"command", true}, {L"command", false},
                                       {L"compact", true}, {L"compact", false},
                                       {L"terminal", true}, {L"terminal", false}}) {
            AvailableSizes sizes = withCenter;
            settings = {};
            settings.width = 200;
            settings.maxItems = 4;
            settings.hideAllTabs = true;
            settings.position = L"center";
            themeSetting = theme;
            LoadSettings();
            Check(g_theme == theme && g_centerPanel && g_panelWidthPercent == 200,
                  "A theme changed the width or position settings");
            g_placeNow = placeNow;
            g_fittedHeight = 300;
            g_hiddenTitle->push_back({});
            OpenPanel(sizes);
            float fitted = std::min(300.0f, workArea.Height);
            Check(g_placement.shown && IsShownInWorkArea(workArea), "A theme's panel was not placed");
            Check(g_placement.type == kCenterScreenPositionType, "A theme's panel was not centered");
            Check(g_placement.width == wider, "A theme's panel lost its width");
            Check(g_requestedHeight == fitted && g_placement.height == fitted,
                  "A theme's fitted height lost the title row");
            g_hiddenTitle->clear();
            g_fittedHeight = 0;
            themeSetting = L"";
            settings = {};
            checks++;
        }

        // CenterScreen is requested only when both of its sizes are finite and
        // positive. Otherwise the panel keeps the caret placement and still
        // opens inside the work area, at once or when next shown.
        float const nan = std::nanf("");
        float const inf = INFINITY;
        wf::Size const usable{kWindowsLimit, kWindowsLimit};
        for (SizePair center : {SizePair{usable, wf::Size{0, 0}},
                                SizePair{wf::Size{0, 0}, usable},
                                SizePair{usable, wf::Size{kWindowsLimit, 0}},
                                SizePair{usable, wf::Size{0, kWindowsLimit}},
                                SizePair{usable, wf::Size{-1, kWindowsLimit}},
                                Both(0),
                                SizePair{usable, wf::Size{nan, kWindowsLimit}},
                                SizePair{wf::Size{kWindowsLimit, nan}, usable},
                                SizePair{usable, wf::Size{inf, kWindowsLimit}},
                                SizePair{wf::Size{inf, inf}, usable},
                                Both(nan),
                                Both(inf)}) {
            for (bool placeNow : {true, false}) {
                AvailableSizes sizes = withCenterSizes(center);
                settings = {};
                settings.position = L"center";
                LoadSettings();
                g_placeNow = placeNow;
                OpenPanel(sizes);
                Check(g_placement.type == kFollowingCaretPositionType,
                      "CenterScreen was requested with an unusable size");
                Check(IsShownInWorkArea(workArea),
                      "The panel was placed outside the work area");
                Check(t_centerScreen.check == CenterScreenCheck::InvalidSize &&
                          CenterNotRequestedReason(t_centerScreen).find(L"are not usable") !=
                              std::wstring::npos,
                      "Wrong reason for an unusable CenterScreen size");
                checks++;
            }
        }

        // Each reason CenterScreen isn't requested gets its own log text, and
        // a requested center says it was requested, not that it is centered.
        {
            AvailableSizes sizes = withCenter;
            settings = {};
            settings.position = L"center";
            LoadSettings();
            g_placeNow = true;
            struct ReasonCase {
                HRESULT hasKey;
                HRESULT lookup;
                CenterScreenCheck check;
                wchar_t const* text;
            };
            for (auto c : {ReasonCase{E_FAIL, S_OK, CenterScreenCheck::HasKeyFailed,
                                      L"HasKey(CenterScreen) failed with 80004005"},
                           {S_OK, E_ACCESSDENIED, CenterScreenCheck::LookupFailed,
                            L"Lookup(CenterScreen) failed with 80070005"}}) {
                g_centerHasKeyResult = c.hasKey;
                g_centerLookupResult = c.lookup;
                OpenPanel(sizes);
                Check(g_placement.type == kFollowingCaretPositionType && IsShownInWorkArea(workArea),
                      "A failed CenterScreen check changed the placement");
                Check(t_centerScreen.check == c.check &&
                          CenterNotRequestedReason(t_centerScreen).find(c.text) != std::wstring::npos,
                      "Wrong reason for a failed CenterScreen check");
                checks++;
            }
            g_centerHasKeyResult = S_OK;
            g_centerLookupResult = S_OK;

            AvailableSizes fallback = kFallbackSizes;
            OpenPanel(fallback);
            Check(g_placement.shown && g_placement.type == kCenterScreenPositionType &&
                      t_centerScreen.check == CenterScreenCheck::Borrowed &&
                      g_placement.width == kWindowsLimit,
                  "Center was not requested with the FollowingCaret size");
            checks++;

            // Without CenterScreen and FollowingCaret sizes, the caret
            // placement is kept and the log says why.
            AvailableSizes noCaret = kFallbackSizes;
            noCaret.erase(kFollowingCaretPositionType);
            g_placeNow = false;
            OpenPanel(noCaret);
            g_placeNow = true;
            Check(g_sentInfo[0] == kFollowingCaretPositionType &&
                      t_centerScreen.check == CenterScreenCheck::NoKey &&
                      CenterNotRequestedReason(t_centerScreen)
                              .find(L"neither a CenterScreen nor a FollowingCaret size") !=
                          std::wstring::npos,
                  "Wrong reason for missing CenterScreen and FollowingCaret sizes");
            checks++;

            // The borrowed entry answers only for the panel while it is sent
            // CenterScreen: after the default placement, CenterScreen is
            // missing again.
            settings = {};
            LoadSettings();
            OpenPanel(fallback);
            bool found = true;
            AvailableSizeHasKey_Hook(&fallback, kCenterScreenPositionType, &found);
            Check(!found && g_placement.type == kFollowingCaretPositionType,
                  "CenterScreen stayed borrowed after centering was turned off");
            checks++;
            settings.position = L"center";
            LoadSettings();

            AvailableSizeHasKey_t hasKey = nullptr;
            AvailableSizeLookup_Original = TestLookup;
            AvailableSizeHasKey_Original = hasKey;
            TrySetPositionAndSize_Original = TestPlaceAtOnceOrLater;
            ResetControlSize_Original = TestResetControlSize;
            ResizePanel(&sizes, {-1, -1});
            Check(g_sentInfo[0] == kFollowingCaretPositionType &&
                      t_centerScreen.check == CenterScreenCheck::NoHasKeySymbol &&
                      CenterNotRequestedReason(t_centerScreen).find(L"HasKey symbol is missing") !=
                          std::wstring::npos,
                  "Wrong reason without the HasKey symbol");
            checks++;

            CenterScreenSize notRun;
            Check(CenterNotRequestedReason(notRun).find(L"no size lookup ran in ResetControlSize") !=
                      std::wstring::npos,
                  "Wrong reason when no size lookup ran");
            checks++;

            OpenPanel(sizes);
            Check(g_placement.type == kCenterScreenPositionType &&
                      t_centerScreen.check == CenterScreenCheck::Usable,
                  "A usable CenterScreen size was not requested");
            checks++;
        }

        // Turning centering on while TextInputHost runs applies at the next
        // open, at the Windows size.
        for (auto const* offered : {&kFallbackSizes, &withCenter}) {
            AvailableSizes sizes = *offered;
            settings = {};
            LoadSettings();
            g_placeNow = true;
            OpenPanel(sizes);
            Check(g_placement.shown && g_placement.type == kFollowingCaretPositionType,
                  "The default placement changed");
            settings.position = L"center";
            LoadSettings();
            OpenPanel(sizes);
            Check(g_placement.shown, "The shell dropped the panel's placement after centering");
            Check(g_placement.type == kCenterScreenPositionType,
                  "Centering turned on while running was not applied");
            Check(g_placement.width == kWindowsLimit, "The Windows size changed");
            checks++;
        }
        g_placeNow = true;
        g_requestedWidth = 0;
        g_requestedHeight = 0;
        settings = {};

        // The tab row is hidden only when every tab but Clipboard is hidden.
        for (bool all : {false, true}) {
            settings = {};
            settings.hideAllTabs = all;
            LoadSettings();
            Check(g_pageConfig.find(all ? L"hideTabRow:true," : L"hideTabRow:false,") !=
                      std::wstring::npos, "Wrong tab row setting");
            checks++;
        }
        settings = {};

        std::ofstream output(argv[1], std::ios::binary);
        if (!output) throw std::runtime_error("Cannot write native settings results");
        output << "{\"configs\":[";
        bool first = true;
        // Each panel is {width %, maximum visible items, rendered height %}.
        // The rendered height stands for the Windows or fitted height that
        // the browser tests report to the page.
        struct Panel { int width, maxItems, height; };
        for (auto [width, maxItems, height] : {Panel{100, 0, 100}, {100, 8, 150},
                 {150, 0, 100}, {150, 8, 150}, {150, 12, 200}, {50, 0, 75}}) {
            for (bool scaleContent : {false, true}) {
                for (int itemScale : {50, 75, 100, 150, 200}) {
                    settings = {};
                    settings.width = width;
                    settings.maxItems = maxItems;
                    settings.itemScale = itemScale;
                    settings.scaleContent = scaleContent;
                    LoadSettings();
                    const bool keepScale = (width != 100 || maxItems > 0) && !scaleContent;
                    Check(g_panelWidthPercent == width,
                          "Item scaling changed the native panel width");
                    Check(g_pageConfig.find(L"maxItems:" + std::to_wstring(maxItems) + L",") !=
                              std::wstring::npos, "Wrong maximum visible items");
                    Check(g_pageConfig.find(keepScale ? L"keepScale:true," : L"keepScale:false,") !=
                              std::wstring::npos, "Wrong scaleContent/keepScale mapping");
                    Check(g_pageConfig.find(L"itemScale:" + std::to_wstring(itemScale) + L",") !=
                              std::wstring::npos, "Panel scaling changed the item scale setting");
                    Check(g_pageConfig.find(L"contentWidth:360,contentHeight:368,") !=
                              std::wstring::npos, "Wrong unscaled content dimensions");
                    checks++;
                    if (!first) output << ',';
                    first = false;
                    // Emit the literal as a string; the PS runner parses its JS keys.
                    output << "{\"width\":" << width << ",\"maxItems\":" << maxItems
                           << ",\"height\":" << height
                           << ",\"scaleContent\":" << (scaleContent ? "true" : "false")
                           << ",\"itemScale\":" << itemScale << ",\"config\":\""
                           << winrt::to_string(g_pageConfig) << "\"}";
                }
            }
        }
        output << "],\"passed\":" << checks << '}';
        if (!output) throw std::runtime_error("Cannot finish native settings results");
        return 0;
    } catch (std::exception const& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
