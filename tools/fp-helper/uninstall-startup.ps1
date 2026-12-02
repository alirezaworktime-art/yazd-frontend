# impyar-fp: remove the per-user Startup shortcut made by install-startup.ps1 and stop the helper of this folder.
# Right-click -> "Run with PowerShell". Pure ASCII (Windows PowerShell 5.1).
param([switch]$NoPause)
$ErrorActionPreference = 'Stop'
# "Run with PowerShell" closes the window when the script ends: the window stays open (the Persian line "press Enter to close", then Read-Host) at the end
# and on any error, so the clerk can read the messages. -NoPause (or a redirected input, as in tests) skips the wait.
function Get-Fa([string]$s) { return [regex]::Unescape($s) }
$msgClose = Get-Fa '\u0628\u0631\u0627\u06cc \u0628\u0633\u062a\u0646 Enter \u0631\u0627 \u0628\u0632\u0646\u06cc\u062f'
$msgError = Get-Fa '\u062e\u0637\u0627: '
function Wait-Close {
  if ($NoPause) { return }
  try { if ([Console]::IsInputRedirected) { return } } catch { }
  Write-Host ''
  Write-Host ($msgClose + " (Press Enter to close)")
  try { [void](Read-Host) } catch { }
}
$msgDone = Get-Fa '\u0628\u0631\u0646\u0627\u0645\u0647\u200c\u06cc \u0627\u0633\u06a9\u0646\u0631 \u0627\u0632 \u0634\u0631\u0648\u0639 \u0648\u06cc\u0646\u062f\u0648\u0632 \u0628\u0631\u062f\u0627\u0634\u062a\u0647 \u0648 \u0628\u0633\u062a\u0647 \u0634\u062f.'
try {
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$helper = Join-Path $here 'fp-helper.ps1'
$lnk = Join-Path ([Environment]::GetFolderPath('Startup')) 'impyar-fp.lnk'
if (Test-Path -LiteralPath $lnk) { Remove-Item -LiteralPath $lnk -Force; Write-Host "Removed: $lnk" } else { Write-Host 'No Startup shortcut.' }
$n = 0
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($helper) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; $n++ }
Write-Host "Stopped helpers: $n"
Write-Host $msgDone -ForegroundColor Green
} catch {
  Write-Host ($msgError + $_.Exception.Message) -ForegroundColor Red
  Wait-Close
  exit 1
}
Wait-Close
