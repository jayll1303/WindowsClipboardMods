# Pinned clipboard preview verification

## Authorized scope

Issue [#4](https://github.com/jayll1303/WindowsClipboardMods/issues/4) defines a
local implementation and review using synthetic data. Do not read or alter the
user's clipboard, push, open a PR, merge, or publish upstream. Preview labels
are display metadata; they do not protect clipboard data from Windows or other
applications.

## Integrated verification

On 2026-12-03, the orchestrator ran:

```powershell
ak host gate -- powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-scaling-tests.ps1
```

| Suite | Passed | Failed |
| --- | ---: | ---: |
| Native production settings | 71 | 0 |
| Production script scaling in EdgeHTML | 130 | 0 |
| Asynchronous preview and native host contracts | 101 | 0 |
| Total | 302 | 0 |

Engine: Windows WebView / EdgeHTML 18.26200, Windows 11 build 26200.
Both browser suites reported no page errors. `git diff --check` passed.

| Acceptance criterion | Evidence | Limit |
| --- | --- | --- |
| Set, edit, clear from the pinned item's menu | `tests/preview.test.js` executes the production script with installed delegation/keyboard classes and synthetic key/text notifications | Live TextInputHost interaction is unverified |
| Preview belongs to the exact history item | Duplicate text IDs receive independent labels; storage key assertions use the ID | Synthetic history IDs |
| Unpin/delete removes metadata and restores the row | Unpin, Knockout `arrayChange` deletion and installed final-item list-to-message transition cases | Native Windows event delivery is unverified |
| Selection preserves the original item and text | Original DOM text and model label remain; synthetic row callback selects the original ID | No live paste was performed |
| Persistence across panel reinstall | Closing/reopening with the same synthetic history ID reloads fake storage; transient/full-list replacements retain metadata | Actual hosted WebView storage across panel recreation is unverified |
| Regression coverage and privacy documentation | 71 native settings and 130 scaling checks; mod README and `tests/README.md` explain display-only masking | No native hooks were installed by tests |

## Independent review

The first fresh read-only review found five blockers:

1. On an unlabeled row, the mutation observer's next pass removes the newly
   opened editor before a user can enter a label.
2. The floating action-menu layout displaces the content containing the editor,
   clipping the input and buttons.
3. Deleting the final history item replaces the list with a message view rather
   than emptying the old `items`, leaving the saved label behind.
4. Disabling removes the custom menu action without restoring the native action
   count used for geometry.
5. Enter in the editor saves even when Cancel or Clear is focused.

The orchestrator corroborated the editor, keydown and teardown paths in the
production script, and inspected the installed package's `flex:1 0 100%` content
layout and `updateViewListBinding` message-view replacement. The existing 207
checks do not certify these cases.

Fixes have been integrated from the isolated worktree. The orchestrator reran
the same gated command against the integrated checkout: **71 settings, 130
scaling and 19 asynchronous preview checks passed (220 total, zero failures or
page errors)**. A further diagnostic ran the same 19 preview scenarios with
`itemScale=50` and passed all 19 without page errors. File hashes confirmed that
all five integrated implementation/test files match the fix worktree.

The floating editor sample measured a 79.73-DIP row, a 349.82-DIP input and four
visible controls (input, Clear, Save and Cancel). Assertions check containment
within the row and hit testing as well as menu displacement.

The second fresh independent review found three remaining native-host blockers:

1. Focusing an HTML input does not establish native text delegation. The host
   stays in HTML-operation mode and requests collapse for ordinary letter keys.
   Assigning `input.value` in the fixture bypasses that contract.
2. The native host emits untrusted keyboard events. Stopping propagation and
   relying on browser default Tab/button Enter leaves controls inaccessible;
   manually focusing and clicking them in the tests hides the defect.
3. At item scale 200%, the added fixed-width menu slot clips a native action
   outside the row. Testing editor visibility alone misses menu action access.

The orchestrator corroborated the installed `DelegationModel.onKeyNotified`,
document keyboard handler and `--secondary-view-width` CSS. The fixes now use
host text delegation, explicit keyboard handling and constrained menu layout
with corresponding synthetic native-contract coverage. The orchestrator reran
the gated command against the integrated files: **71 settings + 130 scaling +
80 preview checks passed, 281 total, zero failures or page errors**. The 80
preview cases retain 19 lifecycle cases, add 16 host/keyboard/teardown cases, and
test 45 menu/editor geometry combinations (three panel widths, five item scales,
and two/three/four native actions).

The third fresh independent review found two remaining blockers: the native
textbox keeps its initial rectangle when scrolling/filtering moves the row,
and the `arrayChange` subscriber clears metadata for paired replacement
notifications even when the exact ID remains in the list. The orchestrator
checked installed `configureDelegationTextBox` and
`notifyReplacementInArrayToSubscribers` / `applyDiff` paths. Fixes and regressions
for native rectangle movement and actual installed replacement notifications
have been integrated. The orchestrator reran the gated suite on the integrated
checkout: **71 settings + 130 scaling + 89 preview checks passed (290 total,
zero failures or page errors)**. Evidence includes:

- Real ancestor and document scrolling moved the textbox from top 361.89 to
  326.89 DIP; the native bridge box closed and saved metadata remained.
- Pinned filtering moved the row from top 342.49 to 258.67 DIP; the native box
  closed and saved metadata remained.
- Installed replacement methods emitted `deleted`/`added` for the same retained
  object; Knockout recreated the row while preserving the editor node, focused
  control, draft and metadata through a failed unpin.

The fourth fresh independent review has completed. Its result was recovered
from the completed `Review movement replacement fixes` reviewer session on
2026-12-03. It found two P2 blockers at that reviewed revision:

- Native `updateViewListBindingWithoutLayoutManager` replaces all `viewLists`
  when `getDiff` cannot handle a combined deletion/addition. The old `items`
  array emits no deletion, leaving the removed ID's cached/stored label behind.
- A new `ClipboardHistoryItem` starts at `previewType=0`. Reattachment and row
  synchronization reject that partial state and close the retained ID's editor.
  The previous fixture shared the old initialized observable, hiding the path.

Both fixes are now integrated. The new regressions first failed on the prior
production implementation: complete replacement retained deleted metadata, and
both array/full-list replacements discarded the editor during independent
preview initialization. An initial fixture adapter also suppressed the installed
paired array notification; retaining native `items` binding under a `with`
context fixed that fixture regression and preserved the earlier coverage.

The continuation's final gated run passed **71 settings + 130 scaling + 101
preview checks (302 total, zero failures or page errors)**. The 12 new cases
cover installed full-list replacement cleanup, five partial snapshot guards,
two independent `previewType=0 -> 2` editor lifecycles, and four eventual
non-text/unpin/movement outcomes. The final fresh independent read-only review
reports **no unresolved blockers within the inspected synthetic scope**. It
reviewed all 101 preview scenarios and cross-checked installed list, item
initialization, delegation, keyboard and layout code, then read the completed
302-pass artifacts. It ran no builds/tests and edited no files. Live host
integration remains outside this synthetic-only run.

Final artifacts: `%LOCALAPPDATA%\Temp\opencode\winv-scaling-850ba2d82c1641f6a8971150e2b0f4da`.
The captured production script and preview tests exactly match the working tree.
JavaScript syntax and plan-format validation pass. The test host has exited.

The final review is recorded in [final-review.md](./final-review.md). All three
local plan phases are complete. GitHub issue #4 remains OPEN / `in review` for
delivery; this continuation has not posted a remote update or closed the issue.

## Implementation decisions

- Remove a custom display label separately from dismissing its editor, so an
  ordinary observer pass does not interrupt typing.
- Anchor the editor to the history row, above the displaced content pane, to
  keep native menu layout and original selection behavior intact.
- Observe the installed expanded view's authoritative clipboard-empty result
  (`datasource=7`, `resultStatus=2`) to clear preview metadata after final-item
  deletion. Preserve metadata through transient empty lists and unrelated or
  disabled-history messages. Delete only keys with the mod's preview prefix.
- Save and restore the native inline action-count value and priority, including
  the absence of an inline override. Reflow native and custom menu cells inside
  the card rather than extending fixed action slots beyond its edge.
- Follow the installed native text-delegation target and
  `TextBoxFocusChange=7` contract. Temporarily enable its required search-box
  availability gate and restore the previous target, gate and keyboard state on
  teardown.
- Explicitly navigate Tab/Shift+Tab and activate the focused control on Enter;
  native host events have no browser default activation. Preserve composition
  handling and consume the Escape key release after closing the editor.
- Close the editor if its native textbox rectangle changes after scrolling or
  filtering; discard only the unsaved draft and preserve the saved label.
  Capture scroll events and check animation frames while an editor is active;
  remove listeners and cancel the frame on every close path.
- Treat an `arrayChange` deletion as removal only when the exact ID is absent
  from the current array. Preserve and reattach the same editor/input to a
  Knockout replacement row for a retained ID, retaining its draft and focused
  control; actual unpin/removal still clears metadata.
- Reconcile cached/stored IDs against a complete, populated native clipboard
  snapshot when `viewLists` is replaced. Require matching `itemsToBind`, no
  deferred/incremental loading, no category subset and no truncated item count.
  Empty/partial reloads do not prove removal, and unrelated storage is preserved.
- Retain a same-ID editor through independent `previewType=0` initialization.
  Once initialized, validate text eligibility and native rectangle alignment;
  final non-text/unpinned items clear metadata, while movement preserves the
  saved label and cancels the draft. Bind the replacement list before reattaching.
- Await the preview suite's promise in the native test host, bounded by its
  90-second suite timeout and 30-second individual operation timeouts. Tests use
  real observer/timer turns, the installed list-to-message transition and
  message factory, and installed delegation/keyboard classes with synthetic
  platform dependencies and notifications.

## Resource ownership

Verification commands ran compiler/test sequences serially; each synthetic
WebView host exited after writing results. No server or watcher was started.
Earlier sessions created isolated preview/fix worktrees; this continuation has
created none and retains those existing worktrees to preserve their uncommitted
work. No clipboard operation, commit, push, PR, merge or publication was performed.
