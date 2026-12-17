# Clipboard themes

Status: Implementation verified on codex/clipboard-themes for 1.5.0. Windhawk publication requires upstream review.

- Keep Windows as the default. Add the [nine opt-in presets](../../docs/clipboard-themes.md) to the existing clipboard WebView and expose per-preset advanced controls. Leave the native history model and unrelated working changes alone.
- Verify layout, filtering, keyboard order, masked previews, editor actions, saving and cleanup with synthetic history. Check native storage boundaries, the script suite and Windows builds.
- Publish source and submit the single mod to Windhawk after review. Maintainers control catalog publication. Revert to Windows default to disable theming.

Verification passed for 16 Node, 83 settings, 87 storage, 19 bridge, 130 scaling and 143 preview checks. The upstream compiler built x86, x64 and ARM64. The PR validator accepted the changelog and extracted symbols. Live TextInputHost behavior remains unverified.
