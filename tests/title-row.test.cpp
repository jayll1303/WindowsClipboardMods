// Runs the mod's title row code on real XAML elements in a hidden window, in a
// copy of the grid InputApp declares for the panel: the title row, and the
// page's container below it. The window is never shown, activated or focused.
//
// Without arguments it checks that the row is themed and given back exactly.
// With <file> <width> <color> <title> it writes the row as the page's message
// asks for it: width and height as int32, then BGRA pixels.
#define WH_MOD
#define WH_EDITING
#include <windhawk_api.h>

#include <cstdint>
#include <cstdio>
#include <fstream>
#include <stdexcept>
#include <thread>

#include "mod-under-test.h"

#include <windows.ui.xaml.hosting.desktopwindowxamlsource.h>
#include <winrt/Windows.Storage.Streams.h>
#include <winrt/Windows.UI.Xaml.Hosting.h>
#include <winrt/Windows.UI.Xaml.Media.Imaging.h>
#include <winrt/Windows.UI.Xaml.Shapes.h>

void Pump(DWORD ms) {
    MSG msg;
    ULONGLONG end = GetTickCount64() + ms;
    do {
        while (PeekMessageW(&msg, nullptr, 0, 0, PM_REMOVE)) {
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
        MsgWaitForMultipleObjects(0, nullptr, FALSE, 10, QS_ALLINPUT);
    } while (GetTickCount64() < end);
}

template <typename T>
void Finish(T const& operation) {
    ULONGLONG end = GetTickCount64() + 10000;
    while (operation.Status() == wf::AsyncStatus::Started && GetTickCount64() < end) Pump(20);
}

// Every element with the properties the mod touches.
std::wstring Describe(wux::DependencyObject const& node) {
    std::wstring out(winrt::get_class_name(node));
    if (auto element = node.try_as<wux::FrameworkElement>()) {
        wchar_t text[256];
        swprintf_s(text, L" %s h=%g visibility=%d actual=%.2fx%.2f background=%p", element.Name().c_str(),
                   element.Height(), static_cast<int>(element.Visibility()), element.ActualWidth(),
                   element.ActualHeight(), winrt::get_abi(PartBackground(element)));
        out += text;
    }
    out += L"(";
    int count = wuxm::VisualTreeHelper::GetChildrenCount(node);
    for (int i = 0; i < count; i++) out += Describe(wuxm::VisualTreeHelper::GetChild(node, i));
    return out + L")";
}

int g_passed = 0;
void Check(bool condition, char const* message) {
    if (!condition) throw std::runtime_error(message);
    g_passed++;
}

// Only the panel is held, as by Windows: XAML may recreate the objects of the
// elements in it that the mod keeps no reference to.
struct Panel {
    wuxc::Grid grid;
    wuxc::Grid Title() const { return grid.Children().GetAt(0).as<wuxc::Grid>(); }
    wuxc::WebView View() const { return grid.Children().GetAt(1).as<wuxc::Grid>().Children().GetAt(0).as<wuxc::WebView>(); }
};

Panel MakePanel(double width) {
    Panel p;
    wuxc::Grid title, container;
    p.grid.Width(width);
    p.grid.Height(100);
    wuxc::RowDefinition first, second;
    first.Height({32, wux::GridUnitType::Pixel});
    p.grid.RowDefinitions().Append(first);
    p.grid.RowDefinitions().Append(second);
    wux::Shapes::Rectangle grabber;
    grabber.Name(L"Grabber");
    title.Children().Append(grabber);
    wuxc::TextBlock text;
    text.Name(L"SuggestionUIContainerTitleTextBlock");
    text.Text(L"Emoji and more");
    wuxc::StackPanel textPanel;
    textPanel.Name(L"SuggestionUIContainerTitleTextPanel");
    textPanel.Children().Append(text);
    wuxc::Button close;
    close.Name(L"SuggestionUIContainerCloseButton");
    wuxc::StackPanel buttons;
    buttons.Name(L"SuggestionUICloseButtonContainer");
    buttons.Children().Append(textPanel);
    buttons.Children().Append(close);
    title.Children().Append(buttons);
    container.Name(L"SuggestionUIContainerGrid");
    wuxc::Grid::SetRow(container, 1);
    container.Children().Append(wuxc::WebView());
    p.grid.Children().Append(title);
    p.grid.Children().Append(container);
    return p;
}

void Render(Panel const& p, wchar_t const* path) {
    wuxm::Imaging::RenderTargetBitmap bitmap;
    auto render = bitmap.RenderAsync(p.Title());
    Finish(render);
    render.GetResults();
    auto read = bitmap.GetPixelsAsync();
    Finish(read);
    auto pixels = read.GetResults();
    int32_t size[] = {bitmap.PixelWidth(), bitmap.PixelHeight()};
    FILE* file = _wfopen(path, L"wb");
    if (!file) throw std::runtime_error("cannot write the picture");
    fwrite(size, 1, sizeof(size), file);
    fwrite(pixels.data(), 1, pixels.Length(), file);
    fclose(file);
}

void Theme(wchar_t const* name, wchar_t const* color, std::wstring const& title) {
    g_theme = name;
    g_titleColor = ParseThemeColor(color);
    auto look = ParseTitleLook(title);
    if (!g_titleColor || !look) throw std::runtime_error("the page's title message is not valid");
    g_titleLook = *look;
}

void RunChecks(Panel const& p) {
    std::wstring const kTitle = L"frame|#58f985|#58f985|22|C:\\> clipboard\x2588|Win+V";
    for (auto bad : {L"", L"frame", L"frame|#58f985|#58f985|22|a", L"box|#58f985|#58f985|22|a|b", L"caps|58f985|#58f985|22|a|b",
                     L"caps|#58f985|#58f98|22|a|b", L"caps|#58f985|#58f985||a|b", L"caps|#58f985|#58f985|-1|a|b",
                     L"caps|#58f985|#58f985|1000|a|b", L"caps|#58f985|#58f985|22|a|b|c", L"plain|#58f985|#58f985|22|a\n|b",
                     L"plain|#58f985|#58f985|22|\x202e|b",
                     L"frame|#58f985|#58f985|22|aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa|b"}) {
        Check(!ParseTitleLook(bad), "an invalid title message was accepted");
    }

    auto native = Describe(p.Title());
    auto children = p.Title().Children().Size();
    auto frame = [&] { return g_titleFrame; };

    Theme(L"terminal", L"#010f0b", kTitle);
    UpdatePanelTitle(p.View());
    Pump(100);
    Check(frame() && p.Title().Children().Size() == children + 1, "the frame is missing");
    Check(!frame().IsHitTestVisible(), "the frame takes input");
    Check(p.Title().ActualHeight() == 32 && frame().ActualHeight() == 32 &&
              frame().ActualWidth() == p.Title().ActualWidth(), "the frame does not cover the title row");
    for (uint32_t i = 0; i < children; i++) {
        Check(p.Title().Children().GetAt(i).Visibility() == wux::Visibility::Collapsed, "Windows' title still shows");
    }
    // The panel opens again.
    UpdatePanelTitle(p.View());
    Pump(50);
    Check(p.Title().Children().Size() == children + 1 && frame().Visibility() == wux::Visibility::Visible,
          "opening again repeated or hid the frame");

    // Another theme, a title without a shortcut and the first theme again
    // each replace the title.
    for (auto title : {L"caps|#eceef8|#262b3b|26|Clipboard|Win+V", L"plain|#0c0f14|#4f5969|22|Emoji and more|Win+.",
                       L"plain|#0c0f14|#4f5969|22|Clipboard|", kTitle.c_str()}) {
        Theme(L"command", L"#151926", title);
        PaintPanelTitle();
        Pump(50);
        Check(frame() && p.Title().Children().Size() == children + 1 && p.Title().ActualHeight() == 32,
              "a title was added to the last one, or changed the row's height");
        auto parts = frame().Children();
        auto first = parts.GetAt(g_titleLook.style == L"frame" ? 2 : 0).as<wux::FrameworkElement>();
        auto last = parts.GetAt(parts.Size() - 1).as<wux::FrameworkElement>();
        auto x = [&](wux::FrameworkElement const& e, double at) {
            return e.TransformToVisual(p.Title()).TransformPoint({static_cast<float>(at), 0}).X;
        };
        Check(std::abs(x(first, 0) - g_titleLook.inset) < 1, "the title does not start at its inset");
        Check(g_titleLook.note.empty() ||
                  std::abs(x(last, last.ActualWidth()) - (p.Title().ActualWidth() - g_titleLook.inset)) < 1.5,
              "the shortcut does not end at its inset");
    }

    // High contrast: Windows' colors, and no title of the theme's.
    auto background = g_hiddenTitle->front().background;
    UnpaintPanelTitle();
    Pump(50);
    Check(!g_titleFrame && !g_titleColor && p.Title().Children().Size() == children &&
              PartBackground(p.Title()) == background, "high contrast did not get the row's colors back");

    // Only light Compact replaces the WebView's own background, where a dark
    // panel would show for a moment, and every way out gives it back. A hidden
    // XAML window has no working WebView, so a stand-in holds the color.
    struct View {
        winrt::Windows::UI::Color* color;
        explicit operator bool() const { return color; }
        winrt::Windows::UI::Color DefaultBackgroundColor() const { return *color; }
        void DefaultBackgroundColor(winrt::Windows::UI::Color value) const { *color = value; }
    };
    winrt::Windows::UI::Color const kWindows{255, 32, 32, 32}, kLight{255, 0xe6, 0xef, 0xfc};
    auto page = kWindows;
    auto compact = [&] {
        Theme(L"compact", L"#e6effc", L"plain|#0c0f14|#4f5969|22|Clipboard|Win+V");
        // Opening twice keeps Windows' color, not the theme's.
        PaintPageBackground(View{&page});
        PaintPageBackground(View{&page});
        Check(page == kLight, "the page's background is not light under Compact");
    };
    for (auto other : {L"command", L"terminal", L""}) {
        Theme(other, L"#151926", kTitle);
        PaintPageBackground(View{&page});
        Check(page == kWindows, "another theme changed the page's background");
        compact();
        g_theme = other;
        PaintPageBackground(View{&page});
        Check(page == kWindows, "changing the theme did not give the page's background back");
    }
    compact();
    UnpaintPanelTitle();
    PaintPageBackground(View{&page});
    Check(page == kWindows, "high contrast did not give the page's background back");
    compact();
    g_unloading = true;
    PaintPageBackground(View{&page});
    Check(page == kWindows, "unloading did not give the page's background back");
    g_unloading = false;
    compact();
    PaintPageBackground(View{nullptr});
    Check(!g_nativePageColor, "a closed page's background was kept for the next one");

    Theme(L"terminal", L"#010f0b", kTitle);
    UpdatePanelTitle(p.View());
    Pump(50);

    // Windows default.
    g_theme.clear();
    UpdatePanelTitle(p.View());
    Pump(100);
    Check(Describe(p.Title()) == native, "Windows default did not get the title row back");

    // Unloading while the frame shows.
    Theme(L"terminal", L"#010f0b", kTitle);
    UpdatePanelTitle(p.View());
    g_unloading = true;
    ForgetPanelTitle();
    Pump(100);
    Check(Describe(p.Title()) == native, "unloading did not give the title row back");
    Check(!g_titleFrame && g_titleLook.style.empty() && g_hiddenTitle->empty(), "unloading kept title row state");
}

// How many references an object has.
ULONG References(void* object) {
    auto unknown = static_cast<::IUnknown*>(object);
    unknown->AddRef();
    return unknown->Release();
}

// Puts a panel in a hidden window of the calling thread.
wux::Hosting::DesktopWindowXamlSource Host(Panel const& panel) {
    HWND window = CreateWindowExW(WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW, L"Static", L"", WS_POPUP, 0, 0, 1600, 200,
                                  nullptr, nullptr, nullptr, nullptr);
    wux::Hosting::DesktopWindowXamlSource source;
    auto native = source.as<IDesktopWindowXamlSourceNative>();
    winrt::check_hresult(native->AttachToWindow(window));
    HWND island;
    winrt::check_hresult(native->get_WindowHandle(&island));
    SetWindowPos(island, nullptr, 0, 0, 1600, 200, SWP_NOACTIVATE | SWP_NOZORDER);
    source.Content(panel.grid);
    return source;
}

// Windows makes the panel again on another UI thread. The first panel's elements
// may only be released on their own thread, so there they must be left alone.
void RunThreadChecks(Panel const& p) {
    std::wstring const kTitle = L"frame|#58f985|#58f985|22|C:\\> clipboard|Win+V";
    g_unloading = false;
    Theme(L"terminal", L"#010f0b", kTitle);
    UpdatePanelTitleSafely(p.View());
    Pump(50);
    std::vector<void*> held{winrt::get_abi(g_titleFrame)};
    for (auto& part : *g_hiddenTitle) {
        held.push_back(winrt::get_abi(part.element));
        if (part.background) held.push_back(winrt::get_abi(part.background));
        for (auto& child : part.children) held.push_back(winrt::get_abi(child.first));
    }
    Check(held.size() >= 4, "the title row holds fewer elements than expected");
    std::vector<ULONG> before;
    for (auto object : held) before.push_back(References(object));
    auto unchanged = [&] {
        for (size_t i = 0; i < held.size(); i++) if (References(held[i]) != before[i]) return false;
        return true;
    };

    static std::string error;
    static std::atomic<int> step;
    // It stays until the process ends, see the end of wmain.
    std::thread([kTitle] {
        try {
            winrt::init_apartment(winrt::apartment_type::single_threaded);
            auto manager = wux::Hosting::WindowsXamlManager::InitializeForCurrentThread();
            auto panel = MakePanel(360);
            auto source = Host(panel);
            Pump(300);
            auto native = Describe(panel.Title());
            // The first panel is still there, with the theme off by now.
            g_theme.clear();
            UpdatePanelTitleSafely(panel.View());
            Check(g_titleFrame && !g_hiddenTitle->empty(), "another thread took the first panel's title");
            step = 1;
            while (step == 1) Pump(10);
            // The first WebView is gone, as TrackPanelWebView finds it.
            ForgetPanelTitle();
            Check(!g_titleFrame && g_hiddenTitle->empty() && !g_titleColor, "the first panel's title was kept");
            step = 3;
            while (step == 3) Pump(10);
            g_panelThreadId = GetCurrentThreadId();
            Theme(L"terminal", L"#010f0b", kTitle);
            UpdatePanelTitleSafely(panel.View());
            Pump(100);
            Check(g_titleFrame && g_titleFrame.ActualHeight() == 32 && Describe(panel.Title()) != native,
                  "the new panel's title row is not themed");
            ForgetPanelTitle();
            Pump(100);
            Check(Describe(panel.Title()) == native, "the new panel did not get its title row back");
            step = 5;
            while (true) Pump(1000);
        } catch (winrt::hresult_error const& e) {
            error = "second panel: " + winrt::to_string(e.message());
        } catch (std::exception const& e) {
            error = e.what();
        }
        step = -1;
        Sleep(INFINITE);
    }).detach();
    auto wait = [&](int value) {
        for (ULONGLONG end = GetTickCount64() + 15000; step != value && step != -1 && GetTickCount64() < end;) Pump(10);
        if (step != value) throw std::runtime_error(error.empty() ? "the second panel's thread hangs" : error);
    };
    wait(1);
    Check(unchanged(), "another thread released the first panel's elements while they were in use");
    step = 2;
    wait(3);
    Check(unchanged(), "another thread released the first panel's elements");
    step = 4;
    wait(5);
}

int wmain(int argc, wchar_t** argv) {
    SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
    winrt::init_apartment(winrt::apartment_type::single_threaded);
    int result = 0;
    try {
        auto manager = wux::Hosting::WindowsXamlManager::InitializeForCurrentThread();
        bool render = argc == 5;
        auto panel = MakePanel(render ? _wtoi(argv[2]) : 360);
        auto source = Host(panel);
        Pump(300);
        g_panelThreadId = GetCurrentThreadId();
        if (render) {
            Theme(L"terminal", argv[3], argv[4]);
            UpdatePanelTitle(panel.View());
            Pump(200);
            Render(panel, argv[1]);
        } else {
            RunChecks(panel);
            RunThreadChecks(panel);
            printf("Title row: %d passed, 0 failed\n", g_passed);
        }
    } catch (winrt::hresult_error const& e) {
        printf("Title row: %d passed, 1 failed: %08X %ls\n", g_passed, static_cast<unsigned>(e.code().value),
               e.message().c_str());
        result = 1;
    } catch (std::exception const& e) {
        printf("Title row: %d passed, 1 failed: %s\n", g_passed, e.what());
        result = 1;
    }
    // XAML islands do not close down cleanly on a thread that ends with them.
    fflush(stdout);
    TerminateProcess(GetCurrentProcess(), result);
}
