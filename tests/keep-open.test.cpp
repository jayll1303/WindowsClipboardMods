// Keeping the panel open after a paste: which collapse requests are ignored,
// which clicks count as outside, and what the page is told and may report.
// No hooks are installed, no input is sent and no live settings are read.
#define WH_MOD
#define WH_EDITING
#include <windhawk_api.h>

#include <cstdio>
#include <stdexcept>
#include <string>

bool keepOpenOutside = true;

int TestGetIntSetting(PCWSTR name, ...) {
    return wcscmp(name, L"keepOpen.closeOnOutsideClick") == 0 && keepOpenOutside;
}
PCWSTR TestGetStringSetting(PCWSTR, ...) { return L""; }
void TestFreeStringSetting(PCWSTR) {}
int TestGetIntValue(PCWSTR, int defaultValue) { return defaultValue; }
BOOL TestSetIntValue(PCWSTR, int) { return TRUE; }

#define Wh_GetIntValue TestGetIntValue
#define Wh_SetIntValue TestSetIntValue
#define Wh_GetIntSetting TestGetIntSetting
#define Wh_GetStringSetting TestGetStringSetting
#define Wh_FreeStringSetting TestFreeStringSetting
#include "mod-under-test.h"

int passed;
void Check(bool condition, char const* message) {
    if (!condition) throw std::runtime_error(message);
    ++passed;
}

void Selections() {
    int bridge, other;
    HWND app = reinterpret_cast<HWND>(1), elsewhere = reinterpret_cast<HWND>(2);
    HeldSelections held;
    Check(!held.Collapse(&bridge, app, 1000, false), "a collapse with no selection goes through");

    held.Selected(&bridge, app, 1000);
    Check(held.Collapse(&bridge, app, 1100, false), "a selection's collapse is ignored");
    Check(!held.Collapse(&bridge, app, 1101, false), "each selection ignores one collapse");

    held.Selected(&bridge, app, 2000);
    held.Selected(&bridge, app, 2050);
    Check(held.Collapse(&bridge, app, 2100, false) && held.Collapse(&bridge, app, 2150, false),
          "a quick run ignores one collapse for each selection");
    Check(!held.Collapse(&bridge, app, 2160, false), "and no more");

    held.Selected(&bridge, app, 3000);
    Check(!held.Collapse(&bridge, app, 3000 + HeldSelections::kMaxDelayMs + 1, false),
          "a late collapse goes through");
    held.Selected(&bridge, app, 5000);
    Check(!held.Collapse(&bridge, app, 5010, true), "dismissing goes through");
    Check(!held.Collapse(&bridge, app, 5020, false), "and forgets the selections");
    held.Selected(&bridge, app, 6000);
    Check(!held.Collapse(&bridge, elsewhere, 6010, false), "another app in front goes through");
    held.Selected(&bridge, app, 7000);
    Check(!held.Collapse(&other, app, 7010, false), "another bridge goes through");
    held.Selected(&bridge, nullptr, 8000);
    Check(!held.Collapse(&bridge, nullptr, 8010, false), "no app in front goes through");
}

// Feeds a click from `from` to `to`, then reports whether it ever counts as
// outside, with the panel's report of a press at `report` (0: none).
bool ClickedOutside(ULONGLONG from, ULONGLONG to, ULONGLONG report) {
    OutsideClick click;
    bool outside = false;
    for (ULONGLONG now = from; now <= to + 500; now += 25) {
        outside |= click.Update(now < to, now, report);
    }
    return outside;
}

void Clicks() {
    Check(ClickedOutside(10000, 10100, 0), "an unreported click is outside");
    Check(ClickedOutside(10000, 10100, 5000), "an old report doesn't cover a new click");
    Check(!ClickedOutside(10000, 10100, 10010), "a reported click is not");
    Check(!ClickedOutside(10000, 10100, 9980), "a report may arrive before the timer sees the button");
    Check(!ClickedOutside(10000, 12000, 10010), "a long press on the panel is not");

    OutsideClick click;
    Check(!click.Update(true, 100, 0) && !click.Update(true, 900, 0),
          "nothing counts while the button is down");
    Check(!click.Update(false, 925, 0), "nor right after it is released");
    Check(click.Update(false, 925 + OutsideClick::kSettleMs, 0), "then it counts");
    Check(!click.Update(false, 2000, 0), "once");

    OutsideClick started;
    started.down = true;  // The button that chose the clip.
    Check(!started.Update(false, 100, 0) && !started.Update(false, 500, 0),
          "the click the watch started during is ignored");
}

void Messages() {
    g_previewToken = L"secret";
    auto send = [](wchar_t const* op, wchar_t const* token, PanelReport& report) {
        return HandlePreviewStoreMessage(
            std::wstring(kPreviewNotifyPrefix) + L"{\"request\":1,\"session\":\"s\",\"token\":\"" +
                token + L"\",\"op\":\"" + op + L"\"}",
            &report);
    };
    PanelReport pressed, ready, forged;
    Check(send(L"press", L"secret", pressed).empty() && pressed.pressed && !pressed.reportsPresses,
          "a press is reported without a reply");
    Check(send(L"presses", L"secret", ready).empty() && ready.reportsPresses && !ready.pressed,
          "the page says it reports presses");
    send(L"press", L"wrong", forged);
    Check(!forged.pressed, "a press needs the token");
}

void Config() {
    auto has = [](wchar_t const* text) { return g_pageConfig.find(text) != std::wstring::npos; };
    // Every list feature is off here. The page script installs its list code,
    // and with it the press reports, only because the mod always asks for the
    // pinned view.
    g_keepOpen = false;
    LoadSettings();
    Check(!has(L"keepOpen") && !has(L"reportPresses"), "off by default, the page is told nothing");
    g_keepOpen = true;
    LoadSettings();
    Check(has(L",keepOpen:true,reportPresses:true}"), "on, the page releases search and reports");
    Check(has(L",pinnedView:true,") && has(L"pinnedButton:false,clipboardSearch:false,quickPaste:false"),
          "reports don't depend on a list feature being on");
    keepOpenOutside = false;
    LoadSettings();
    Check(has(L",keepOpen:true}") && !has(L"reportPresses"), "no reports without the outside close");
}

int main() {
    try {
        Selections();
        Clicks();
        Messages();
        Config();
    } catch (std::exception const& e) {
        std::printf("Keep open: failed: %s\n", e.what());
        return 1;
    }
    std::printf("Keep open: %d passed\n", passed);
    return 0;
}
