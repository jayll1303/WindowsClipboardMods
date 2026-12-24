// Runs synthetic layout tests in EdgeHTML, the engine used by the Win+V panel.
// This executable never reads or writes the user's clipboard or Windhawk state.
#include <windows.h>

#include <filesystem>
#include <fstream>
#include <iostream>
#include <iterator>
#include <stdexcept>
#include <string>
#include <vector>

#undef GetCurrentTime

#include <winrt/Windows.Foundation.Collections.h>
#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Storage.Streams.h>
#include <winrt/Windows.Web.UI.Interop.h>
#include <winrt/Windows.Web.UI.h>

#include "owned-webview-processes.h"

namespace wf = winrt::Windows::Foundation;
namespace streams = winrt::Windows::Storage::Streams;
namespace interop = winrt::Windows::Web::UI::Interop;

template <typename Predicate>
void PumpUntil(Predicate done, ULONGLONG timeout = 30000) {
    const ULONGLONG deadline = GetTickCount64() + timeout;
    while (!done()) {
        if (GetTickCount64() >= deadline) {
            throw std::runtime_error("EdgeHTML test host timed out");
        }
        MSG message;
        while (PeekMessage(&message, nullptr, 0, 0, PM_REMOVE)) {
            TranslateMessage(&message);
            DispatchMessage(&message);
        }
        MsgWaitForMultipleObjectsEx(0, nullptr, 10, QS_ALLINPUT,
                                    MWMO_INPUTAVAILABLE);
    }
}

template <typename Operation>
auto Await(Operation const& operation) {
    PumpUntil([&] { return operation.Status() != wf::AsyncStatus::Started; });
    return operation.GetResults();
}

struct TestWindow {
    OwnedWebViewProcesses owned;
    HWND window = nullptr;
    interop::WebViewControlProcess process{nullptr};
    interop::WebViewControl view{nullptr};

    ~TestWindow() {
        owned.Track(window);
        try {
            if (view) view.Close();
            if (process) process.Terminate();
        } catch (...) {
        }
        if (window) DestroyWindow(window);
    }
};

