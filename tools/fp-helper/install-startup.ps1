# impyar-fp: start the fingerprint helper with Windows (per-user Startup shortcut, no admin) and start it now.
# Right-click -> "Run with PowerShell". Picks 32- or 64-bit PowerShell from the bitness of ftrScanAPI.dll (or -Bits 32/64).
# Then opens http://127.0.0.1:<port>/status in the browser. Undo: uninstall-startup.ps1. Pure ASCII (Windows PowerShell 5.1).
param([ValidateSet(0, 32, 64)][int]$Bits = 0, [switch]$NoStart, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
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
  if ($ok) { Write-Host "Helper running: http://127.0.0.1:$port/status" } else { Write-Host 'Helper did not answer. Run start-fp-helper.cmd and check http://127.0.0.1:17917/status' }
  if ($ok -and -not $NoBrowser) { Start-Process "http://127.0.0.1:$port/status" }
}
