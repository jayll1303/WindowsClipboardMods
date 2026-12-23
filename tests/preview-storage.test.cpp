// Exercise the production native store without Windhawk storage, hooks or clipboard APIs.
// The runner supplies mod-under-test.h, as for scaling-settings.test.cpp.
#define WH_MOD
#define WH_EDITING
#include <windhawk_api.h>

#include <algorithm>
#include <climits>
#include <cwchar>
#include <fstream>
#include <functional>
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>
#include <string_view>
#include <variant>
#include <vector>

namespace preview_test {
enum class Operation { GetInt, SetInt, GetString, SetString, Delete };
using Value = std::variant<int, std::wstring>;
using Values = std::map<std::wstring, Value>;
using Labels = std::map<std::wstring, std::wstring>;

struct Call {
    Operation operation;
    std::wstring key;
};

struct Storage {
    Values values;
    std::vector<Call> calls;
    std::vector<Call> failures;

    bool Invoke(Operation operation, PCWSTR key) {
        calls.push_back({operation, key});
        auto failure = std::find_if(failures.begin(), failures.end(), [&](auto const& call) {
            return call.operation == operation && call.key == key;
        });
        if (failure == failures.end()) return true;
        failures.erase(failure);
        return false;
    }

    void FailNext(Operation operation, std::wstring key) {
        failures.push_back({operation, std::move(key)});
    }
} storage;

void Check(bool condition, char const* message) {
    if (!condition) throw std::runtime_error(message);
}

int GetInt(PCWSTR key, int fallback) {
    storage.Invoke(Operation::GetInt, key);
    auto found = storage.values.find(key);
    if (found == storage.values.end()) return fallback;
    auto value = std::get_if<int>(&found->second);
    return value ? *value : fallback;
}

BOOL SetInt(PCWSTR key, int value) {
    if (!storage.Invoke(Operation::SetInt, key)) return FALSE;
    storage.values[key] = value;
    return TRUE;
}

size_t GetString(PCWSTR key, PWSTR buffer, size_t capacity) {
    if (capacity) buffer[0] = L'\0';
    storage.Invoke(Operation::GetString, key);
    auto found = storage.values.find(key);
    if (found == storage.values.end()) return 0;
    auto value = std::get_if<std::wstring>(&found->second);
    if (!value || value->size() >= capacity) return 0;
    std::copy(value->begin(), value->end(), buffer);
    buffer[value->size()] = L'\0';
    return value->size();
}

BOOL SetString(PCWSTR key, PCWSTR value) {
    if (!storage.Invoke(Operation::SetString, key)) return FALSE;
    storage.values[key] = std::wstring(value);
    return TRUE;
}

BOOL Delete(PCWSTR key) {
    if (!storage.Invoke(Operation::Delete, key)) return FALSE;
    return storage.values.erase(key) ? TRUE : FALSE;
}
}  // namespace preview_test

#define Wh_GetIntValue preview_test::GetInt
#define Wh_SetIntValue preview_test::SetInt
#define Wh_GetStringValue preview_test::GetString
#define Wh_SetStringValue preview_test::SetString
#define Wh_DeleteValue preview_test::Delete
#include "mod-under-test.h"
#undef Wh_GetIntValue
#undef Wh_SetIntValue
#undef Wh_GetStringValue
#undef Wh_SetStringValue
#undef Wh_DeleteValue

