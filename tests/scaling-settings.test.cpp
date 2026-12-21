// Include the actual mod with Windhawk's editing stubs and in-memory settings.
// No hooks are installed and no live Windhawk settings are accessed.
#define WH_MOD
#define WH_EDITING
#include <windhawk_api.h>

#include <climits>
#include <fstream>
#include <iostream>
#include <stdexcept>

struct TestSettings {
    int width = 100;
    int maxItems = 0;
    int itemScale = 100;
    bool scaleContent = false;
    int minItems = 1;
    int minLines = 3;
    int maxLines = 3;
    bool hideAllTabs = false;
    PCWSTR position = L"default";
} settings;

int TestGetIntSetting(PCWSTR name, ...) {
    if (wcscmp(name, L"panelWidth") == 0) return settings.width;
    if (wcscmp(name, L"minimumVisibleItems") == 0) return settings.minItems;
    if (wcscmp(name, L"maximumVisibleItems") == 0) return settings.maxItems;
    if (wcscmp(name, L"minimumTextLines") == 0) return settings.minLines;
    if (wcscmp(name, L"maximumTextLines") == 0) return settings.maxLines;
    if (wcscmp(name, L"clipboardItemScale") == 0) return settings.itemScale;
    if (wcscmp(name, L"scaleContent") == 0) return settings.scaleContent;
    if (wcsncmp(name, L"hide", 4) == 0) return settings.hideAllTabs;
    return 0;
}
PCWSTR TestGetStringSetting(PCWSTR name, ...) {
    return wcscmp(name, L"panelPosition") == 0 ? settings.position : L"";
}
void TestFreeStringSetting(PCWSTR) {}

#define Wh_GetIntSetting TestGetIntSetting
#define Wh_GetStringSetting TestGetStringSetting
#define Wh_FreeStringSetting TestFreeStringSetting
#include "mod-under-test.h"

void Check(bool condition, char const* message) {
    if (!condition) throw std::runtime_error(message);
}

int g_sentPositionType = -1;
void WINAPI TestTrySetPositionAndSize(void*, int* info) { g_sentPositionType = *info; }

int SendPositionType(int type, bool inResetControlSize) {
    TrySetPositionAndSize_Original = TestTrySetPositionAndSize;
    int info[0xAC / sizeof(int)] = {type};
    t_inResetControlSize = inResetControlSize;
    TrySetPositionAndSize_Hook(nullptr, info);
    t_inResetControlSize = false;
    return g_sentPositionType;
}

// Windows' own limit for every position type.
constexpr float kWindowsLimit = 100;
HRESULT WINAPI TestAvailableSizeLookup(void*, int, AvailableSize* result) {
    for (auto& size : result->size) size = {kWindowsLimit, kWindowsLimit};
    return S_OK;
}

float LookUpWidth(int key) {
    AvailableSize result{};
    AvailableSizeLookup_Hook(nullptr, key, &result);
    return result.size[0].Width;
}

// The shell caps the size it was sent by the limit for the sent position
// type. It does so in TrySetPositionAndSize when the panel is shown, or later
// in TryShow when it is not.
bool g_placeNow = true;
float g_placedWidth = 0;
void WINAPI TestPlace(void*, int* info) {
    if (g_placeNow) g_placedWidth = LookUpWidth(*info);
}

// ResetControlSize looks up the limit for its own position type, then sends
// the size and position to the shell.
void ResetSizeAndPosition(float requestedWidth) {
    AvailableSizeLookup_Original = TestAvailableSizeLookup;
    TrySetPositionAndSize_Original = TestPlace;
    g_requestedWidth = requestedWidth;
    g_requestedHeight = requestedWidth;
    t_inResetControlSize = true;
    LookUpWidth(kFollowingCaretPositionType);
    int info[0xAC / sizeof(int)] = {kFollowingCaretPositionType};
    TrySetPositionAndSize_Hook(nullptr, info);
    if (!g_placeNow) {
        t_inResetControlSize = false;
        g_placedWidth = LookUpWidth(info[0]);
    }
    t_inResetControlSize = false;
}

int main(int argc, char** argv) {
    if (argc != 2) return 2;
    try {
        int checks = 0;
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
                 {0, -5, 0, 0, L"minItems:1,maxItems:0,minLines:1,maxLines:1,"},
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

        // Panel position: only "center" turns the panel's default caret
        // placement into the centered one, and only from ResetControlSize.
        struct PositionCase { PCWSTR setting; int type; bool inReset; int expected; };
        for (auto c : {
                 PositionCase{L"default", kFollowingCaretPositionType, true, kFollowingCaretPositionType},
                 {L"", kFollowingCaretPositionType, true, kFollowingCaretPositionType},
                 {L"Center", kFollowingCaretPositionType, true, kFollowingCaretPositionType},
                 {L"center", kFollowingCaretPositionType, true, kCenterScreenPositionType},
                 {L"center", kFollowingCaretPositionType, false, kFollowingCaretPositionType},
                 {L"center", 0, true, 0},
                 {L"center", 29, true, 29}}) {
            settings = {};
            settings.position = c.setting;
            LoadSettings();
            Check(SendPositionType(c.type, c.inReset) == c.expected,
                  "Wrong panel position type sent to Windows");
            checks++;
        }
        settings = {};

        // A wider panel keeps its width when it is centered, whether the shell
        // places it at once or when it is next shown. Other position types
        // keep Windows' limit.
        float wider = std::min(kWindowsLimit * 2, GetWorkAreaSize().Width);
        Check(wider > kWindowsLimit, "The work area is too small for the limit test");
        for (bool center : {false, true}) {
            for (bool placeNow : {true, false}) {
                settings = {};
                if (center) settings.position = L"center";
                LoadSettings();
                g_placeNow = placeNow;
                ResetSizeAndPosition(kWindowsLimit * 2);
                Check(g_placedWidth == wider, "The shell capped the wider panel");
                Check(LookUpWidth(kFollowingCaretPositionType) == wider,
                      "The panel's own limit was not raised");
                Check(LookUpWidth(center ? 0 : kCenterScreenPositionType) == kWindowsLimit,
                      "The limit of another position type was raised");
                checks++;
            }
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
