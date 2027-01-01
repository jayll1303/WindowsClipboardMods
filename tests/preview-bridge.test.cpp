// Synthetic EdgeHTML hidden-frame navigation bridge test. No clipboard,
// production mod, Windhawk hooks, ScriptNotify, or allowed-notify URI list.
// Build like scaling-webview-host.cpp; optional argument: results.json.
#include <windows.h>

#include <filesystem>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

#undef GetCurrentTime
#include <winrt/Windows.Data.Json.h>
#include <winrt/Windows.Foundation.Collections.h>
#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Web.UI.Interop.h>
#include <winrt/Windows.Web.UI.h>

#include "owned-webview-processes.h"

namespace wf = winrt::Windows::Foundation;
namespace interop = winrt::Windows::Web::UI::Interop;
namespace json = winrt::Windows::Data::Json;

namespace {
void Require(bool condition, char const* message) {
    if (!condition) throw std::runtime_error(message);
}

template <typename Predicate>
bool PumpUntil(Predicate done, ULONGLONG timeout = 30000) {
    const auto deadline = GetTickCount64() + timeout;
    while (!done()) {
        if (GetTickCount64() >= deadline) return false;
        MSG message;
        while (PeekMessageW(&message, nullptr, 0, 0, PM_REMOVE)) {
            TranslateMessage(&message);
            DispatchMessageW(&message);
        }
        MsgWaitForMultipleObjectsEx(0, nullptr, 10, QS_ALLINPUT,
                                   MWMO_INPUTAVAILABLE);
    }
    return true;
}

template <typename Operation>
auto Await(Operation const& operation) {
    Require(PumpUntil([&] { return operation.Status() != wf::AsyncStatus::Started; }),
            "EdgeHTML asynchronous operation timed out");
    return operation.GetResults();
}

struct Host {
    OwnedWebViewProcesses owned;
    HWND window = nullptr;
    interop::WebViewControlProcess process{nullptr};
    interop::WebViewControl view{nullptr};
    HANDLE processHandle = nullptr;

    void Close() {
        owned.Track(window);
        if (view) { view.Close(); view = nullptr; }
        if (process) {
            try { process.Terminate(); }
            catch (winrt::hresult_error const&) {
                // Closing the last view can already terminate its process.
                // Accept that race only after the actual process handle signals.
                Require(processHandle && PumpUntil([&] {
                    return WaitForSingleObject(processHandle, 0) == WAIT_OBJECT_0;
                }, 5000), "Terminate failed while owned EdgeHTML process remained alive");
            }
            process = nullptr;
        }
        if (processHandle) {
            Require(PumpUntil([&] {
                return WaitForSingleObject(processHandle, 0) == WAIT_OBJECT_0;
            }), "Owned EdgeHTML process did not exit");
            CloseHandle(processHandle);
            processHandle = nullptr;
        }
        if (window) {
            const auto old = window;
            Require(DestroyWindow(window) != FALSE, "Cannot destroy owned host window");
            window = nullptr;
            Require(!IsWindow(old), "Owned host window remained alive");
        }
        owned.End();
        Require(PumpUntil([&] { return !owned.Count(); }), "Owned WebView processes did not exit");
    }

    ~Host() {
        try { Close(); } catch (...) {
            if (processHandle) CloseHandle(processHandle);
            if (window) DestroyWindow(window);
        }
    }

