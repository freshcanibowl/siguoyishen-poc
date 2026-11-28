# Build38 — verify a downloaded GitHub Actions debug APK archive.
# This script DOES NOT install an app, connect to a hospital or use patient data.
param(
    [Parameter(Mandatory=$true)][string]$ArtifactZip
)
$ErrorActionPreference = "Stop"
$full = (Resolve-Path -LiteralPath $ArtifactZip).Path
if ([IO.Path]::GetExtension($full).ToLowerInvariant() -ne ".zip") { throw "ZIP_REQUIRED" }
$dest = Join-Path $env:TEMP ("AI_Missy_Build38_Verify_" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $dest -Force | Out-Null
try {
    Expand-Archive -LiteralPath $full -DestinationPath $dest
    $apks = @(Get-ChildItem -LiteralPath $dest -Recurse -File -Filter "*.apk")
    $sums = @(Get-ChildItem -LiteralPath $dest -Recurse -File -Filter "*.sha256")
    if ($apks.Count -ne 1 -or $sums.Count -ne 1) { throw "APK_AND_CHECKSUM_REQUIRED_EXACTLY_ONCE" }
    $match = [regex]::Match((Get-Content -LiteralPath $sums[0].FullName -Raw), '(?im)^([a-f0-9]{64})\s+')
    if (-not $match.Success) { throw "INVALID_CHECKSUM_FILE" }
    $actual = (Get-FileHash -LiteralPath $apks[0].FullName -Algorithm SHA256).Hash.ToLowerInvariant()
    $expected = $match.Groups[1].Value.ToLowerInvariant()
    if ($actual -ne $expected) { throw "APK_SHA256_MISMATCH" }
    Write-Host "BUILD38_APK_SHA256=PASS"
    Write-Host "APK file: $($apks[0].Name)"
    Write-Host "APK size: $($apks[0].Length) bytes"
    Write-Host "APK hash: $actual"
    Write-Host "DEVICE_INSTALL=NOT_RUN"
    Write-Host "REAL_PATIENT_RELEASE=NO_GO"
} finally {
    Remove-Item -LiteralPath $dest -Force -Recurse -ErrorAction SilentlyContinue
}