int wmain(int argc, wchar_t** argv) {
    if (argc != 3 && argc != 4 && argc != 6 && argc != 7) {
        std::cerr << "Usage: scaling-webview-host fixture.html results.json [preview.bmp [width height [scale]]]\n";
        return 2;
    }
    try {
        winrt::init_apartment(winrt::apartment_type::single_threaded);
        TestWindow host;
        host.window = CreateWindowExW(WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW,
                                      L"STATIC", L"Win+V scaling tests",
                                      WS_OVERLAPPEDWINDOW, 0, 0, 1100, 900,
                                      nullptr, nullptr, GetModuleHandle(nullptr),
                                      nullptr);
        if (!host.window) winrt::throw_last_error();
        host.process = interop::WebViewControlProcess();
        // Sizes are in DIPs; scale is the display scale the page renders at.
        const float scale = argc == 7 ? std::stof(argv[6]) : 1.0f;
        host.view = Await(host.process.CreateWebViewControlAsync(
            reinterpret_cast<int64_t>(host.window),
            {0, 0, (argc >= 6 ? std::stof(argv[4]) : 1080.0f) * scale,
             (argc >= 6 ? std::stof(argv[5]) : 850.0f) * scale}));
        // Its window joins this one shortly after the view exists.
        try {
            PumpUntil([&] { host.owned.Track(host.window); return host.owned.Count() >= 1; }, 5000);
        } catch (std::exception const&) {
            std::cerr << "Cannot find this host's WebView host process; it may stay behind\n";
        }
        if (scale != 1.0f) host.view.Scale(scale);

        auto storageBridge = host.view.FrameNavigationStarting(winrt::auto_revoke,
            [&](auto const& sender, auto const& args) {
                if (!args.Uri()) return;
                auto absolute = args.Uri().AbsoluteUri();
                std::wstring_view uri(absolute);
                constexpr std::wstring_view prefix = L"about:blank#winv-panel-tweaks.preview:";
                if (!uri.starts_with(prefix)) return;
                args.Cancel(true);
                auto payload = wf::Uri::UnescapeComponent(uri.substr(prefix.size()));
                sender.InvokeScriptAsync(L"__winvTestPreviewStoreMessage", {payload});
            });

        std::ifstream input(std::filesystem::path(argv[1]), std::ios::binary);
        if (!input) throw std::runtime_error("Cannot open HTML fixture");
        const std::string html((std::istreambuf_iterator<char>(input)), {});

        bool navigated = false;
        bool success = false;
        auto navigation = host.view.NavigationCompleted(winrt::auto_revoke, [&](auto const&, auto const& args) {
            success = args.IsSuccess();
            navigated = true;
        });
        host.view.NavigateToString(winrt::to_hstring(html));
        PumpUntil([&] { return navigated; });
        if (!success) throw std::runtime_error("Could not load HTML fixture");

        // Preview scenarios yield through real observer/timer turns. Keep the
        // WebView alive until their promise settles, with PumpUntil's deadline
        // and TestWindow's cleanup also covering rejected or hung page code.
        Await(host.view.InvokeScriptAsync(L"eval", {LR"JS((function () {
            window.__winvTestResult = null;
            function fail(error) {
                window.__winvTestResult = {fatal: String(error && (error.stack || error.message) || error)};
            }
            try {
                var scaling = window.runScalingTests();
                Promise.resolve(window.runPreviewTests()).then(function (preview) {
                    window.__winvTestResult = {scaling: scaling, preview: preview};
                }, fail);
            } catch (error) { fail(error); }
            return 'started';
        })())JS"}));
        // A page may ask for another WebView size by setting
        // window.__winvHostResize to "width,height", as the panel resizes it.
        winrt::hstring result;
        PumpUntil([&] {
            auto resize = Await(host.view.InvokeScriptAsync(
                L"eval", {L"(function(){var r=window.__winvHostResize||'';window.__winvHostResize='';return r;})()"}));
            if (!resize.empty()) {
                std::wstring size(resize);
                auto comma = size.find(L',');
                if (comma != size.npos) {
                    host.view.Bounds({0, 0, std::stof(size.substr(0, comma)) * scale,
                                      std::stof(size.substr(comma + 1)) * scale});
                }
            }
            result = Await(host.view.InvokeScriptAsync(
                L"eval", {L"window.__winvTestResult ? JSON.stringify(window.__winvTestResult) : ''"}));
            return !result.empty();
        }, 600000);
        std::ofstream output(std::filesystem::path(argv[2]), std::ios::binary);
        output << winrt::to_string(result);
        if (!output) throw std::runtime_error("Cannot write test results");

        if (argc >= 4) {
            auto stream = streams::InMemoryRandomAccessStream();
            Await(host.view.CapturePreviewToStreamAsync(stream));
            auto reader = streams::DataReader(stream.GetInputStreamAt(0));
            Await(reader.LoadAsync(static_cast<uint32_t>(stream.Size())));
            std::vector<uint8_t> bytes(static_cast<size_t>(stream.Size()));
            reader.ReadBytes(bytes);
            std::ofstream image(std::filesystem::path(argv[3]), std::ios::binary);
            image.write(reinterpret_cast<char*>(bytes.data()), bytes.size());
            if (!image) throw std::runtime_error("Cannot write test preview");
        }
        return 0;
    } catch (winrt::hresult_error const& error) {
        std::cerr << "EdgeHTML host HRESULT 0x" << std::hex
                  << static_cast<unsigned>(error.code().value) << ": "
                  << winrt::to_string(error.message()) << '\n';
    } catch (std::exception const& error) {
        std::cerr << error.what() << '\n';
    }
    return 1;
}