namespace preview_test {
std::wstring CountKey() { return PreviewStorageName(L"PreviewLabelSlots"); }
std::wstring SlotKey(int slot) {
    return PreviewStorageName(L"PreviewLabel" + std::to_wstring(slot));
}

std::wstring EncodedRecord(std::wstring_view id, std::wstring_view label) {
    wj::JsonArray pair;
    pair.Append(wj::JsonValue::CreateStringValue(id));
    pair.Append(wj::JsonValue::CreateStringValue(label));
    return std::wstring(pair.Stringify());
}

void Seed(int slot, std::wstring_view id, std::wstring_view label) {
    storage.values[SlotKey(slot)] = EncodedRecord(id, label);
    auto found = storage.values.find(CountKey());
    int count = found == storage.values.end() ? 0 : std::get<int>(found->second);
    storage.values[CountKey()] = std::max(count, slot + 1);
}

void CheckStoredRecord(int slot, std::wstring_view id, std::wstring_view label) {
    auto const& value = std::get<std::wstring>(storage.values.at(SlotKey(slot)));
    Check(value.find_first_of(L"\r\n") == value.npos, "Stored record contains raw CR/LF");
    auto pair = wj::JsonArray::Parse(value);
    Check(pair.Size() == 2 && pair.GetStringAt(0) == id && pair.GetStringAt(1) == label,
          "Indexed record did not persist the expected JSON ID/label pair");
}

void CheckLabels(Labels const& expected) {
    int count = -1;
    auto records = ReadPreviewLabels(&count);
    Check(count >= 0 && count <= 256, "Read returned an unbounded slot count");
    Labels actual;
    for (auto const& record : records) {
        Check(record.slot >= 0 && record.slot < count, "Record outside the committed index");
        Check(actual.emplace(record.id, record.label).second, "Duplicate ID in native records");
        CheckStoredRecord(record.slot, record.id, record.label);
    }
    Check(actual == expected, "Native labels differ from expected persistent records");
    auto json = PreviewLabelsObject();
    Check(json.Size() == expected.size(), "JSON label object has missing or extra entries");
    for (auto const& [id, label] : expected) {
        Check(json.GetNamedString(id) == label, "JSON label object changed an ID or label");
    }
}

Values SeedUnrelated() {
    Values unrelated{{L"OtherModValue", 73}, {L"UnrelatedString", std::wstring(L"keep me")},
                     {L"PreviewLabelNotes", std::wstring(L"not an indexed record")},
                     {L"panelWidth", 125}};
    storage.values.insert(unrelated.begin(), unrelated.end());
    return unrelated;
}

void CheckUnrelated(Values const& unrelated) {
    for (auto const& [key, value] : unrelated) {
        auto found = storage.values.find(key);
        Check(found != storage.values.end() && found->second == value,
              "Preview storage changed an unrelated value");
    }
}

wj::JsonObject Request(std::wstring_view op = L"hello", int serial = 1,
                       std::wstring_view session = L"test-session") {
    wj::JsonObject request;
    request.Insert(L"token", wj::JsonValue::CreateStringValue(L"test-token"));
    request.Insert(L"session", wj::JsonValue::CreateStringValue(session));
    request.Insert(L"request", wj::JsonValue::CreateNumberValue(serial));
    request.Insert(L"op", wj::JsonValue::CreateStringValue(op));
    return request;
}

void WithLabel(wj::JsonObject const& request, std::wstring_view id, std::wstring_view label) {
    request.Insert(L"id", wj::JsonValue::CreateStringValue(id));
    request.Insert(L"label", wj::JsonValue::CreateStringValue(label));
}

std::wstring Message(wj::JsonObject const& request) {
    return L"winv-panel-tweaks.preview:" + PreviewJson(request);
}

wj::JsonObject Reply(wj::JsonObject const& request, bool ok) {
    auto script = HandlePreviewStoreMessage(Message(request));
    constexpr std::wstring_view marker = L".previewStoreResult(";
    auto start = script.find(marker);
    Check(start != script.npos, "Reply is not a previewStoreResult callback");
    start += marker.size();
    Check(start < script.size() && script[start] == L'{', "Callback does not contain a JSON object");
    // Locate the end of the JSON argument independently of the surrounding JS
    // wrapper. Braces and parentheses inside escaped label strings are data.
    size_t end = start;
    int depth = 0;
    bool inString = false, escaped = false;
    for (; end < script.size(); ++end) {
        wchar_t c = script[end];
        if (inString) {
            if (escaped) escaped = false;
            else if (c == L'\\') escaped = true;
            else if (c == L'"') inString = false;
        } else if (c == L'"') inString = true;
        else if (c == L'{') ++depth;
        else if (c == L'}' && --depth == 0) break;
    }
    Check(end + 1 < script.size() && script[end + 1] == L')', "Callback JSON has no closing parenthesis");
    auto reply = wj::JsonObject::Parse(script.substr(start, end - start + 1));
    Check(reply.GetNamedString(L"session") == request.GetNamedString(L"session"),
          "Reply lost the session correlation");
    Check(reply.GetNamedNumber(L"request") == request.GetNamedNumber(L"request"),
          "Reply lost the request correlation");
    Check(reply.GetNamedBoolean(L"ok") == ok, "Reply falsely acknowledged success or failure");
    return reply;
}

void Ignored(std::wstring_view message) {
    auto before = storage.values;
    storage.calls.clear();
    Check(HandlePreviewStoreMessage(message).empty(), "Invalid notification produced a reply");
    Check(storage.values == before && storage.calls.empty(),
          "Invalid notification accessed the native store");
}

struct Result { std::string name; bool passed; std::string error; };
std::vector<Result> results;

void Reset() {
    storage = {};
    g_previewStoragePrefix = L"test-user.";
    g_previewToken = L"test-token";
}

void Test(std::string name, std::function<void()> const& body) {
    Reset();
    try {
        body();
        Check(storage.failures.empty(), "Test did not exercise its injected storage failure");
        results.push_back({std::move(name), true, {}});
    } catch (winrt::hresult_error const& error) {
        results.push_back({std::move(name), false, winrt::to_string(error.message())});
    } catch (std::exception const& error) {
        results.push_back({std::move(name), false, error.what()});
    }
}

void PersistenceTests() {
    Test("cold reads load persisted records without a previous write", [] {
        Seed(0, L"persisted-A", L"first label");
        Seed(2, L"persisted-B", L"second label");
        auto before = storage.values;
        CheckLabels({{L"persisted-A", L"first label"}, {L"persisted-B", L"second label"}});
        Check(storage.values == before, "A cold read mutated persistent storage");
    });
    Test("per-ID save edit delete and clear preserve unrelated values", [] {
        auto unrelated = SeedUnrelated();
        Check(WritePreviewLabel(L"same-text-A", L"one"), "First save failed");
        Check(WritePreviewLabel(L"same-text-B", L"two"), "Second save failed");
        auto persisted = storage.values;
        storage.values.clear();
        storage.values = persisted;  // Recreate the backing store; reads must use persisted data.
        CheckLabels({{L"same-text-A", L"one"}, {L"same-text-B", L"two"}});
        Check(WritePreviewLabel(L"same-text-A", L"edited"), "Edit failed");
        CheckLabels({{L"same-text-A", L"edited"}, {L"same-text-B", L"two"}});
        Check(WritePreviewLabel(L"same-text-A", L""), "Empty-label deletion failed");
        CheckLabels({{L"same-text-B", L"two"}});
        Check(WritePreviewLabel(L"missing", L""), "Deleting a missing ID should be idempotent");
        Check(ClearPreviewLabels(), "Clear failed");
        CheckLabels({});
        Check(ClearPreviewLabels(), "Repeated clear failed");
        CheckUnrelated(unrelated);
    });
    Test("non-GUID special Unicode and prototype-like IDs use indexed keys", [] {
        Labels labels;
        for (auto const& id : {L"not-a-guid", L"../PreviewLabelSlots", L"PreviewLabel0",
                               L"__proto__", L"constructor", L"Alpha", L"alpha",
                               L"quote\"slash\\: []{}=%.?", L"\u7b7e\u540d/\U0001f600"}) {
            auto label = std::wstring(L"label for ") + id;
            Check(WritePreviewLabel(id, label), "Special ID was rejected");
            labels.emplace(id, label);
        }
        CheckLabels(labels);
        for (auto const& call : storage.calls) {
            if (call.key == CountKey()) continue;
            auto prefix = PreviewStorageName(L"PreviewLabel");
            Check(call.key.starts_with(prefix), "History ID leaked into a storage key");
            auto suffix = std::wstring_view(call.key).substr(prefix.size());
            Check(!suffix.empty() && std::all_of(suffix.begin(), suffix.end(),
                  [](wchar_t c) { return c >= L'0' && c <= L'9'; }),
                  "Native storage key is not a numeric indexed slot");
        }
    });
    Test("capacity rejects a new ID without eviction and reuses a deleted hole", [] {
        Labels expected;
        for (int i = 0; i < 256; ++i) {
            auto id = L"id-" + std::to_wstring(i);
            auto label = L"label-" + std::to_wstring(i);
            Check(WritePreviewLabel(id, label), "Save failed before the 256-record cap");
            expected.emplace(id, label);
        }
        auto full = storage.values;
        Check(!WritePreviewLabel(L"overflow", L"no eviction"), "A 257th record was accepted");
        Check(storage.values == full, "Capacity failure changed existing records");
        Check(WritePreviewLabel(L"id-255", L"edited at cap"), "Edit failed at capacity");
        expected[L"id-255"] = L"edited at cap";
        Check(WritePreviewLabel(L"id-137", L""), "Delete failed at capacity");
        expected.erase(L"id-137");
        Check(WritePreviewLabel(L"replacement", L"reused hole"), "Freed slot was not reusable");
        expected.emplace(L"replacement", L"reused hole");
        CheckStoredRecord(137, L"replacement", L"reused hole");
        Check(std::get<int>(storage.values.at(CountKey())) == 256, "Hole reuse grew the slot count");
        CheckLabels(expected);
    });
    Test("malformed persisted records are skipped and their slots can be reused", [] {
        std::vector<std::wstring> malformed{
            L"not JSON", L"[]", L"[\"id\"]", L"[\"id\",\"label\",\"extra\"]",
            L"{\"id\":\"label\"}", L"[null,\"label\"]", L"[\"id\",false]",
            L"legacy-id\nlegacy-label", EncodedRecord(L"", L"label"), EncodedRecord(L"id", L""),
            EncodedRecord(L"id", L"line\nbreak"), EncodedRecord(L"id", L"carriage\rreturn"),
            EncodedRecord(L"id", L"label\twith tab"), EncodedRecord(L"id", L"label\x7f"),
            EncodedRecord(L"id", std::wstring(L"label\0suffix", 12)),
            EncodedRecord(std::wstring(257, L'i'), L"label"),
            EncodedRecord(L"id", std::wstring(161, L'l')), std::wstring(3000, L'x')};
        for (size_t i = 0; i < malformed.size(); ++i)
            storage.values[SlotKey(static_cast<int>(i))] = malformed[i];
        Seed(static_cast<int>(malformed.size()), L"valid", L"retained");
        CheckLabels({{L"valid", L"retained"}});
        Check(WritePreviewLabel(L"replacement", L"valid label"), "Malformed slot was not reusable");
        CheckStoredRecord(0, L"replacement", L"valid label");
        CheckLabels({{L"valid", L"retained"}, {L"replacement", L"valid label"}});
    });
    for (int count : {INT_MIN, -1, 0, 1, 256, 257, INT_MAX}) {
        Test("persisted slot-count bound " + std::to_string(count), [count] {
            Seed(0, L"first", L"visible");
            Seed(255, L"last", L"bounded");
            storage.values[SlotKey(256)] = EncodedRecord(L"out-of-bounds", L"ignored");
            storage.values[CountKey()] = count;
            int actual = -1;
            auto records = ReadPreviewLabels(&actual);
            Check(actual == std::clamp(count, 0, 256), "Corrupt slot count was not clamped");
            Check(records.size() == (count <= 0 ? 0u : count < 256 ? 1u : 2u),
                  "Corrupt count read the wrong set of records");
            Check(storage.calls.size() <= 257, "Corrupt count caused unbounded storage reads");
        });
    }
}

void FailureTests() {
    Test("failed SetString append preserves committed labels and can retry", [] {
        auto unrelated = SeedUnrelated();
        Seed(0, L"keep", L"original");
        auto before = storage.values;
        storage.FailNext(Operation::SetString, SlotKey(1));
        Check(!WritePreviewLabel(L"new", L"label"), "Failed append reported success");
        Check(storage.values == before, "Failed append changed persistent data");
        CheckLabels({{L"keep", L"original"}});
        Check(WritePreviewLabel(L"new", L"label"), "Append retry failed");
        CheckLabels({{L"keep", L"original"}, {L"new", L"label"}});
        CheckUnrelated(unrelated);
    });
    Test("failed SetString edit keeps the previous label and can retry", [] {
        Seed(0, L"edit", L"old");
        storage.FailNext(Operation::SetString, SlotKey(0));
        Check(!WritePreviewLabel(L"edit", L"new"), "Failed edit reported success");
        CheckLabels({{L"edit", L"old"}});
        Check(WritePreviewLabel(L"edit", L"new"), "Edit retry failed");
        CheckLabels({{L"edit", L"new"}});
    });
    Test("failed SetString hole reuse preserves other IDs and can retry", [] {
        Seed(1, L"keep", L"original");
        storage.FailNext(Operation::SetString, SlotKey(0));
        Check(!WritePreviewLabel(L"new", L"label"), "Failed hole write reported success");
        CheckLabels({{L"keep", L"original"}});
        Check(WritePreviewLabel(L"new", L"label"), "Hole write retry failed");
        CheckLabels({{L"keep", L"original"}, {L"new", L"label"}});
    });
    for (bool failRollback : {false, true}) {
        Test(failRollback ? "failed count commit and rollback deletion can retry safely"
                          : "failed SetInt append does not acknowledge an invisible record", [failRollback] {
            auto unrelated = SeedUnrelated();
            Seed(0, L"keep", L"original");
            storage.FailNext(Operation::SetInt, CountKey());
            if (failRollback) storage.FailNext(Operation::Delete, SlotKey(1));
            Check(!WritePreviewLabel(L"new", L"label"), "Failed count commit reported success");
            CheckLabels({{L"keep", L"original"}});
            Check(WritePreviewLabel(L"new", L"label"), "Count-commit retry failed");
            CheckLabels({{L"keep", L"original"}, {L"new", L"label"}});
            CheckUnrelated(unrelated);
        });
    }
    Test("failed Delete keeps the targeted label and can retry", [] {
        auto unrelated = SeedUnrelated();
        Seed(0, L"delete", L"old");
        Seed(1, L"keep", L"safe");
        storage.FailNext(Operation::Delete, SlotKey(0));
        Check(!WritePreviewLabel(L"delete", L""), "Failed deletion reported success");
        CheckLabels({{L"delete", L"old"}, {L"keep", L"safe"}});
        Check(WritePreviewLabel(L"delete", L""), "Delete retry failed");
        CheckLabels({{L"keep", L"safe"}});
        CheckUnrelated(unrelated);
    });
    Test("partial clear reports failure and retains failed deletions for retry", [] {
        auto unrelated = SeedUnrelated();
        Seed(0, L"first", L"one");
        Seed(1, L"retry", L"two");
        Seed(2, L"last", L"three");
        storage.FailNext(Operation::Delete, SlotKey(1));
        Check(!ClearPreviewLabels(), "Partial clear reported success");
        CheckLabels({{L"retry", L"two"}});
        Check(ClearPreviewLabels(), "Partial-clear retry failed");
        CheckLabels({});
        CheckUnrelated(unrelated);
    });
    Test("failed SetInt clear reports failure and supports an idempotent retry", [] {
        auto unrelated = SeedUnrelated();
        Seed(0, L"clear", L"label");
        storage.FailNext(Operation::SetInt, CountKey());
        Check(!ClearPreviewLabels(), "Failed clear-count update reported success");
        Check(ClearPreviewLabels(), "Clear-count retry failed");
        CheckLabels({});
        CheckUnrelated(unrelated);
    });
    Test("unchanged save does not depend on another storage write", [] {
        Seed(0, L"same", L"label");
        Check(WritePreviewLabel(L"same", L"label"), "Unchanged save failed");
        Check(std::none_of(storage.calls.begin(), storage.calls.end(), [](auto const& call) {
            return call.operation == Operation::SetString || call.operation == Operation::SetInt ||
                   call.operation == Operation::Delete;
        }), "Unchanged label caused a storage mutation");
    });
}

void ValidationTests() {
    Test("maximum ID and label lengths round-trip without truncation", [] {
        auto id = std::wstring(256, L'i'), label = std::wstring(160, L'l');
        Check(WritePreviewLabel(id, label), "Maximum valid lengths were rejected");
        CheckLabels({{id, label}});
    });
    std::vector<std::wstring> invalidIds{L"", std::wstring(257, L'i'), L"id\nline",
        L"id\rcarriage", L"id\ttab", L"id\x7f", std::wstring(L"id\0suffix", 9)};
    for (size_t i = 0; i < invalidIds.size(); ++i) {
        Test("invalid ID rejected without mutation " + std::to_string(i), [id = invalidIds[i]] {
            Seed(0, L"keep", L"original");
            auto before = storage.values;
            Check(!WritePreviewLabel(id, L"label"), "Invalid ID accepted");
            Check(!WritePreviewLabel(id, L""), "Invalid ID accepted for deletion");
            Check(storage.values == before, "Invalid ID mutated storage");
        });
    }
    std::vector<std::wstring> invalidLabels{std::wstring(161, L'l'), L"line\nbreak",
        L"carriage\rreturn", L"tab\there", L"delete\x7f", std::wstring(L"label\0suffix", 12)};
    for (size_t i = 0; i < invalidLabels.size(); ++i) {
        Test("invalid label rejected without losing old value " + std::to_string(i),
             [label = invalidLabels[i]] {
            Seed(0, L"edit", L"original");
            auto before = storage.values;
            Check(!WritePreviewLabel(L"edit", label), "Invalid label accepted for edit");
            Check(!WritePreviewLabel(L"new", label), "Invalid label accepted for append");
            Check(storage.values == before, "Invalid label changed persistent records");
        });
    }
    Test("PreviewJson escapes quotes backslashes controls Unicode and JS separators", [] {
        std::wstring text = L"quote\" backslash\\ \t\r\n\b\f";
        text.push_back(L'\0');
        text.push_back(L'\x01');
        text += L"\u7b7e\u540d\U0001f600\u2028\u2029";
        wj::JsonObject object;
        object.Insert(L"key\"\\\u2028\u2029", wj::JsonValue::CreateStringValue(text));
        auto json = PreviewJson(object);
        Check(json.find(L"\\\"") != json.npos && json.find(L"\\\\") != json.npos,
              "Quotes or backslashes were not escaped");
        Check(json.find(L"\\u2028") != json.npos && json.find(L"\\u2029") != json.npos,
              "JS line separators were not escaped");
        Check(std::none_of(json.begin(), json.end(), [](wchar_t c) {
            return c < L' ' || c == 0x2028 || c == 0x2029;
        }), "Serialized JSON contains literal controls or JS line separators");
        auto parsed = wj::JsonObject::Parse(json);
        Check(parsed.GetNamedString(L"key\"\\\u2028\u2029") == text,
              "Escaping changed the JSON key or value");
    });
}

void MessageTests() {
    Test("Theme options an earlier build saved are neither read, written nor removed", [] {
        auto name = PreviewStorageName(L"Theme.command");
        storage.values[name] = std::wstring(L"2.4.2.3.3.3.4.ff0000");
        g_theme = L"command";
        g_pageConfig = L"{hidden:[]}";
        auto script = CurrentScript(true);
        g_theme.clear();
        Check(script.find(L"2.4.2.3.3.3.4") == script.npos, "Saved options reached the page");
        auto request = Request(L"theme");
        WithLabel(request, L"command", L"0.2.0.0.0.0.0");
        Ignored(Message(request));
        Check(ClearPreviewLabels() && std::get<std::wstring>(storage.values[name]) == L"2.4.2.3.3.3.4.ff0000", "Saved options changed");
    });
    Test("SID namespaces isolate reads hello writes and clear across accounts", [] {
        g_previewStoragePrefix = L"test-user-a.";
        Check(WritePreviewLabel(L"shared-id", L"account A"), "Account A save failed");
        Check(WritePreviewLabel(L"only-a", L"private A"), "Account A second save failed");
        auto accountA = storage.values;
        g_previewStoragePrefix = L"test-user-b.";
        CheckLabels({});
        Check(Reply(Request(), true).GetNamedObject(L"labels").Size() == 0,
              "Account B hello exposed account A labels");
        Check(WritePreviewLabel(L"shared-id", L"account B"), "Account B save failed");
        CheckLabels({{L"shared-id", L"account B"}});
        auto labelsB = Reply(Request(L"hello", 2), true).GetNamedObject(L"labels");
        Check(labelsB.Size() == 1 && labelsB.GetNamedString(L"shared-id") == L"account B",
              "Account B hello returned another account's metadata");
        Reply(Request(L"clear", 3), true);
        CheckLabels({});
        CheckUnrelated(accountA);
        g_previewStoragePrefix = L"test-user-a.";
        CheckLabels({{L"shared-id", L"account A"}, {L"only-a", L"private A"}});
        Check(Reply(Request(L"hello", 4), true).GetNamedObject(L"labels").Size() == 2,
              "Account B clear affected account A hello");
    });
    Test("empty SID namespace rejects writes and hello without unscoped storage access", [] {
        Seed(0, L"scoped", L"protected");
        storage.values[L"PreviewLabelSlots"] = 1;
        storage.values[L"PreviewLabel0"] = EncodedRecord(L"unscoped", L"must not leak");
        auto before = storage.values;
        storage.calls.clear();
        g_previewStoragePrefix.clear();
        int count = -1;
        Check(ReadPreviewLabels(&count).empty() && count == 0,
              "Unavailable SID namespace read persisted data");
        Check(PreviewLabelsObject().Size() == 0, "Unavailable namespace exposed a label object");
        Check(!WritePreviewLabel(L"id", L"label"), "Unavailable namespace accepted a write");
        Check(!WritePreviewLabel(L"id", L""), "Unavailable namespace accepted a deletion");
        Check(!ClearPreviewLabels(), "Unavailable namespace acknowledged clear");
        Check(Reply(Request(), false).GetNamedObject(L"labels").Size() == 0,
              "Unavailable hello exposed labels");
        auto request = Request(L"set", 2);
        WithLabel(request, L"id", L"label");
        Reply(request, false);
        Reply(Request(L"clear", 3), false);
        Check(storage.values == before && storage.calls.empty(),
              "Unavailable namespace touched scoped or unscoped storage");
        g_previewStoragePrefix = L"test-user.";
        CheckLabels({{L"scoped", L"protected"}});
    });
    Test("hello replies with persisted per-ID labels and correlated session/request", [] {
        Seed(0, L"special\"\\\u2028", L"\u7b7e\u540d\u2029");
        auto request = Request();
        auto reply = Reply(request, true);
        auto labels = reply.GetNamedObject(L"labels");
        Check(labels.Size() == 1 && labels.GetNamedString(L"special\"\\\u2028") == L"\u7b7e\u540d\u2029",
              "Hello did not return the persisted labels");
    });
    Test("set delete and clear messages acknowledge persisted results", [] {
        auto unrelated = SeedUnrelated();
        auto request = Request(L"set", 2);
        WithLabel(request, L"id", L"native");
        Reply(request, true);
        CheckLabels({{L"id", L"native"}});
        request = Request(L"set", 3);
        WithLabel(request, L"id", L"native edit");
        Reply(request, true);
        CheckLabels({{L"id", L"native edit"}});
        request = Request(L"set", 4);
        WithLabel(request, L"other", L"second");
        Reply(request, true);
        request = Request(L"set", 5);
        WithLabel(request, L"id", L"");
        Reply(request, true);
        CheckLabels({{L"other", L"second"}});
        Reply(Request(L"clear", 6), true);
        CheckLabels({});
        CheckUnrelated(unrelated);
    });
    for (auto operation : {Operation::SetString, Operation::SetInt, Operation::Delete}) {
        Test("storage failure replies are false and retries persist " +
             std::to_string(static_cast<int>(operation)), [operation] {
            auto request = Request(L"set", 9);
            WithLabel(request, L"id", L"label");
            if (operation == Operation::Delete) {
                Seed(0, L"id", L"label");
                WithLabel(request, L"id", L"");
            }
            storage.FailNext(operation, operation == Operation::SetInt ? CountKey() : SlotKey(0));
            Reply(request, false);
            CheckLabels(operation == Operation::Delete ? Labels{{L"id", L"label"}} : Labels{});
            Reply(request, true);
            CheckLabels(operation == Operation::Delete ? Labels{} : Labels{{L"id", L"label"}});
        });
    }
    Test("clear message reports a partial deletion failure and retries", [] {
        Seed(0, L"retry", L"kept");
        storage.FailNext(Operation::Delete, SlotKey(0));
        Reply(Request(L"clear"), false);
        CheckLabels({{L"retry", L"kept"}});
        Reply(Request(L"clear", 2), true);
        CheckLabels({});
    });
    std::vector<std::wstring> malformed{
        L"", L"{}", L"Winv-panel-tweaks.preview:{}", L" winv-panel-tweaks.preview:{}",
        L"other:winv-panel-tweaks.preview:{}", L"winv-panel-tweaks.preview:",
        L"winv-panel-tweaks.preview:{", L"winv-panel-tweaks.preview:[]",
        L"winv-panel-tweaks.preview:null", L"winv-panel-tweaks.preview:\"hello\"",
        L"winv-panel-tweaks.preview:{'session':'test-session','request':1,'op':'hello'}",
        L"winv-panel-tweaks.preview:{}"};
    for (size_t i = 0; i < malformed.size(); ++i)
        Test("prefix or malformed JSON ignored " + std::to_string(i),
             [message = malformed[i]] { Seed(0, L"keep", L"safe"); Ignored(message); });
    Test("unknown operation is ignored without touching storage", [] {
        Seed(0, L"keep", L"safe");
        Ignored(Message(Request(L"unknown")));
        Ignored(Message(Request(L"import")));
    });
    Test("message with another token is ignored", [] {
        Seed(0, L"keep", L"safe");
        auto request = Request(L"clear");
        request.Insert(L"token", wj::JsonValue::CreateStringValue(L"other-token"));
        Ignored(Message(request));
    });
    Test("messages are ignored before a script was injected", [] {
        Seed(0, L"keep", L"safe");
        g_previewToken.clear();
        Ignored(Message(Request(L"clear")));
    });
    for (auto field : {L"token", L"session", L"request", L"op", L"id", L"label"}) {
        Test("missing required message field ignored " + winrt::to_string(field), [field] {
            auto request = Request(L"set");
            WithLabel(request, L"id", L"label");
            request.Remove(field);
            Ignored(Message(request));
        });
        Test("wrong message field type ignored " + winrt::to_string(field), [field] {
            auto request = Request(L"set");
            WithLabel(request, L"id", L"label");
            request.Insert(field, wj::JsonValue::CreateBooleanValue(true));
            Ignored(Message(request));
        });
    }
    for (double serial : {0.0, -1.0, 1.5, static_cast<double>(INT_MAX) + 1, 1e100}) {
        Test("invalid request number ignored " + std::to_string(serial), [serial] {
            auto request = Request(L"clear");
            request.Insert(L"request", wj::JsonValue::CreateNumberValue(serial));
            Seed(0, L"keep", L"safe");
            Ignored(Message(request));
        });
    }
    std::vector<std::wstring> invalidSessions{L"", std::wstring(65, L's'), L"line\nbreak",
        L"carriage\rreturn", std::wstring(L"session\0suffix", 14)};
    for (size_t i = 0; i < invalidSessions.size(); ++i)
        Test("invalid session ignored " + std::to_string(i), [session = invalidSessions[i]] {
            Seed(0, L"keep", L"safe");
            Ignored(Message(Request(L"clear", 1, session)));
        });
    Test("maximum session length and request number are preserved in replies", [] {
        Reply(Request(L"hello", INT_MAX, std::wstring(64, L's')), true);
    });
    for (auto label : {std::wstring(161, L'l'), std::wstring(L"line\nbreak"),
                        std::wstring(L"label\0suffix", 12)}) {
        Test("invalid label receives negative JSON acknowledgement " +
             std::to_string(results.size()), [label] {
            Seed(0, L"id", L"old");
            auto request = Request(L"set");
            WithLabel(request, L"id", label);
            Reply(request, false);
            CheckLabels({{L"id", L"old"}});
        });
    }
    Test("4096-character notification accepted and 4097 rejected", [] {
        auto request = Request();
        request.Insert(L"padding", wj::JsonValue::CreateStringValue(L""));
        auto message = Message(request);
        Check(message.size() < 4096, "Test request unexpectedly exceeds the size cap");
        request.Insert(L"padding", wj::JsonValue::CreateStringValue(std::wstring(4096 - message.size(), L'x')));
        message = Message(request);
        Check(message.size() == 4096, "Test did not construct the exact message-size boundary");
        Check(!HandlePreviewStoreMessage(message).empty(), "Maximum-size valid notification ignored");
        Ignored(message + L" ");
    });
    Test("a fitted height reaches the log only with its sizes", [] {
        auto request = Request(L"height");
        request.Insert(L"height", wj::JsonValue::CreateNumberValue(435));
        std::wstring parts = L"title 32 rows 5 end 371.5 missing 0 hints 40 scroll 0 below 0 page 371";
        WithLabel(request, L"", parts);
        PanelReport report;
        HandlePreviewStoreMessage(Message(request), &report);
        Check(report.height == 435 && report.parts == parts, "A measured height was not taken");
        for (auto text : {L"title 32 clip secret", L"rows five", L"Title 32", L"title 32 rows",
                          L"hints 40 page 371 note 1"}) {
            WithLabel(request, L"", text);
            report = {};
            HandlePreviewStoreMessage(Message(request), &report);
            Check(report.height < 0 && report.parts.empty(), "A height with other text was taken");
        }
    });
    Test("the theme color for the title row is #rrggbb or rgba", [] {
        struct Case { PCWSTR text; bool ok; winrt::Windows::UI::Color color; };
        for (auto [text, ok, color] : {Case{L"#151926", true, {255, 0x15, 0x19, 0x26}},
                                       Case{L"rgba(21,25,38,0.86)", true, {219, 21, 25, 38}},
                                       Case{L"#15192", false, {}}, Case{L"#15192g", false, {}},
                                       Case{L"rgba(256,0,0,1)", false, {}},
                                       Case{L"rgba(1,2,3,1.5)", false, {}},
                                       Case{L"rgba(1,2,3,1) x", false, {}},
                                       Case{L"var(--system-accent-color)", false, {}}}) {
            auto request = Request(L"paint");
            WithLabel(request, L"plain|#f1f4f9|#a8b2c2|22|Clipboard|Win+V", text);
            PanelReport report;
            HandlePreviewStoreMessage(Message(request), &report);
            Check(report.color.has_value() == ok && (!ok || *report.color == color),
                  "A theme color was parsed wrongly");
            Check((report.title.text == L"Clipboard" && report.title.inset == 22) == ok, "The title did not come with its color");
        }
        auto request = Request(L"paint");
        WithLabel(request, L"plain|#f1f4f9|no color|22|Clipboard|Win+V", L"#151926");
        PanelReport report;
        HandlePreviewStoreMessage(Message(request), &report);
        Check(!report.color && !report.unpainted, "An invalid title was taken");
    });
    Test("high contrast gives the title row back only with an empty paint message", [] {
        struct Case { PCWSTR title; PCWSTR color; bool ok; };
        for (auto [title, color, ok] : {Case{L"", L"", true}, Case{L"", L"#e6effc", false},
                                        Case{L"plain|#0c0f14|#4f5969|22|Clipboard|Win+V", L"", false}}) {
            auto request = Request(L"paint");
            WithLabel(request, title, color);
            PanelReport report;
            HandlePreviewStoreMessage(Message(request), &report);
            Check(report.unpainted == ok && !report.color, "The title row was given back wrongly");
        }
    });
}
}  // namespace preview_test

