# Rebuilds the link preview images (og.png, og-en.png) from scripts/og-card.html.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/build-og.ps1   (needs Chrome or Edge)
# Kept ASCII-only: Windows PowerShell 5.1 misreads UTF-8 files without a BOM.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$browser = @(
  "C:\Program Files\Google\Chrome\Application\chrome.exe",
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw "Chrome or Edge not found." }
$card = "file:///" + ((Join-Path $PSScriptRoot "og-card.html") -replace "\\", "/")
$profileDir = Join-Path $env:TEMP "vg-og-profile"
$errLog = Join-Path $env:TEMP "vg-og-err.txt"
foreach ($v in @(@{ lang = "ko"; out = "og.png" }, @{ lang = "en"; out = "og-en.png" })) {
  $out = Join-Path $root $v.out
  if (Test-Path $out) { Remove-Item $out }
  # Chrome writes harmless warnings to stderr; Start-Process keeps PowerShell from treating them as errors.
  $chromeArgs = @(
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--user-data-dir=`"$profileDir`"", "--window-size=1200,630", "--virtual-time-budget=3000",
    "--screenshot=`"$out`"", "`"$card`?lang=$($v.lang)`""
  )
  Start-Process -FilePath $browser -ArgumentList $chromeArgs -Wait -NoNewWindow -RedirectStandardError $errLog
  if (-not (Test-Path $out)) { throw "Failed to create $($v.out)" }
  "{0}  {1:N0} bytes" -f $v.out, (Get-Item $out).Length
}
