param(
    [string]$Compiler = "$env:ProgramFiles\Windhawk\Compiler\bin\clang++.exe",
    [string]$Package = "$env:WINDIR\SystemApps\MicrosoftWindows.Client.CBS_cw5n1h2txyewy\WindowsInternal.ComposableShell.Experiences.SuggestionUIUndocked\app.appx",
    [string]$Source = (Join-Path $PSScriptRoot '..\mods\winv-panel-tweaks.wh.cpp'),
    # Render themes instead of testing, e.g. -Gallery command,command@150,command@50*200,command:light
    # :light or :dark picks Windows' mode.
    # Add +menu to show the labeled clip's menu, or +edit for its label editor.
    [string[]]$Gallery,
    [string]$GalleryOut,
    # Replay the owner's panel: Windows' page structure, the owner's settings
    # and the panel's sizing, framed with Windows' 32 DIP title row. 'new' is
    # this mod; 'old' frames -Source as the earlier release did (the WebView
    # centered where the title row was taken out, and the fit minus 32).
    [ValidateSet('new', 'old')][string]$Owner,
    # With -Owner: the theme, Windows' mode, and the settings: 'owner' is the
    # owner's, 'default' the mod's defaults and 'search' those with search on.
    [ValidateSet('command', 'compact', 'terminal', 'oled', 'paper', 'neo')][string]$OwnerTheme = 'command',
    [ValidateSet('owner', 'default', 'search')][string]$OwnerSetup = 'owner',
    [ValidateRange(50, 300)][int]$OwnerWidth = 100,
    [ValidateRange(50, 200)][int]$OwnerItemScale = 100,
    [switch]$OwnerLight,
    # Long paths, long code and an image without a file name instead of the samples.
    [switch]$OwnerLongClips
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
foreach ($file in @($Compiler, $Package, $Source)) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Required file not found: $file" }
}
$artifacts = Join-Path $env:LOCALAPPDATA ('Temp\opencode\winv-scaling-' + [guid]::NewGuid().ToString('N'))
$null = New-Item -ItemType Directory -Path $artifacts -Force
$utf8 = New-Object System.Text.UTF8Encoding($false)
$compilerFlags = @('-std=c++23', '-target', 'x86_64-w64-mingw32', '-static',
    '-DUNICODE', '-D_UNICODE', '-DWINVER=0x0A00', '-D_WIN32_WINNT=0x0A00',
    '-D_WIN32_IE=0x0A00', '-DNTDDI_VERSION=0x0A000008', '-D__USE_MINGW_ANSI_STDIO=0')

