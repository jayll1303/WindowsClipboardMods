---
title: "Move pinned preview labels to Windhawk storage"
status: in-progress
branch: feat/pinned-clipboard-preview
created: 2026-12-05
---

Reviewer feedback: https://github.com/ramensoftware/windhawk-mods/pull/8367#issuecomment-7436928942

Keep persistent, per-history-ID labels while moving ownership out of TextInputHost DOM storage. Use a bounded, mod-specific native bridge, acknowledge writes before closing the editor, and migrate only this mod's old storage keys after successful native persistence. Preserve native actions and original paste behavior. The user will perform live Win+V acceptance testing after this change.

- [x] Implement native storage, serialization, and WebView bridge lifecycle.
- [x] Replace page storage, migrate old labels, and handle failed writes visibly.
- [x] Verify native storage/failure cases and real EdgeHTML notification delivery with synthetic data; run existing regression suites and build architectures.
- [ ] Complete independent review, update documentation and PRs, and provide live test steps. Docs updated; live Win+V test pending.

Optional reviewer feature suggestions (preview opt-out, delegation redesign, unrelated cleanup) are outside this fix.

## Verification 2026-12-05

`tests/run-scaling-tests.ps1` now also builds and runs the storage and bridge
tests: native settings 71, storage 84, bridge 19, scaling 130, preview 133, no
failures. The storage run found that an empty import deleted a newer native
label; imports now never replace or remove a stored label.

Reviewer optional items also addressed: the four dead-code items, and a bulk
emptied `items` array is no longer treated as deletion (red/green checked).
Left as is: preview opt-out setting, re-indentation, README screenshot, and the
`resultStatus === 2` check (Windows' own empty-history enum on build 26200).
