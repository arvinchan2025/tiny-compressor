# check-encoding.ps1 — Detect (and optionally fix) UTF-8 BOM in translation JSON files.
#
# Purpose:
#   The i18n runtime imports JSON files with a dynamic import / JSON.parse path.
#   A leading UTF-8 BOM makes those files invalid JSON at runtime and breaks the
#   build / SSR. These files are maintained across many locales, so BOMs can slip
#   back in. This script detects them; with -AutoFix it strips them (via strip-bom.js).
#
# Usage:
#   powershell -ExecutionPolicy Bypass -File scripts/check-encoding.ps1          # detect only
#   powershell -ExecutionPolicy Bypass -File scripts/check-encoding.ps1 -AutoFix  # strip BOMs
#
# Exit code: 0 = no BOMs (or fixed OK), 1 = BOMs found (without -AutoFix).

param(
    [switch]$AutoFix
)

$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$translationsDir = Join-Path $root 'lib\i18n\translations'

if (-not (Test-Path -LiteralPath $translationsDir)) {
    Write-Error "Translations directory not found: $translationsDir"
    exit 2
}

# Find JSON files with a UTF-8 BOM (EF BB BF)
$bomFiles = Get-ChildItem -Path $translationsDir -Recurse -Filter *.json |
    Where-Object {
        $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
        $bytes.Length -ge 3 -and
        $bytes[0] -eq 0xEF -and
        $bytes[1] -eq 0xBB -and
        $bytes[2] -eq 0xBF
    }

if ($bomFiles.Count -eq 0) {
    Write-Output "OK: No UTF-8 BOM found in translation JSON files under $translationsDir"
    exit 0
}

Write-Output "Found $($bomFiles.Count) file(s) with UTF-8 BOM:"

if (-not $AutoFix) {
    foreach ($f in $bomFiles) {
        Write-Output "  - $($f.FullName.Replace($root + '\', ''))"
    }
    Write-Output ""
    Write-Output "Run with -AutoFix to strip BOMs (recommended)."
    exit 1
}

# AutoFix: delegate to the Node strip-bom script (keeps JSON validity checks).
$stripScript = Join-Path $root 'scripts\strip-bom.js'
if (-not (Test-Path -LiteralPath $stripScript)) {
    Write-Error "strip-bom.js not found at $stripScript"
    exit 2
}

node $stripScript
if ($LASTEXITCODE -ne 0) {
    Write-Output "Warning: strip-bom.js exited with code $LASTEXITCODE"
    exit $LASTEXITCODE
}

Write-Output ""
Write-Output "Encoding check completed."
exit 0