    void Create() {
        window = CreateWindowExW(WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW,
            L"STATIC", L"Synthetic preview bridge test", WS_OVERLAPPEDWINDOW,
            0, 0, 800, 600, nullptr, nullptr, GetModuleHandleW(nullptr), nullptr);
        if (!window) winrt::throw_last_error();
        process = interop::WebViewControlProcess();
        view = Await(process.CreateWebViewControlAsync(
            reinterpret_cast<int64_t>(window), {0, 0, 780, 550}));
        // Its window joins this one shortly after the view exists.
        Require(PumpUntil([&] { owned.Track(window); return owned.Count() >= 1; }), "Cannot find the WebView host process this test owns");
        processHandle = OpenProcess(SYNCHRONIZE, FALSE, process.ProcessId());
        if (!processHandle) winrt::throw_last_error();
    }
};

winrt::hstring Eval(Host& host, std::wstring const& script) {
    return Await(host.view.InvokeScriptAsync(L"eval", {winrt::hstring(script)}));
}

std::wstring Quote(std::wstring const& text) {
    std::wstring quoted;
    for (auto ch : json::JsonValue::CreateStringValue(text).Stringify()) {
        if (ch == L'\u2028') quoted += L"\\u2028";
        else if (ch == L'\u2029') quoted += L"\\u2029";
        else quoted += ch;
    }
    return quoted;
}

struct Result {
    int passed = 0;
    int received = 0;
    int acknowledged = 0;
    int malformedCanceled = 0;
    int successfulReplacements = 0;
    int navigationEvents = 0;
    bool resourcesClosed = false;
    std::wstring transport;
    std::wstring aboutBlankProbe;
    std::vector<std::wstring> observedUris;
};

bool Run(std::wstring const& prefix, Result& result, bool probe) {
    Host host;
    host.Create();
    bool loaded = false, loadSucceeded = false, intercept = false, passBlank = false;
    int successCount = 0, completedCount = 0, unknownNavigations = 0;
    std::vector<std::wstring> payloads;
    int topNavigations = 0;
    auto topNavigation = host.view.NavigationStarting(winrt::auto_revoke,
        [&](auto const&, auto const& args) {
            if (!intercept) return;
            // The panel's own document must never start a navigation.
            args.Cancel(true);
            ++topNavigations;
        });
    auto navigation = host.view.FrameNavigationStarting(winrt::auto_revoke,
        [&](auto const&, auto const& args) {
            if (!intercept) return;
            // Like the mod, which cancels only its own messages, let the empty
            // document of a frame that has just been appended load.
            if (passBlank && args.Uri().AbsoluteUri() == L"about:blank") return;
            // Cancel before decoding or inspecting any potentially malformed URI.
            // The fixture permits no navigation after its initial load.
            args.Cancel(true);
            const std::wstring uri(args.Uri().AbsoluteUri());
            result.observedUris.push_back(uri);
            ++result.navigationEvents;
            if (uri.starts_with(prefix)) payloads.push_back(uri.substr(prefix.size()));
            else ++unknownNavigations;
        });
    auto completed = host.view.NavigationCompleted(winrt::auto_revoke,
        [&](auto const&, auto const& args) {
            ++completedCount;
            if (args.IsSuccess()) ++successCount;
            loadSucceeded = args.IsSuccess();
            loaded = true;
        });
    host.view.NavigateToString(LR"HTML(<!doctype html><html><head><meta charset="utf-8">
        <title>Synthetic bridge</title></head><body><input id="draft"><script>
        window.pageErrors = [];
        window.onerror = function (message) { pageErrors.push(String(message)); };
        window.beforeUnloads = 0;
        addEventListener('beforeunload', function () { beforeUnloads++; });
        window.frame = document.createElement('iframe');
        frame.style.display = 'none';
        document.body.appendChild(frame);
        </script></body></html>)HTML");
    Require(PumpUntil([&] { return loaded; }), "Initial document timed out");
    Require(loadSucceeded && successCount == 1, "Initial synthetic document did not load");
    intercept = true;

    // NavigationStarting is already registered before bridge code is injected.
    const auto setup = Eval(host, LR"JS((function () {
        window.bridge = {
            document: document, root: document.documentElement,
            input: document.getElementById('draft'), originalHref: location.href,
            draft: 'draft: \u65e5\u672c\u8a9e \ud83d\ude80 "quotes" \'single\' &?#%+/:=\\line',
            text: 'message: \u65e5\u672c\u8a9e \ud83d\ude80 "quotes" \'single\' &?#%+/:=\\\nline\u2028\u2029',
            sent: 0, acknowledgements: [], identity: {marker: 'original document'}
        };
        bridge.originalIdentity = bridge.identity;
        bridge.input.value = bridge.draft;
        bridge.input.focus();
        bridge.input.setSelectionRange(3, 8);
        bridge.check = function () {
            return document === bridge.document && document.documentElement === bridge.root &&
                document.getElementById('draft') === bridge.input &&
                bridge.identity === bridge.originalIdentity && bridge.input.value === bridge.draft &&
                document.activeElement === bridge.input && bridge.input.selectionStart === 3 &&
                bridge.input.selectionEnd === 8 && location.href === bridge.originalHref &&
                pageErrors.length === 0 && beforeUnloads === 0;
        };
        bridge.ack = function (message) {
            if (message.sequence !== bridge.acknowledgements.length + 1 ||
                message.text !== bridge.text || !bridge.check()) throw new Error('Bad native acknowledgement');
            bridge.acknowledgements.push(message);
            return String(bridge.acknowledgements.length);
        };
        return bridge.check() ? 'ready' : 'bad initial state';
    })())JS");
    if (setup != L"ready") {
        std::cerr << "Initial state: " << winrt::to_string(Eval(host,
            L"JSON.stringify({active:document.activeElement && document.activeElement.tagName,"
            L"start:bridge.input.selectionStart,end:bridge.input.selectionEnd,"
            L"value:bridge.input.value,draft:bridge.draft,href:location.href,"
            L"originalHref:bridge.originalHref,errors:pageErrors})")) << '\n';
        throw std::runtime_error("Initial document/focus state was not established");
    }
    const auto expectedText = Eval(host, L"bridge.text");

    for (int sequence = 1; sequence <= 4; ++sequence) {
        const auto before = payloads.size();
        Eval(host, L"(function () { var message = {sequence: ++bridge.sent, text: bridge.text}; "
             L"setTimeout(function () { frame.src = " + Quote(prefix) +
             L" + encodeURIComponent(JSON.stringify(message)); }, 0); return 'queued'; })()");
        if (!PumpUntil([&] { return payloads.size() != before || unknownNavigations; },
                       probe && sequence == 1 ? 2000 : 10000)) {
            if (probe && sequence == 1) {
                result.aboutBlankProbe = L"No FrameNavigationStarting event for about:blank fragment";
                navigation.revoke();
                completed.revoke();
                host.Close();
                return false;
            }
            throw std::runtime_error("Bridge navigation was not delivered");
        }
        if (probe && sequence == 1 && unknownNavigations) {
            result.aboutBlankProbe = L"about:blank NavigationStarting URI did not preserve prefix";
            navigation.revoke();
            completed.revoke();
            host.Close();
            return false;
        }
        Require(unknownNavigations == 0, "Unexpected URI normalization/navigation");
        Require(payloads.size() == before + 1, "Message was duplicated");
        const auto message = json::JsonObject::Parse(wf::Uri::UnescapeComponent(payloads.back()));
        Require(message.GetNamedNumber(L"sequence") == sequence, "Native sequence mismatch");
        Require(message.GetNamedString(L"text") == expectedText, "Native payload text was corrupted");
        ++result.received;
        ++result.passed;

        const auto ack = Eval(host, L"bridge.ack(JSON.parse(" +
            Quote(std::wstring(message.Stringify())) + L"))");
        Require(ack == winrt::to_hstring(sequence), "Native acknowledgement was not delivered");
        ++result.acknowledged;
        ++result.passed;
        Require(Eval(host, L"String(bridge.check())") == L"true",
                "Canceled message navigation changed document, draft, selection or focus");
        ++result.passed;
    }

    // The press reports use a frame of their own, whose first message is sent in
    // the same turn it is added to the page; later ones follow it.
    passBlank = true;
    for (std::wstring name : {L"first", L"second"}) {
        const auto before = payloads.size();
        Eval(host, L"(function () { if (!window.pressFrame) {"
                   L"window.pressFrame = document.createElement('iframe');"
                   L"pressFrame.style.display = 'none'; document.body.appendChild(pressFrame); }"
                   L"pressFrame.src = " + Quote(prefix + name) + L"; return 'sent'; })()");
        Require(PumpUntil([&] { return payloads.size() != before; }, 10000),
                "A press report was not delivered");
        Require(unknownNavigations == 0 && payloads.size() == before + 1 && payloads.back() == name,
                "A press report changed or was duplicated");
        ++result.passed;
    }
    passBlank = false;

    // Both invalid percent encoding and valid encoding of invalid JSON must be
    // canceled even though neither can be accepted as a native message.
    for (auto malformed : {L"%E0%A4%A", L"%7Bnot-json%7D"}) {
        const auto before = payloads.size();
        Eval(host, L"(function () { setTimeout(function () { frame.src = " +
             Quote(prefix + malformed) + L"; }, 0); return 'queued'; })()");
        Require(PumpUntil([&] { return payloads.size() != before || unknownNavigations; }, 10000),
                "Malformed prefixed navigation was not delivered");
        Require(unknownNavigations == 0 && payloads.size() == before + 1,
                "Malformed prefixed URI changed unexpectedly");
        bool rejected = false;
        try { json::JsonObject::Parse(wf::Uri::UnescapeComponent(payloads.back())); }
        catch (winrt::hresult_error const&) { rejected = true; }
        catch (std::runtime_error const&) { rejected = true; }
        Require(rejected, "Malformed message was accepted");
        ++result.malformedCanceled;
        ++result.passed;
        Require(Eval(host, L"String(bridge.check())") == L"true",
                "Malformed navigation changed document or editor state");
        ++result.passed;
    }

    Require(Eval(host, L"String(bridge.acknowledgements.length)") == L"4",
            "Acknowledgement count changed");
    Require(successCount == 1, "A replacement navigation succeeded");
    Require(topNavigations == 0, "A message navigated the main document");
    result.successfulReplacements = successCount - 1;
    result.passed += 2;
    result.transport = prefix;
    if (probe) result.aboutBlankProbe = L"FrameNavigationStarting delivered and canceled";
    std::cout << "NavigationCompleted events: " << completedCount << '\n';

    // Never send another message after removing the interception handler: doing
    // so could replace this document. Verify only owned-resource closure here.
    navigation.revoke();
    topNavigation.revoke();
    completed.revoke();
    host.Close();
    result.resourcesClosed = !host.view && !host.process && !host.window && !host.processHandle;
    Require(result.resourcesClosed, "Owned resources remained open");
    ++result.passed;
    return true;
}

