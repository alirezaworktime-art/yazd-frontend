@echo off
rem impyar-fp: start the fingerprint helper (64-bit Windows PowerShell) in a hidden window
start "" /b "%WINDIR%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0fp-helper.ps1" %*
