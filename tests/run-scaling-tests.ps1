param(
    [string]$Compiler = "$env:ProgramFiles\Windhawk\Compiler\bin\clang++.exe",
    [string]$Package = "$env:WINDIR\SystemApps\MicrosoftWindows.Client.CBS_cw5n1h2txyewy\WindowsInternal.ComposableShell.Experiences.SuggestionUIUndocked\app.appx",
    [string]$Source = (Join-Path $PSScriptRoot '..\mods\winv-panel-tweaks.wh.cpp')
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

# Exercise LoadSettings itself, then reuse its outputs in the render matrix.
$resolvedSource = (Resolve-Path -LiteralPath $Source).Path.Replace('\', '/')
[IO.File]::WriteAllText((Join-Path $artifacts 'mod-under-test.h'), "#include `"$resolvedSource`"", $utf8)
$settingsExe = Join-Path $artifacts 'scaling-settings.exe'
$settingsResults = Join-Path $artifacts 'settings-results.json'
& $Compiler @compilerFlags `
    -I $artifacts (Join-Path $PSScriptRoot 'scaling-settings.test.cpp') -o $settingsExe `
    -lole32 -loleaut32 -lruntimeobject -lshcore -lshell32
if ($LASTEXITCODE -ne 0) { throw "Native settings test compilation failed ($LASTEXITCODE)" }
& $settingsExe $settingsResults
if ($LASTEXITCODE -ne 0) { throw "Native settings tests failed ($LASTEXITCODE). Artifacts: $artifacts" }
$native = [IO.File]::ReadAllText($settingsResults) | ConvertFrom-Json
foreach ($case in $native.configs) {
    $case.config = [regex]::Replace($case.config, '([,{])(\w+):', '$1"$2":') | ConvertFrom-Json
}
Write-Output "Native settings: $($native.passed) passed"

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

$sourceText = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $Source))
$scriptMatch = [regex]::Match($sourceText, '(?s)kScriptTemplate\[\]\s*=\s*LR"JS\((.*?)\)JS";')
$restoreMatch = [regex]::Match($sourceText, '(?s)kRestorePageConfig\[\]\s*=\s*(.*?);')
if (-not $scriptMatch.Success -or -not $restoreMatch.Success) { throw 'Could not extract the production page script/config.' }
$restore = ([regex]::Matches($restoreMatch.Groups[1].Value, 'L"([^"]*)"') | ForEach-Object { $_.Groups[1].Value }) -join ''
$assets = @{ script = $scriptMatch.Groups[1].Value; configs = $native.configs }
# The C++ config is a JS object literal, so quote its property names for JSON.
$restoreJson = [regex]::Replace($restore, '([,{])(\w+):', '$1"$2":')
$assets.restore = $restoreJson | ConvertFrom-Json
$assetsJson = ($assets | ConvertTo-Json -Depth 10 -Compress).Replace('</script', '<\/script')
$testJs = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'scaling.test.js'))

$html = @"
<!doctype html><html><head><meta charset="utf-8">
<style>$css</style>
<style id="viewmodel-css-variables">:root{--expanded-view-scale-ratio:1;--debug-text-scale-factor:1}</style>
<style>html{font-size:16px}body{margin:24px;font-family:Segoe UI,sans-serif;background:white;color:#222}
#panel{padding:0}.clipboard-history-items-list{width:100%}
#header{font-size:14px}#emoji{margin-top:16px}</style>
</head><body>
<h2 id="summary">Win+V scaling tests</h2>
<div id="navigation-menu-container"></div>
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
<script>var scalingAssets=$assetsJson;</script>
<script>$testJs</script>
</body></html>
"@
$fixture = Join-Path $artifacts 'fixture.html'
$results = Join-Path $artifacts 'results.json'
$preview = Join-Path $artifacts 'preview.bmp'
$exe = Join-Path $artifacts 'scaling-webview-host.exe'
[IO.File]::WriteAllText($fixture, $html, $utf8)

& $Compiler @compilerFlags -municode `
    (Join-Path $PSScriptRoot 'scaling-webview-host.cpp') -o $exe -lole32 -loleaut32 -lruntimeobject -luser32
if ($LASTEXITCODE -ne 0) { throw "Test host compilation failed ($LASTEXITCODE)" }
& $exe $fixture $results $preview
if ($LASTEXITCODE -ne 0) { throw "EdgeHTML tests could not run ($LASTEXITCODE). Artifacts: $artifacts" }
Add-Type -AssemblyName System.Drawing
$image = [Drawing.Image]::FromFile($preview)
try { $image.Save((Join-Path $artifacts 'preview.png'), [Drawing.Imaging.ImageFormat]::Png) }
finally { $image.Dispose() }
$report = [IO.File]::ReadAllText($results) | ConvertFrom-Json
Write-Output "Engine: $($report.engine)"
Write-Output "Results: $($report.passed) passed, $($report.failed) failed"
foreach ($failure in @($report.tests | Where-Object { -not $_.passed })) {
    Write-Output "FAIL $($failure.name): $($failure.error)"
}
$report.samples | Format-Table scaleContent,itemScale,cardWidth,cardHeight,textGlyphHeight -AutoSize
Write-Output "Artifacts: $artifacts"
if ($report.failed -gt 0 -or @($report.errors).Count -gt 0) { exit 1 }