json::JsonObject Report(Result const& result, std::wstring const& error) {
    json::JsonObject report;
    report.Insert(L"passed", json::JsonValue::CreateNumberValue(result.passed));
    report.Insert(L"failed", json::JsonValue::CreateNumberValue(error.empty() ? 0 : 1));
    report.Insert(L"transport", json::JsonValue::CreateStringValue(result.transport));
    report.Insert(L"aboutBlankProbe", json::JsonValue::CreateStringValue(result.aboutBlankProbe));
    report.Insert(L"received", json::JsonValue::CreateNumberValue(result.received));
    report.Insert(L"acknowledged", json::JsonValue::CreateNumberValue(result.acknowledged));
    report.Insert(L"malformedCanceled", json::JsonValue::CreateNumberValue(result.malformedCanceled));
    report.Insert(L"navigationStartingEvents", json::JsonValue::CreateNumberValue(result.navigationEvents));
    report.Insert(L"successfulReplacementNavigations", json::JsonValue::CreateNumberValue(result.successfulReplacements));
    report.Insert(L"resourcesClosed", json::JsonValue::CreateBooleanValue(result.resourcesClosed));
    report.Insert(L"error", json::JsonValue::CreateStringValue(error));
    json::JsonArray uris;
    for (auto const& uri : result.observedUris) uris.Append(json::JsonValue::CreateStringValue(uri));
    report.Insert(L"observedUris", uris);
    return report;
}
} // namespace

int wmain(int argc, wchar_t** argv) {
    if (argc > 2) {
        std::cerr << "Usage: preview-bridge.test.exe [results.json]\n";
        return 2;
    }
    winrt::init_apartment(winrt::apartment_type::single_threaded);
    Result result;
    std::wstring error;
    try {
        Require(Run(L"about:blank#winv-panel-tweaks.preview:", result, true),
                "Production about:blank transport did not deliver navigation");
    } catch (winrt::hresult_error const& failure) {
        error = L"HRESULT " + std::to_wstring(static_cast<unsigned>(failure.code().value)) +
                L": " + std::wstring(failure.message());
    } catch (std::exception const& failure) {
        error = winrt::to_hstring(failure.what());
    }
    const auto report = winrt::to_string(Report(result, error).Stringify());
    std::cout << report << '\n';
    if (argc == 2) {
        std::ofstream output(std::filesystem::path(argv[1]), std::ios::binary);
        output << report << '\n';
        if (!output) { std::cerr << "Cannot write results\n"; return 1; }
    }
    return error.empty() ? 0 : 1;
}
