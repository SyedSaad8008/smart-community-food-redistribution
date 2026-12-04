@echo off
setlocal
cd /d "%~dp0"

echo Stopping Smart Community Food Surplus Redistribution servers...

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\stop_servers.ps1"

taskkill /FI "WINDOWTITLE eq SmartCommunityBackend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq SmartCommunityLocalServer*" /F >nul 2>&1

echo.
echo Done.
ping -n 2 127.0.0.1 >nul
exit /b 0