$resolvedSource = (Resolve-Path -LiteralPath $Source).Path.Replace('\', '/')
[IO.File]::WriteAllText((Join-Path $artifacts 'mod-under-test.h'), "#include `"$resolvedSource`"", $utf8)
# The title row code on real XAML, which needs the Windows version it was tested with.
function Build-TitleRowTest {
    $titleExe = Join-Path $artifacts 'title-row.exe'
    & $Compiler @compilerFlags -municode -I $artifacts (Join-Path $PSScriptRoot 'title-row.test.cpp') -o $titleExe `
        -lole32 -loleaut32 -lruntimeobject -lshcore -lshell32 -ladvapi32 -luser32
    if ($LASTEXITCODE -ne 0) { throw "Title row test compilation failed ($LASTEXITCODE)" }
    [IO.File]::WriteAllText("$titleExe.manifest", @'
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
<compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application>
<maxversiontested Id="10.0.22621.0"/><supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/>
</application></compatibility></assembly>
'@, $utf8)
    return $titleExe
}

# The owner panel needs only the page script, so it skips the native tests,
# which also lets it replay an earlier release's source.
if ($Owner) {
    $native = [pscustomobject]@{ configs = @() }
} else {
    # Exercise LoadSettings itself, then reuse its outputs in the render matrix.
    $settingsExe = Join-Path $artifacts 'scaling-settings.exe'
    $settingsResults = Join-Path $artifacts 'settings-results.json'
    & $Compiler @compilerFlags `
        -I $artifacts (Join-Path $PSScriptRoot 'scaling-settings.test.cpp') -o $settingsExe `
        -lole32 -loleaut32 -lruntimeobject -lshcore -lshell32 -ladvapi32
    if ($LASTEXITCODE -ne 0) { throw "Native settings test compilation failed ($LASTEXITCODE)" }
    & $settingsExe $settingsResults
    if ($LASTEXITCODE -ne 0) { throw "Native settings tests failed ($LASTEXITCODE). Artifacts: $artifacts" }
    $native = [IO.File]::ReadAllText($settingsResults) | ConvertFrom-Json
    foreach ($case in $native.configs) {
        $case.config = [regex]::Replace($case.config, '([,{])(\w+):', '$1"$2":') | ConvertFrom-Json
    }
    Write-Output "Native settings: $($native.passed) passed"

    # The keep-open option: selections, outside clicks and the page messages.
    $keepOpenExe = Join-Path $artifacts 'keep-open.exe'
    & $Compiler @compilerFlags `
        -I $artifacts (Join-Path $PSScriptRoot 'keep-open.test.cpp') -o $keepOpenExe `
        -lole32 -loleaut32 -lruntimeobject -lshcore -lshell32 -ladvapi32
    if ($LASTEXITCODE -ne 0) { throw "Keep-open test compilation failed ($LASTEXITCODE)" }
    & $keepOpenExe
    if ($LASTEXITCODE -ne 0) { throw "Keep-open tests failed ($LASTEXITCODE). Artifacts: $artifacts" }

    # Native label storage (fake Windhawk values) and the about:blank bridge.
    $storageExe = Join-Path $artifacts 'preview-storage.exe'
    & $Compiler @compilerFlags `
        -I $artifacts (Join-Path $PSScriptRoot 'preview-storage.test.cpp') -o $storageExe `
        -lole32 -loleaut32 -lruntimeobject -lshcore -lshell32 -ladvapi32
    if ($LASTEXITCODE -ne 0) { throw "Native preview storage test compilation failed ($LASTEXITCODE)" }
    & $storageExe (Join-Path $artifacts 'preview-storage-results.json') | Select-Object -Last 1
    if ($LASTEXITCODE -ne 0) { throw "Native preview storage tests failed ($LASTEXITCODE). Artifacts: $artifacts" }
    $bridgeExe = Join-Path $artifacts 'preview-bridge.exe'
    & $Compiler @compilerFlags -municode `
        (Join-Path $PSScriptRoot 'preview-bridge.test.cpp') -o $bridgeExe -lole32 -loleaut32 -lruntimeobject -luser32
    if ($LASTEXITCODE -ne 0) { throw "Preview bridge test compilation failed ($LASTEXITCODE)" }
    $bridge = & $bridgeExe (Join-Path $artifacts 'preview-bridge-results.json') | Select-Object -Last 1 | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0) { throw "Preview bridge tests failed ($LASTEXITCODE): $($bridge.error). Artifacts: $artifacts" }
    if (-not $Gallery) {
        & (Build-TitleRowTest)
        if ($LASTEXITCODE -ne 0) { throw "Title row tests failed ($LASTEXITCODE). Artifacts: $artifacts" }
    }
    Write-Output "Preview bridge: $($bridge.passed) passed, $($bridge.failed) failed"
}

# Read Microsoft's assets at test time; do not vendor Windows package contents.
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($Package)
function Read-PackageEntry([string]$Name) {
    $entry = $zip.GetEntry($Name)
    if (-not $entry) { throw "Required Windows package entry missing: $Name" }
    $reader = New-Object IO.StreamReader($entry.Open())
    try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
}
try {
    $css = Read-PackageEntry 'app/WindowsInternal.ComposableShell.Experiences.SuggestionUI.min.css'
    $windowsJs = Read-PackageEntry 'app/WindowsInternal.ComposableShell.Experiences.SuggestionUI.min.js'
    $knockout = Read-PackageEntry 'app/node_modules/knockout/build/output/knockout-latest.js'
} finally { $zip.Dispose() }

# Isolate the actual Windows provider, failing visibly if its packaging changes.
$providerStart = $windowsJs.IndexOf('class ViewDimensionsProvider{')
$providerEnd = $windowsJs.IndexOf(',function(e){e.Emoji="Emoji"', [Math]::Max(0, $providerStart))
if ($providerStart -lt 0 -or $providerEnd -lt 0) { throw 'Windows size-provider extraction needs updating for this package.' }
$provider = $windowsJs.Substring($providerStart, $providerEnd - $providerStart) + ';'

# Exercise the real final-item list-to-message transition, not a substitute
# items([]) deletion. The test supplies synthetic message/config dependencies.
$bindingStart = $windowsJs.IndexOf('updateViewListBinding(e,t,i,n,o){')
$bindingEnd = $windowsJs.IndexOf('updateViewListBindingWithoutLayoutManager(e,t,i){', [Math]::Max(0, $bindingStart))
$fullBindingEnd = $windowsJs.IndexOf('getDeferredItemsBindingPriority(e,t){', [Math]::Max(0, $bindingEnd))
$messageFactoryStart = $windowsJs.IndexOf('static createForMessageViewModel(e,t,i,n){')
$messageFactoryEnd = $windowsJs.IndexOf('static buildListId(e,t){', [Math]::Max(0, $messageFactoryStart))
if ($bindingStart -lt 0 -or $bindingEnd -lt 0 -or $fullBindingEnd -lt 0 -or
    $messageFactoryStart -lt 0 -or $messageFactoryEnd -lt 0 -or
    $windowsJs.IndexOf('e[e.ClipboardHistoryEmpty=2]="ClipboardHistoryEmpty"') -lt 0 -or
    $windowsJs.IndexOf('e[e.ClipboardHistory=7]="ClipboardHistory"') -lt 0) {
    throw 'Windows authoritative-empty binding extraction needs updating for this package.'
}
$nativeUpdateViewListBinding = 'function' + $windowsJs.Substring(
    $bindingStart + 'updateViewListBinding'.Length, $bindingEnd - $bindingStart - 'updateViewListBinding'.Length)
$nativeUpdateViewListBindingWithoutLayoutManager = 'function' + $windowsJs.Substring(
    $bindingEnd + 'updateViewListBindingWithoutLayoutManager'.Length,
    $fullBindingEnd - $bindingEnd - 'updateViewListBindingWithoutLayoutManager'.Length)
$nativeCreateMessageView = 'function' + $windowsJs.Substring(
    $messageFactoryStart + 'static createForMessageViewModel'.Length,
    $messageFactoryEnd - $messageFactoryStart - 'static createForMessageViewModel'.Length)

# Keep the native delegation state machine and keyboard dispatcher intact. Only
# their bridge/platform dependencies are synthetic in the browser fixture.
$delegationStart = $windowsJs.IndexOf('class DelegationModel{')
$delegationEnd = $windowsJs.IndexOf('class NavigationMenuItem{', [Math]::Max(0, $delegationStart))
$keyboardStart = $windowsJs.IndexOf('class KeyboardEventHandler{')
$keyboardEnd = $windowsJs.IndexOf('KeyboardEventHandler.overlapMarginRatio=', [Math]::Max(0, $keyboardStart))
if ($delegationStart -lt 0 -or $delegationEnd -lt 0 -or $keyboardStart -lt 0 -or $keyboardEnd -lt 0 -or
    $windowsJs.IndexOf('e[e.TextBoxFocusChange=7]="TextBoxFocusChange"') -lt 0 -or
    $windowsJs.IndexOf('this.isSearchBoxVisible()&&!s()') -lt 0) {
    throw 'Windows delegation/keyboard extraction needs updating for this package.'
}
$nativeDelegationModel = $windowsJs.Substring($delegationStart, $delegationEnd - $delegationStart)
$nativeKeyboardHandler = $windowsJs.Substring($keyboardStart, $windowsJs.IndexOf(';', $keyboardEnd) + 1 - $keyboardStart)

# How the page moves the focus between clips needs its scroll handler and offsets.
$domStart = $windowsJs.IndexOf('class r{static isHtmlLayoutDirectionType(')
$domEnd = $windowsJs.IndexOf('class a{constructor(e,t,i,n){this.width', [Math]::Max(0, $domStart))
$scrollStart = $windowsJs.IndexOf('class ScrollHandler{')
$scrollEnd = $windowsJs.IndexOf('class ClipboardHistoryItemsListClearAllAction{', [Math]::Max(0, $scrollStart))
if ($domStart -lt 0 -or $domEnd -lt 0 -or $scrollStart -lt 0 -or $scrollEnd -lt 0) {
    throw 'Windows scroll handler extraction needs updating for this package.'
}
$nativeDom = $windowsJs.Substring($domStart, $domEnd - $domStart)
$nativeScrollHandler = $windowsJs.Substring($scrollStart, $scrollEnd - $scrollStart)

# The class that starts the page's animations and waits for their ends, with the
# enumeration of their names in front of it.
$motionClass = $windowsJs.IndexOf('class AnimationManager{')
$motionStart = $windowsJs.LastIndexOf('!function(', [Math]::Max(0, $motionClass))
$motionEnd = $windowsJs.IndexOf('class TooltipViewModel{', [Math]::Max(0, $motionClass))
if ($motionClass -lt 0 -or $motionStart -lt 0 -or $motionEnd -lt 0) { throw 'Windows animation manager extraction needs updating for this package.' }
$nativeAnimationManager = 'var AnimationName;' + $windowsJs.Substring($motionStart, $motionEnd - $motionStart)

# Windows recognizes custom controls through its own clickable/focus marker,
# not through tabindex alone. Keep the installed focus predicate in the tests.
$clickableAttribute = [regex]::Match($windowsJs, 'CustomClickableAttribute="([^"]+)"')
$focusPredicate = [regex]::Match($windowsJs,
    'isElementValidFocusTarget(\(e\)\{return e instanceof HTMLElement[^}]+\})')
if (-not $clickableAttribute.Success -or -not $focusPredicate.Success) {
    throw 'Windows clickable/focus contract extraction needs updating for this package.'
}
$nativeFocusPredicate = 'function' + $focusPredicate.Groups[1].Value

# Native replacement records are not removals: applyDiff can notify deleted +
# added for one retained ClipboardHistoryItem. Reuse all of that native path.
$notifyReplacement = [regex]::Match($windowsJs,
    'static notifyReplacementInArrayToSubscribers(\(e,t,i,n\)\{.*?"arrayChange"\)\})')
$diffStart = $windowsJs.IndexOf('getDiff(e){if(e.datasource!==this.config.datasource')
$applyDiffStart = $windowsJs.IndexOf('applyDiff(e){', [Math]::Max(0, $diffStart))
$applyDiffEnd = $windowsJs.IndexOf('tryAdjustFocusAfterRemovingItem(e,t){', [Math]::Max(0, $applyDiffStart))
$historyItemStart = $windowsJs.IndexOf('class ClipboardHistoryItem extends')
$itemDiffStart = $windowsJs.IndexOf('isModifiedVersionOf(e){', [Math]::Max(0, $historyItemStart))
$itemDiffEnd = $windowsJs.IndexOf('getReportLabel(){', [Math]::Max(0, $itemDiffStart))
if (-not $notifyReplacement.Success -or $diffStart -lt 0 -or $applyDiffStart -lt 0 -or $applyDiffEnd -lt 0 -or
    $historyItemStart -lt 0 -or $itemDiffStart -lt 0 -or $itemDiffEnd -lt 0) {
    throw 'Windows retained-item replacement extraction needs updating for this package.'
}
$nativeNotifyReplacement = 'function' + $notifyReplacement.Groups[1].Value
$nativeGetDiff = 'function' + $windowsJs.Substring($diffStart + 'getDiff'.Length, $applyDiffStart - $diffStart - 'getDiff'.Length)
$nativeApplyDiff = 'function' + $windowsJs.Substring($applyDiffStart + 'applyDiff'.Length, $applyDiffEnd - $applyDiffStart - 'applyDiff'.Length)
$nativeHistoryItemDiffMethods = $windowsJs.Substring($itemDiffStart, $itemDiffEnd - $itemDiffStart)

# A clip's name for screen readers. Windows binds it to the row's aria-label.
$itemNameStart = $windowsJs.IndexOf('getAriaLabel(){', [Math]::Max(0, $historyItemStart))
$itemNameEnd = $windowsJs.IndexOf('onImageLoaded(){', [Math]::Max(0, $itemNameStart))
if ($itemNameStart -lt 0 -or $itemNameEnd -lt 0 -or $itemNameEnd -gt $itemDiffStart) {
    throw 'Windows clipboard item name extraction needs updating for this package.'
}
$nativeHistoryItemName = $windowsJs.Substring($itemNameStart, $itemNameEnd - $itemNameStart)

$sourceText = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Source))
$scriptMatch = [regex]::Match($sourceText, '(?s)kScriptTemplate\[\]\s*=\s*LR"JS\((.*?)\)JS";')
$restoreMatch = [regex]::Match($sourceText, '(?s)kRestorePageConfig\[\]\s*=\s*(.*?);')
$openMatch = [regex]::Match($sourceText, '(?s)PanelOpenScript\(bool pinnedOnly\) \{\s*return std::wstring\(LR"JS\((.*?)\)JS"\)')
if (-not $scriptMatch.Success -or -not $restoreMatch.Success -or -not $openMatch.Success) { throw 'Could not extract the production page script/config.' }
$restore = ([regex]::Matches($restoreMatch.Groups[1].Value, 'L"([^"]*)"') | ForEach-Object { $_.Groups[1].Value }) -join ''
$assets = @{ script = $scriptMatch.Groups[1].Value; panelOpen = $openMatch.Groups[1].Value; configs = $native.configs;
    nativeUpdateViewListBinding = $nativeUpdateViewListBinding; nativeCreateMessageView = $nativeCreateMessageView;
    nativeUpdateViewListBindingWithoutLayoutManager = $nativeUpdateViewListBindingWithoutLayoutManager;
    nativeDelegationModel = $nativeDelegationModel; nativeKeyboardHandler = $nativeKeyboardHandler;
    nativeDom = $nativeDom; nativeScrollHandler = $nativeScrollHandler;
    nativeAnimationManager = $nativeAnimationManager;
    nativeClickableAttribute = $clickableAttribute.Groups[1].Value; nativeFocusPredicate = $nativeFocusPredicate;
    nativeNotifyReplacement = $nativeNotifyReplacement; nativeGetDiff = $nativeGetDiff; nativeApplyDiff = $nativeApplyDiff;
    nativeHistoryItemDiffMethods = $nativeHistoryItemDiffMethods; nativeHistoryItemName = $nativeHistoryItemName }
# The C++ config is a JS object literal, so quote its property names for JSON.
$restoreJson = [regex]::Replace($restore, '([,{])(\w+):', '$1"$2":')
$assets.restore = $restoreJson | ConvertFrom-Json
$assetsJson = ($assets | ConvertTo-Json -Depth 10 -Compress).Replace('</script', '<\/script')
if ($Owner) {
    $galleryJs = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'theme-gallery.js'))
    $exe = Join-Path $artifacts 'scaling-webview-host.exe'
    & $Compiler @compilerFlags -municode `
        (Join-Path $PSScriptRoot 'scaling-webview-host.cpp') -o $exe -lole32 -loleaut32 -lruntimeobject -luser32
    if ($LASTEXITCODE -ne 0) { throw "Test host compilation failed ($LASTEXITCODE)" }
    if (-not $GalleryOut) { $GalleryOut = $artifacts }
    $null = New-Item -ItemType Directory -Path $GalleryOut -Force
    # The configuration from the owner's log, search off and three tabs hidden.
    $ownerConfig = [ordered]@{ hidden = @('gif', 'kaomoji', 'symbol'); keepScale = $true; contentWidth = 360; contentHeight = 368
        itemScale = 100; minItems = 1; maxItems = 5; minLines = 0; maxLines = 0; hideTabRow = $false; theme = $OwnerTheme
        pinnedView = $true; pinnedButton = $true; clipboardSearch = $false; quickPaste = $true }
    if ($OwnerSetup -ne 'owner') {
        $ownerConfig.hidden = @('gif', 'kaomoji')
        $ownerConfig.maxItems = 0
        $ownerConfig.keepScale = $false
        $ownerConfig.clipboardSearch = $OwnerSetup -eq 'search'
    }
    $ownerConfig.itemScale = $OwnerItemScale
    if ($OwnerWidth -ne 100) { $ownerConfig.keepScale = $true }
    $panelWidth = [int](360 * $OwnerWidth / 100)
    $tokens = if ($OwnerLight) {
        '--foreground-primary-rest-color:#1b1b1b;--foreground-secondary-rest-color:#5f5f5f;--history-card-item-background:#ffffff;--history-card-item-content-floating-background:#ffffff;--history-card-item-border-color:rgba(0,0,0,.06);--search-box-background:#ffffff;--system-accent-color:#005fb8;--text-on-accent-color:#ffffff'
    } else {
        '--foreground-primary-rest-color:#ffffff;--foreground-secondary-rest-color:#c5c5c5;--history-card-item-background:#2b2b2b;--history-card-item-content-floating-background:#2d2d2d;--history-card-item-border-color:rgba(255,255,255,.08);--search-box-background:#2d2d2d;--system-accent-color:#4cc2ff;--text-on-accent-color:#000000'
    }
    $settings = @{ theme = $OwnerTheme; owner = $Owner; config = $ownerConfig; tokens = $tokens; light = [bool]$OwnerLight; longClips = [bool]$OwnerLongClips; panelWidth = $panelWidth } | ConvertTo-Json -Compress -Depth 5
    $icon = "style=`"font-family:'Segoe Fluent Icons','Segoe MDL2 Assets'`""
    $page = @"
<!doctype html><html><head><meta charset="utf-8">
<style>$css</style>
<style id="viewmodel-css-variables"></style>
<style>html{font-size:16px}body{margin:0;overflow:hidden;font-family:Segoe UI,sans-serif;background:#202020;color:var(--foreground-primary-rest-color)}</style>
</head><body id="input-suggestion-ui-body" class="auto-hide-scrollbars">
<div id="content-root" class="content-root suggestion-ui-floating"><div class="expanded-view tooltip-base"><div class="expanded-view-top-and-content-container">
<div class="expanded-view-top-container" id="expanded-view-top-container"><div class="expanded-view-navigation">
<nav class="js-horizontal-mousewheel-scrollable js-scroll-root stretch-vertical-box-content navigation-menu-container paging-horizontal tooltip-scroll-area" id="navigation-menu-container">
<ul class="navigation-menu js-tabstop-container">
<li role="none"><div class="navigation-menu-item" id="navigation-menu-item-container-favorites"><span class="navigation-menu-item-text" $icon>&#xE728;</span></div></li>
<li role="none"><div class="navigation-menu-item" id="navigation-menu-item-container-emoji"><span class="navigation-menu-item-text" $icon>&#xE76E;</span></div></li>
<li role="none"><div class="navigation-menu-item navigation-menu-item-selected" id="navigation-menu-item-container-clipboard"><span class="navigation-menu-item-text navigation-menu-item-text-selected" $icon>&#xF0E3;</span><div class="navigation-menu-item-selected-container"><div class="navigation-menu-item-selected-highlight"></div></div></div></li>
</ul></nav></div></div>
<div id="expanded-view-content" class="expanded-view-content js-scroll-root tooltip-scroll-area">
<ul id="expanded-view-content-lists" class="expanded-view-content-lists"><li class="expanded-view-content-lists-item-container js-category-container">
<div class="category-header"><div class="category-header-container"><span class="category-header-text">Clipboard</span><div class="category-header-action"><button class="category-header-action-content js-exclude-default-focus js-exclude-up-down-focus" tabindex="0"><div class="category-header-action-content-text">Clear all</div></button></div></div></div>
<div class="expanded-view-content-lists-item js-tabstop-container"><div class="expanded-view-content-lists-item-font-size-container"><ul class="expanded-view-list clipboard-history-items-list"></ul></div></div>
</li></ul></div></div></div></div>
<script>$knockout</script>
<script>var OfficeOnlineMediaItem={stickerContainerSize:0}; $provider window.TestViewDimensionsProvider=ViewDimensionsProvider;</script>
<script>var scalingAssets=$assetsJson; window.__winvGallery=$settings;</script>
<script>$galleryJs</script>
</body></html>
"@
    $fixture = Join-Path $artifacts "owner-$Owner.html"
    $results = Join-Path $artifacts "owner-$Owner.json"
    $bitmap = Join-Path $artifacts "owner-$Owner.bmp"
    [IO.File]::WriteAllText($fixture, $page, $utf8)
    & $exe $fixture $results $bitmap $panelWidth 368 1.25
    if ($LASTEXITCODE -ne 0) { throw "Owner panel render failed ($LASTEXITCODE). Artifacts: $artifacts" }
    $report = [IO.File]::ReadAllText($results) | ConvertFrom-Json
    if ($report.PSObject.Properties['fatal']) { throw "Owner panel page failure: $($report.fatal)" }
    foreach ($pageError in @($report.preview.errors)) { Write-Output "PAGE ERROR: $pageError" }
    $o = $report.preview.owner
    Write-Output "Requested heights per open: $(($o.opens | ForEach-Object { $_ -join ' > ' }) -join ' | ')"
    Write-Output "WebView $($o.view), title row color '$($o.paint)', whole rows above the key hints $($o.whole)"
    Write-Output "Tabs end $($o.tabs), header $($o.header), first row $($o.firstRow), row step $($o.step), key hints $($o.hints)"
    Write-Output "Fit: $($o.parts)"
    # The panel as Windows frames the WebView: the 32 DIP title row above it,
    # painted when the page sent a color; the earlier release took the row
    # out, and the WebView kept its height, centered in the panel.
    Add-Type -AssemblyName System.Drawing
    $view = [Drawing.Image]::FromFile($bitmap)
    try {
        $scale = $view.Width / $panelWidth
        $panelHeight = [int][Math]::Round(($o.view + 32) * $scale)
        $frame = New-Object Drawing.Bitmap ([int]($panelWidth * $scale) + 2), ($panelHeight + 2)
        $g = [Drawing.Graphics]::FromImage($frame)
        $g.Clear([Drawing.Color]::FromArgb(0x41, 0x41, 0x41))
        $native = [Drawing.Color]::FromArgb(0x23, 0x23, 0x23)
        $band = $native
        $m = [regex]::Match($o.paint, '^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$', 'IgnoreCase')
        if ($m.Success) { $band = [Drawing.Color]::FromArgb([Convert]::ToInt32($m.Groups[1].Value, 16), [Convert]::ToInt32($m.Groups[2].Value, 16), [Convert]::ToInt32($m.Groups[3].Value, 16)) }
        $brush = New-Object Drawing.SolidBrush $(if ($Owner -eq 'old') { $native } else { $band })
        $g.FillRectangle($brush, 1, 1, [int]($panelWidth * $scale), $panelHeight)
        $top = if ($Owner -eq 'old') { [int](16 * $scale) } else { [int](32 * $scale) }
        $g.DrawImage($view, 1, 1 + $top, $view.Width, [int][Math]::Round($o.view * $scale))
        # A framed theme: the row as the mod draws it, on real XAML elements.
        if ($o.title) {
            $titleExe = Build-TitleRowTest
            $raw = Join-Path $artifacts 'title-row.raw'
            & $titleExe $raw $panelWidth $o.paint $o.title
            if ($LASTEXITCODE -ne 0) { throw "Title row render failed ($LASTEXITCODE). Artifacts: $artifacts" }
            $bytes = [IO.File]::ReadAllBytes($raw)
            $rowWidth = [BitConverter]::ToInt32($bytes, 0); $rowHeight = [BitConverter]::ToInt32($bytes, 4)
            $row = New-Object Drawing.Bitmap $rowWidth, $rowHeight, ([Drawing.Imaging.PixelFormat]::Format32bppPArgb)
            $lock = $row.LockBits((New-Object Drawing.Rectangle 0, 0, $rowWidth, $rowHeight), 'WriteOnly', $row.PixelFormat)
            [Runtime.InteropServices.Marshal]::Copy($bytes, 8, $lock.Scan0, $bytes.Length - 8)
            $row.UnlockBits($lock)
            $g.DrawImage($row, 1, 1, [int]($panelWidth * $scale), $top)
            $row.Dispose()
        }
        $g.Dispose()
        # The owner's Command panel keeps its short name.
        $name = "winv-owner-$Owner"
        if ($OwnerTheme -ne 'command') { $name += "-$OwnerTheme" }
        if ($OwnerSetup -ne 'owner') { $name += "-$OwnerSetup" }
        if ($OwnerWidth -ne 100) { $name += "-w$OwnerWidth" }
        if ($OwnerItemScale -ne 100) { $name += "-s$OwnerItemScale" }
        if ($OwnerLight) { $name += '-light' }
        if ($OwnerLongClips) { $name += '-long' }
        $out = Join-Path $GalleryOut "$name.png"
        $frame.Save($out, [Drawing.Imaging.ImageFormat]::Png)
        # Next to the concept, at the same height.
        $concept = [Drawing.Image]::FromFile((Join-Path $PSScriptRoot "..\docs\theme-concepts\$OwnerTheme.png"))
        try {
            # A panel shorter than the concept's square is shown beside it at full width.
            $conceptHeight = [Math]::Max($frame.Height, [int]($concept.Height * $frame.Width / $concept.Width))
            $conceptWidth = [int]($concept.Width * $conceptHeight / $concept.Height)
            $pair = New-Object Drawing.Bitmap ($frame.Width + 16 + $conceptWidth), $conceptHeight
            $g = [Drawing.Graphics]::FromImage($pair)
            $g.Clear([Drawing.Color]::White)
            $g.DrawImage($frame, 0, 0, $frame.Width, $frame.Height)
            $g.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $g.DrawImage($concept, $frame.Width + 16, 0, $conceptWidth, $conceptHeight)
            $g.Dispose()
            $pair.Save((Join-Path $GalleryOut "$name-vs-concept.png"), [Drawing.Imaging.ImageFormat]::Png)
            $pair.Dispose()
        } finally { $concept.Dispose() }
        $frame.Dispose()
        Write-Output "Rendered $out at scale $scale"
    } finally { $view.Dispose() }
    exit 0
}
if ($Gallery) {
    # One synthetic panel per theme, captured from the same EdgeHTML host.
    $galleryJs = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'theme-gallery.js'))
    $exe = Join-Path $artifacts 'scaling-webview-host.exe'
    & $Compiler @compilerFlags -municode `
        (Join-Path $PSScriptRoot 'scaling-webview-host.cpp') -o $exe -lole32 -loleaut32 -lruntimeobject -luser32
    if ($LASTEXITCODE -ne 0) { throw "Test host compilation failed ($LASTEXITCODE)" }
    if (-not $GalleryOut) { $GalleryOut = $artifacts }
    $null = New-Item -ItemType Directory -Path $GalleryOut -Force
    Add-Type -AssemblyName System.Drawing
    foreach ($entry in ($Gallery -split ',' | Where-Object { $_ })) {
        $match = [regex]::Match($entry, '^(\w+)(?:@(\d+))?(?:\*(\d+))?(?::(light|dark))?(?:\+(menu|edit))?$')
        if (-not $match.Success) { throw "Unknown gallery entry: $entry" }
        $theme = $match.Groups[1].Value
        $width = if ($match.Groups[2].Success) { [int]$match.Groups[2].Value } else { 100 }
        $itemScale = if ($match.Groups[3].Success) { [int]$match.Groups[3].Value } else { 100 }
        $light = $match.Groups[4].Value -eq 'light'
        $settings = @{ theme = $theme; width = 100; itemScale = $itemScale; light = $light; open = $match.Groups[5].Value } | ConvertTo-Json -Compress
        $panelWidth = [int](360 * $width / 100)
        $body = if ($light) { '#f3f3f3' } else { '#202020' }
        $tokens = if ($light) {
            '--foreground-primary-rest-color:#1b1b1b;--foreground-secondary-rest-color:#5f5f5f;--history-card-item-background:#ffffff;--history-card-item-content-floating-background:#ffffff;--history-card-item-border-color:rgba(0,0,0,.06);--search-box-background:#ffffff;--system-accent-color:#005fb8;--text-on-accent-color:#ffffff'
        } else {
            '--foreground-primary-rest-color:#ffffff;--foreground-secondary-rest-color:#c5c5c5;--history-card-item-background:#2b2b2b;--history-card-item-content-floating-background:#2d2d2d;--history-card-item-border-color:rgba(255,255,255,.08);--search-box-background:#2d2d2d;--system-accent-color:#4cc2ff;--text-on-accent-color:#000000'
        }
        $page = @"
<!doctype html><html><head><meta charset="utf-8">
<style>$css</style>
<style id="viewmodel-css-variables">:root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1;--total-width-pixels:${panelWidth}px;$tokens}</style>
<style>html{font-size:16px}body{margin:0;font-family:Segoe UI,sans-serif;background:$body;color:var(--foreground-primary-rest-color)}
#gallery-panel{position:relative;width:${panelWidth}px;height:440px;overflow:hidden;box-sizing:border-box}
#gallery-tabs{height:40px;display:flex;align-items:center;padding:0 14px;font:18px 'Segoe Fluent Icons','Segoe MDL2 Assets'}
#gallery-tabs span{margin-right:22px}.expanded-view-content{height:400px;box-sizing:border-box}</style>
</head><body>
<div id="navigation-menu-container"></div>
<div id="gallery-panel" class="suggestion-ui-floating">
<div id="gallery-tabs" class="expanded-view-navigation"><span>&#xE728;</span><span>&#xE76E;</span><span>&#xED58;</span><span>&#xF0E3;</span></div>
<div class="expanded-view-content js-scroll-root vertical-scrollable paging-vertical">
<div class="expanded-view-content-lists"><div>
<div class="category-header"><div class="category-header-container"><span class="category-header-text">Clipboard</span><div class="category-header-action"><button class="category-header-action-content js-exclude-default-focus js-exclude-up-down-focus" tabindex="0"><div class="category-header-action-content-text">Clear all</div></button></div></div></div>
<div class="expanded-view-content-lists-item js-tabstop-container"><div class="expanded-view-content-lists-item-font-size-container"><ul class="expanded-view-list clipboard-history-items-list"></ul></div></div></div></div>
</div></div>
<script>$knockout</script>
<script>var scalingAssets=$assetsJson; window.__winvGallery=$settings; window.__winvGallery.width=100;</script>
<script>$galleryJs</script>
</body></html>
"@
        $fixture = Join-Path $artifacts "gallery-$theme.html"
        $results = Join-Path $artifacts "gallery-$theme.json"
        $bitmap = Join-Path $artifacts "gallery-$theme.bmp"
        [IO.File]::WriteAllText($fixture, $page, $utf8)
        & $exe $fixture $results $bitmap $panelWidth 440
        if ($LASTEXITCODE -ne 0) { throw "Gallery render failed for $entry ($LASTEXITCODE). Artifacts: $artifacts" }
        $report = [IO.File]::ReadAllText($results) | ConvertFrom-Json
        if ($report.PSObject.Properties['fatal']) { throw "Gallery page failure for ${entry}: $($report.fatal)" }
        foreach ($pageError in @($report.preview.errors)) { Write-Output "PAGE ERROR ${entry}: $pageError" }
        if ($env:WINV_GALLERY_DEBUG) { $report.preview.layout | ForEach-Object { Write-Output "  $_" } }
        foreach ($issue in @($report.preview.contrast)) { if ($issue) { Write-Output "LOW CONTRAST ${entry}: $issue" } }
        $rect = $report.preview.rect
        $image = [Drawing.Image]::FromFile($bitmap)
        try {
            $scale = $image.Width / $panelWidth
            $crop = New-Object Drawing.Rectangle ([int]($rect.x * $scale)), ([int]($rect.y * $scale)), ([int]($rect.width * $scale)), ([int]($rect.height * $scale))
            $target = New-Object Drawing.Bitmap $crop.Width, $crop.Height
            $graphics = [Drawing.Graphics]::FromImage($target)
            $graphics.DrawImage($image, (New-Object Drawing.Rectangle 0, 0, $crop.Width, $crop.Height), $crop, [Drawing.GraphicsUnit]::Pixel)
            $graphics.Dispose()
            $name = $entry -replace '[@*:+]', '-'
            $target.Save((Join-Path $GalleryOut "winv-theme-$name.png"), [Drawing.Imaging.ImageFormat]::Png)
            $target.Dispose()
        } finally { $image.Dispose() }
        Write-Output "Rendered $entry"
    }
    Write-Output "Gallery: $GalleryOut"
    exit 0
}

$testJs = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'scaling.test.js'))
$previewTestJs = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'preview.test.js'))

