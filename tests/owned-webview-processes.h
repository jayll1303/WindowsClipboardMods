// Ends the process Windows starts for a test host's WebView and leaves running.
//
// WebViewControl runs a page in WWAHost.exe, which exits with the view or its
// caller, and starts one Win32WebViewHost.exe per caller, which stays behind
// after Close() and Terminate(). It puts a window inside the caller's own window,
// and only that identifies it: other programs' WebViews run in processes of the
// same name. The job ends it when its last handle closes, which Windows also
// does when the test host crashes or is stopped. (WWAHost.exe refuses the job.)
#pragma once
#include <windows.h>

class OwnedWebViewProcesses {
public:
    OwnedWebViewProcesses() : m_job(CreateJobObjectW(nullptr, nullptr)) {
        JOBOBJECT_EXTENDED_LIMIT_INFORMATION limits{};
        limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        SetInformationJobObject(m_job, JobObjectExtendedLimitInformation, &limits, sizeof(limits));
    }
    ~OwnedWebViewProcesses() { if (m_job) CloseHandle(m_job); }
    OwnedWebViewProcesses(OwnedWebViewProcesses const&) = delete;
    OwnedWebViewProcesses& operator=(OwnedWebViewProcesses const&) = delete;

    // Call once the view exists, and again before it closes.
    void Track(HWND ownWindow) {
        if (ownWindow) EnumChildWindows(ownWindow, Add, reinterpret_cast<LPARAM>(this));
    }
    DWORD Count() const {
        JOBOBJECT_BASIC_ACCOUNTING_INFORMATION info{};
        QueryInformationJobObject(m_job, JobObjectBasicAccountingInformation, &info, sizeof(info), nullptr);
        return info.ActiveProcesses;
    }
    void End() { TerminateJobObject(m_job, 0); }

private:
    static BOOL CALLBACK Add(HWND child, LPARAM self) {
        DWORD id = 0;
        GetWindowThreadProcessId(child, &id);
        if (!id || id == GetCurrentProcessId()) return TRUE;
        HANDLE job = reinterpret_cast<OwnedWebViewProcesses*>(self)->m_job;
        if (HANDLE process = OpenProcess(PROCESS_SET_QUOTA | PROCESS_TERMINATE | PROCESS_QUERY_LIMITED_INFORMATION, FALSE, id)) {
            BOOL known = FALSE;
            if (!IsProcessInJob(process, job, &known) || !known) AssignProcessToJobObject(job, process);
            CloseHandle(process);
        }
        return TRUE;
    }
    HANDLE m_job;
};
