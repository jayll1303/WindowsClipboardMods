---
title: "Win+V panel tweaks 1.3.0 release preparation"
date: 2026-12-05
summary: "Prepared the requested 1.3.0 release, restored released native guards, passed 319 checks, and compiled x86/x64/ARM64 DLLs; publication remains pending."
---

Historical work record; non-authoritative. Current source, product docs, and release records own the present behavior and status.

The user requested release after preview completion and explicitly selected **1.3.0**. Work is on `feat/pinned-clipboard-preview`, originally at `110f91a`. `mods/winv-panel-tweaks.wh.cpp` is version 1.3.0 with SHA256 `DB1FCE988F8789794BE7D4CF27823D8F6292266647AE241E2F4380B038BCC1CB`.

Pinned text labels are keyed by history ID and edited through a pencil control. Clear or an empty save removes a label; an eye toggle shows the original text. Paste retains the original content. Labels are cleaned up on unpin/deletion, with native delegation and menu layout integrated.

Review found that the preview branch lacked fixes from released Windhawk 1.2.0 (upstream PR #8189, merged December 2): browser main-process and opt-in initialization guards, disable-triggered unloading, and a persistence warning. Upstream helpers, the BOOL settings callback/reload behavior, and related docs/settings/image were restored. Final independent re-review found no blockers; all native C++ outside the page script exactly matches released 1.2.0. The docs audit was consistent, and a stale preview-cell comment was corrected.

Verification:

- Final-source `powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1`: **319 checks passed** (71 native settings, 130 scaling, 118 preview), zero failures/page errors, EdgeHTML 18.26200. Artifacts: `C:\Users\admin\AppData\Local\Temp\opencode\winv-scaling-8e75b73493bf4715b041d0d4e0668c6b`.
- Current upstream `.github/pr_validation.py` mod and PR-changelog validation: zero errors/review items using isolated Python 3.13.7; machine Python 3.11 cannot parse upstream type-alias syntax.
- Final 1.3.0 DLL compilation completed with exit 0 for x86/x64/ARM64 using upstream `scripts/compile_mod.py` and installed `C:\Program Files\Windhawk`. Outputs: `C:\Users\admin\AppData\Local\Temp\opencode\winv-release-preview\winv-1.3.0-{x86,x64,arm64}.dll`.

Synthetic tests do not exercise live TextInputHost, paste, or hosted storage. Delayed/missing delegation acknowledgements during immediate close/reopen remain an informational coverage gap, with no confirmed bug.

At verification time, submission and publication remain pending. The delivery path is a source-repository PR to `main` and fork branch `update-winv-panel-tweaks-1.3.0`, containing only `mods/winv-panel-tweaks.wh.cpp`, submitted to `ramensoftware/windhawk-mods` `main`. The upstream maintainer owns catalog acceptance and merge.