$html = @"
<!doctype html><html><head><meta charset="utf-8">
<style>$css</style>
<style id="viewmodel-css-variables">:root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1}</style>
<style>html{font-size:16px}body{margin:24px;font-family:Segoe UI,sans-serif;background:white;color:#222}
#panel{padding:0}.clipboard-history-items-list{width:100%}
#header{font-size:14px}#emoji{margin-top:16px}</style>
</head><body>
<h2 id="summary">Win+V scaling tests</h2>
<div id="navigation-row" class="expanded-view-navigation"><div id="navigation-menu-container"></div><div style="height:40px">Tabs</div></div>
<div id="panel" class="suggestion-ui-floating">
<div id="header" class="category-header-text"><span id="header-sample">Clipboard</span> (synthetic test data)</div>
<ul class="expanded-view-list clipboard-history-items-list">
<li id="card" class="expanded-view-list-item clipboard-history-items-list-item" ux-test-class="expanded-view-list-item" tabindex="0">
<div class="clipboard-history-items-list-item-content">
<div id="text" class="clipboard-history-items-list-item-text"><span><span id="text-sample">M</span><br><span id="text-second">M</span><br>Test clipboard item, with enough text to exercise line wrapping and card layout.</span></div>
<ul class="clipboard-history-items-list-item-actions-primary-view">
<li><button id="more-button" class="clipboard-history-items-list-item-action"><span id="more" class="clipboard-history-items-list-item-action-icon">...</span></button></li>
</ul></div>
<ul class="clipboard-history-items-list-item-actions-secondary-view" style="--secondary-view-item-count:2">
<li class="clipboard-history-items-list-item-action"><span id="paste" class="clipboard-history-items-list-item-action-icon">Paste as Text</span></li>
<li class="clipboard-history-items-list-item-action"><span class="clipboard-history-items-list-item-action-icon">Delete</span></li>
</ul></li></ul></div>
<div class="expanded-view-content-lists"><div id="emoji" class="expanded-view-content-lists-item-font-size-container-emoji"><span id="emoji-sample">Emoji</span> reference</div></div>
<script>$knockout</script>
<script>var OfficeOnlineMediaItem={stickerContainerSize:0}; $provider window.TestViewDimensionsProvider=ViewDimensionsProvider;</script>
<script>var scalingAssets=$assetsJson; window.__winvTestOnly=/*only*/''; window.__winvTestSkip=/*skip*/''; window.__winvTestFull=$(if ($env:WINV_TEST_FULL) { 'true' } else { 'false' });</script>
<script>$testJs</script>
<script>$previewTestJs</script>
</body></html>
"@
$results = Join-Path $artifacts 'results.json'
$preview = Join-Path $artifacts 'preview.bmp'
$exe = Join-Path $artifacts 'scaling-webview-host.exe'
& $Compiler @compilerFlags -municode `
    (Join-Path $PSScriptRoot 'scaling-webview-host.cpp') -o $exe -lole32 -loleaut32 -lruntimeobject -luser32
if ($LASTEXITCODE -ne 0) { throw "Test host compilation failed ($LASTEXITCODE)" }
# The scenarios mostly wait for timers and frames, so several hosts share them,
# four at a time: more would slow each other past the host's time limit. The
# motion cases sample every frame, so their host runs before the others.
$sweep = 'keeps the label editor and its draft while Tab'
$table = 'the mask of a clip comes off only once'
$first = '^(Command|Compact|Terminal) '
$newer = '^(OLED|Paper|Neo Brutalism) '
$contract = '^Setting contract, (Windows default|command|compact|terminal): '
$contractNewer = '^Setting contract, (?!Windows default|command|compact|terminal)'
$shards = @(if ($env:WINV_TEST_ONLY) { , @([string]$env:WINV_TEST_ONLY, '') } else {
    @('^Motion, ', ''), @('', "$sweep|$first|$newer|^Setting contract, |^Motion, "),
    @('^Command ', $sweep), @('^(Compact|Terminal) ', $sweep), @($newer, $sweep),
    @($contract, $table), @($contractNewer, $table), @("$contract$table", ''), @("$contractNewer.*$table", ''),
    @("$first$sweep.* 180 px", ''), @("$first$sweep.* 360 px", ''), @("$newer$sweep.* 180 px", ''), @("$newer$sweep.* 360 px", '')
})
$running = @()
$hosts = for ($i = 0; $i -lt $shards.Count; $i++) {
    while (@($running | Where-Object { -not $_.HasExited }).Count -ge $(if ($i -eq 1) { 1 } else { 4 })) { Start-Sleep -Milliseconds 500 }
    $fixture = Join-Path $artifacts "fixture-$i.html"
    $page = $html.Replace("/*only*/''", (ConvertTo-Json $shards[$i][0])).Replace("/*skip*/''", (ConvertTo-Json $shards[$i][1]))
    [IO.File]::WriteAllText($fixture, $page, $utf8)
    $bitmap = if ($i -eq 0) { $preview } else { Join-Path $artifacts "preview-$i.bmp" }
    $process = Start-Process -FilePath $exe -NoNewWindow -PassThru -ArgumentList @("`"$fixture`"", "`"$(Join-Path $artifacts "results-$i.json")`"", "`"$bitmap`"")
    $null = $process.Handle # Keeps the exit code readable.
    $running += $process
    $process
}
$hosts | Wait-Process
foreach ($process in $hosts) {
    if ($process.ExitCode -ne 0) { throw "EdgeHTML tests could not run ($($process.ExitCode)). Artifacts: $artifacts" }
}
Add-Type -AssemblyName System.Drawing
$image = [Drawing.Image]::FromFile($preview)
try { $image.Save((Join-Path $artifacts 'preview.png'), [Drawing.Imaging.ImageFormat]::Png) }
finally { $image.Dispose() }
# Every host runs the scaling tests; the first one's are reported.
$report = $null
for ($i = 0; $i -lt $shards.Count; $i++) {
    $part = [IO.File]::ReadAllText((Join-Path $artifacts "results-$i.json")) | ConvertFrom-Json
    if ($part.PSObject.Properties['fatal']) {
        throw "EdgeHTML page failure: $($part.fatal). Artifacts: $artifacts"
    }
    if (-not $report) { $report = $part; continue }
    foreach ($list in 'tests', 'errors', 'samples') {
        $report.preview.$list = @($report.preview.$list) + @($part.preview.$list)
    }
    $report.preview.passed += $part.preview.passed
    $report.preview.failed += $part.preview.failed
}
[IO.File]::WriteAllText($results, ($report | ConvertTo-Json -Depth 10), $utf8)
Write-Output "Engine: $($report.scaling.engine)"
Write-Output "Scaling: $($report.scaling.passed) passed, $($report.scaling.failed) failed"
Write-Output "Preview: $($report.preview.passed) passed, $($report.preview.failed) failed"
Write-Output "Results: $(($report.scaling.passed + $report.preview.passed)) passed, $(($report.scaling.failed + $report.preview.failed)) failed"
foreach ($failure in @($report.scaling.tests + $report.preview.tests | Where-Object { -not $_.passed })) {
    Write-Output "FAIL $($failure.name): $($failure.error)"
}
foreach ($pageError in @($report.scaling.errors) + @($report.preview.errors)) {
    Write-Output "PAGE ERROR: $pageError"
}
$report.scaling.samples | Format-Table scaleContent,itemScale,cardWidth,cardHeight,textGlyphHeight -AutoSize
Write-Output "Artifacts: $artifacts"
if (($report.scaling.failed + $report.preview.failed) -gt 0 -or
    @($report.scaling.errors).Count -gt 0 -or @($report.preview.errors).Count -gt 0) { exit 1 }
