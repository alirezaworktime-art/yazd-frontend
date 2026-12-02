# impyar-fp: start the fingerprint helper with Windows (per-user Startup shortcut, no admin) and start it now.
# Right-click -> "Run with PowerShell" (the window waits for Enter at the end). Picks 32- or 64-bit PowerShell from the bitness of ftrScanAPI.dll (or -Bits 32/64).
# Then opens http://127.0.0.1:<port>/status in the browser. Undo: uninstall-startup.ps1. Pure ASCII (Windows PowerShell 5.1).
param([ValidateSet(0, 32, 64)][int]$Bits = 0, [switch]$NoStart, [switch]$NoBrowser, [switch]$NoPause)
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
$msgOk = Get-Fa '\u0628\u0631\u0646\u0627\u0645\u0647\u200c\u06cc \u0627\u0633\u06a9\u0646\u0631 \u0646\u0635\u0628 \u0634\u062f \u0648 \u0627\u062c\u0631\u0627 \u0627\u0633\u062a.'
$msgNoAnswer = Get-Fa '\u0628\u0631\u0646\u0627\u0645\u0647\u200c\u06cc \u0627\u0633\u06a9\u0646\u0631 \u062c\u0648\u0627\u0628 \u0646\u062f\u0627\u062f\u061b start-fp-helper.cmd \u0631\u0627 \u0627\u062c\u0631\u0627 \u06a9\u0646\u06cc\u062f.'
try {
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$helper = Join-Path $here 'fp-helper.ps1'
$cfg = $null
try { $cfg = (Get-Content -LiteralPath (Join-Path $here 'config.json') -Raw -Encoding UTF8) | ConvertFrom-Json } catch { }
$port = 17917; if ($cfg -and $cfg.port) { $port = [int]$cfg.port }

function Get-PeBits([string]$f) {
  try {
    $b = [IO.File]::ReadAllBytes($f); if ($b.Length -lt 64 -or $b[0] -ne 0x4D -or $b[1] -ne 0x5A) { return 0 }
    $pe = [BitConverter]::ToInt32($b, 0x3C); $m = [BitConverter]::ToUInt16($b, $pe + 4)
    if ($m -eq 0x8664) { return 64 } elseif ($m -eq 0x14c) { return 32 } else { return 0 }
  } catch { return 0 }
}
if ($Bits -eq 0) {
  $c = @()
  if ($cfg -and $cfg.dllPath) { $d = [Environment]::ExpandEnvironmentVariables([string]$cfg.dllPath); if (-not [IO.Path]::IsPathRooted($d)) { $d = Join-Path $here $d }; $c += $d }
  $c += (Join-Path $here 'ftrScanAPI.dll'), (Join-Path $here 'x64\ftrScanAPI.dll'), (Join-Path $here 'x86\ftrScanAPI.dll'), "$env:WINDIR\System32\ftrScanAPI.dll", "$env:WINDIR\SysWOW64\ftrScanAPI.dll"
  foreach ($pf in @($env:ProgramW6432, $env:ProgramFiles, ${env:ProgramFiles(x86)})) {
    if ($pf -and (Test-Path -LiteralPath $pf)) { Get-ChildItem -LiteralPath $pf -Directory -Filter '*futronic*' -ErrorAction SilentlyContinue | ForEach-Object { Get-ChildItem -LiteralPath $_.FullName -Recurse -Filter 'ftrScanAPI.dll' -ErrorAction SilentlyContinue | ForEach-Object { $c += $_.FullName } } }
  }
  $found = $c | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
  if ($found) { $Bits = Get-PeBits $found; Write-Host "ftrScanAPI.dll: $found ($Bits-bit)" } else { Write-Host 'ftrScanAPI.dll not found yet (install the Futronic driver); using 64-bit PowerShell.' }
  if ($Bits -eq 0) { $Bits = 64 }
}
$ps = if ($Bits -eq 32) { "$env:WINDIR\SysWOW64\WindowsPowerShell\v1.0\powershell.exe" } else { "$env:WINDIR\System32\WindowsPowerShell\v1.0\powershell.exe" }
$args1 = '-NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $helper + '"'

$lnk = Join-Path ([Environment]::GetFolderPath('Startup')) 'impyar-fp.lnk'
$sh = New-Object -ComObject WScript.Shell
$s = $sh.CreateShortcut($lnk)
$s.TargetPath = $ps; $s.Arguments = $args1; $s.WorkingDirectory = $here; $s.WindowStyle = 7; $s.Description = 'impyar fingerprint helper'
$s.Save()
Write-Host "Startup shortcut: $lnk ($Bits-bit PowerShell)"

if (-not $NoStart) {
  # stop a helper from this folder that is already running, then start the new one
  Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($helper) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Process -FilePath $ps -ArgumentList $args1 -WorkingDirectory $here -WindowStyle Hidden
  $ok = $false
  for ($i = 0; $i -lt 40 -and -not $ok; $i++) { Start-Sleep -Milliseconds 500; try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 "http://127.0.0.1:$port/status"; $ok = $r.StatusCode -eq 200 } catch { } }
  if ($ok) { Write-Host "Helper running: http://127.0.0.1:$port/status"; Write-Host $msgOk -ForegroundColor Green } else { Write-Host 'Helper did not answer. Run start-fp-helper.cmd and check http://127.0.0.1:17917/status'; Write-Host $msgNoAnswer -ForegroundColor Yellow }
  if ($ok -and -not $NoBrowser) { Start-Process "http://127.0.0.1:$port/status" }
}
} catch {
  Write-Host ($msgError + $_.Exception.Message) -ForegroundColor Red
  Wait-Close
  exit 1
}
Wait-Close
