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
    int height = 100;
    int itemScale = 100;
    bool scaleContent = false;
} settings;

int TestGetIntSetting(PCWSTR name, ...) {
    if (wcscmp(name, L"panelWidth") == 0) return settings.width;
    if (wcscmp(name, L"panelHeight") == 0) return settings.height;
    if (wcscmp(name, L"clipboardItemScale") == 0) return settings.itemScale;
    if (wcscmp(name, L"scaleContent") == 0) return settings.scaleContent;
    return 0;
}
PCWSTR themeSetting = L"";
PCWSTR TestGetStringSetting(PCWSTR key, ...) {
    return wcscmp(key, L"clipboardTheme") == 0 ? themeSetting : L"";
}
void TestFreeStringSetting(PCWSTR) {}

#define Wh_GetIntSetting TestGetIntSetting
#define Wh_GetStringSetting TestGetStringSetting
#define Wh_FreeStringSetting TestFreeStringSetting
#include "mod-under-test.h"

void Check(bool condition, char const* message) {
    if (!condition) throw std::runtime_error(message);
}

int main(int argc, char** argv) {
    if (argc != 2) return 2;
    try {
        int checks = 0;
        for (auto theme : kThemes) {
            themeSetting = theme.data();
            LoadSettings();
            Check(g_pageConfig.find(L"theme:'" + std::wstring(theme) + L"'") != std::wstring::npos,
                  "Theme setting missing from script");
            checks++;
        }
        // Studio and Shelf take their concept's shape unless the size was set.
        struct ShapeCase { PCWSTR theme; int width, height, expectedWidth, expectedHeight; };
        for (auto c : {ShapeCase{L"studio", 100, 100, 180, 100}, {L"shelf", 100, 100, 200, 70},
                       {L"studio", 120, 100, 120, 100}, {L"shelf", 100, 90, 100, 90},
                       {L"command", 100, 100, 100, 100}}) {
            themeSetting = c.theme;
            settings = {c.width, c.height};
            LoadSettings();
            Check(g_panelWidthPercent == c.expectedWidth && g_panelHeightPercent == c.expectedHeight,
                  "Wrong theme panel shape");
            checks++;
        }
        settings = {};
        for (auto value : {L"native", L"oops'bad", L""}) {
            themeSetting = value;
            LoadSettings();
            Check(g_pageConfig.find(L"theme:") == std::wstring::npos, "Unexpected theme");
            checks++;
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

        std::ofstream output(argv[1], std::ios::binary);
        if (!output) throw std::runtime_error("Cannot write native settings results");
        output << "{\"configs\":[";
        bool first = true;
        for (auto [width, height] : {std::pair{100, 100}, {100, 150}, {150, 100},
                                    {150, 150}, {150, 200}, {50, 75}}) {
            for (bool scaleContent : {false, true}) {
                for (int itemScale : {50, 75, 100, 150, 200}) {
                    settings = {width, height, itemScale, scaleContent};
                    LoadSettings();
                    const bool keepScale = (width != 100 || height != 100) && !scaleContent;
                    Check(g_panelWidthPercent == width && g_panelHeightPercent == height,
                          "Item scaling changed native panel dimensions");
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
                    output << "{\"width\":" << width << ",\"height\":" << height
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
