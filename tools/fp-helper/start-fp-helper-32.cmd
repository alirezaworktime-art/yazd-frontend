@echo off
rem impyar-fp: the same with 32-bit Windows PowerShell, for a 32-bit ftrScanAPI.dll
start "" /b "%WINDIR%\SysWOW64\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0fp-helper.ps1" %*