int main(int argc, char** argv) {
    using namespace preview_test;
    if (argc > 2) return 2;
    try {
        winrt::init_apartment();
        struct Apartment { ~Apartment() { winrt::uninit_apartment(); } } apartment;
        PersistenceTests();
        FailureTests();
        ValidationTests();
        MessageTests();
        int passed = 0;
        wj::JsonArray tests;
        for (auto const& result : results) {
            passed += result.passed;
            wj::JsonObject test;
            test.Insert(L"name", wj::JsonValue::CreateStringValue(winrt::to_hstring(result.name)));
            test.Insert(L"passed", wj::JsonValue::CreateBooleanValue(result.passed));
            test.Insert(L"error", wj::JsonValue::CreateStringValue(winrt::to_hstring(result.error)));
            tests.Append(test);
            if (!result.passed) std::cerr << "FAIL " << result.name << ": " << result.error << '\n';
        }
        auto failed = static_cast<int>(results.size()) - passed;
        wj::JsonObject report;
        report.Insert(L"passed", wj::JsonValue::CreateNumberValue(passed));
        report.Insert(L"failed", wj::JsonValue::CreateNumberValue(failed ? 1 : 0));
        report.Insert(L"tests", tests);
        if (argc == 2) {
            std::ofstream output(argv[1], std::ios::binary);
            if (!output) throw std::runtime_error("Cannot create native preview test results");
            output << winrt::to_string(report.Stringify());
            if (!output) throw std::runtime_error("Cannot write native preview test results");
        }
        std::cout << "Native preview storage: " << passed << " passed, " << failed << " failed\n";
        return failed ? 1 : 0;
    } catch (winrt::hresult_error const& error) {
        std::cerr << winrt::to_string(error.message()) << '\n';
    } catch (std::exception const& error) {
        std::cerr << error.what() << '\n';
    }
    return 1;
}
