# impyar-fp: remove the per-user Startup shortcut made by install-startup.ps1 and stop the helper of this folder.
# Right-click -> "Run with PowerShell". Pure ASCII (Windows PowerShell 5.1).
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$helper = Join-Path $here 'fp-helper.ps1'
$lnk = Join-Path ([Environment]::GetFolderPath('Startup')) 'impyar-fp.lnk'
if (Test-Path -LiteralPath $lnk) { Remove-Item -LiteralPath $lnk -Force; Write-Host "Removed: $lnk" } else { Write-Host 'No Startup shortcut.' }
$n = 0
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($helper) } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; $n++ }
Write-Host "Stopped helpers: $n"
