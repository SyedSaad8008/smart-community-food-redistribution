@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

title Smart Community - Food Surplus Redistribution Launcher

echo ============================================================================
echo   Smart Community - Food Surplus Redistribution Platform
echo   Team NUTRINEX (Team 6) - CSE-D, Section B2
echo   Smart * Local * Fast
echo ============================================================================
echo.

REM Check if port 8000 is already running
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8000' -TimeoutSec 2; exit 0 } catch { exit 1 }" >nul 2>&1
if %errorlevel%==0 (
    echo [OK] Application is already running at http://127.0.0.1:8000
    start "" "http://127.0.0.1:8000"
    goto :done
)

REM Detect a working Python 3.9+ installation (ignoring Windows Store alias)
set "PY_CMD="
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" -c "import sys; assert sys.version_info >= (3, 9)" >nul 2>&1
    if !errorlevel!==0 set "PY_CMD=.venv\Scripts\python.exe"
)

if not defined PY_CMD (
    python -c "import sys; assert sys.version_info >= (3, 9)" >nul 2>&1
    if !errorlevel!==0 set "PY_CMD=python"
)

if not defined PY_CMD (
    py -3 -c "import sys; assert sys.version_info >= (3, 9)" >nul 2>&1
    if !errorlevel!==0 set "PY_CMD=py -3"
)

if defined PY_CMD (
    echo [INFO] Python detected: %PY_CMD%
    %PY_CMD% -c "import fastapi, uvicorn, pydantic" >nul 2>&1
    if errorlevel 1 (
        echo [INFO] Installing backend Python dependencies...
        %PY_CMD% -m pip install -r backend\requirements.txt
        if errorlevel 1 (
            echo.
            echo [WARN] Could not install FastAPI/Uvicorn automatically ^(no internet or restricted pip^).
            echo        To install manually later, run: pip install -r backend\requirements.txt
            echo        Falling back to Zero-Install Offline Mode so your demo still works!
            echo.
            goto :zero_install
        )
    )

    if not exist "dist\index.html" (
        where npm >nul 2>&1
        if !errorlevel!==0 (
            echo [INFO] Building frontend bundle...
            call npm install && call npm run build
        ) else (
            echo [ERROR] dist\index.html is missing and Node.js/npm is not installed.
            echo         Install Node.js LTS from https://nodejs.org and run: npm install ^&^& npm run build
            pause
            exit /b 1
        )
    )

    echo [INFO] Initializing SQLite database and starting FastAPI backend on port 8000...
    start "SmartCommunityBackend" cmd /c "%PY_CMD% -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"

    echo [INFO] Waiting for backend server to become ready...
    powershell -NoProfile -Command "for ($i=0; $i -lt 25; $i++) { try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8000/api/health' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Milliseconds 500 }; exit 1" >nul 2>&1
    if !errorlevel!==0 (
        echo [OK] Full-Stack Mode ready ^(FastAPI + SQLite^) at http://127.0.0.1:8000
        start "" "http://127.0.0.1:8000"
        goto :done
    ) else (
        echo [WARN] FastAPI server did not respond in time. Switching to Zero-Install Mode...
    )
)

:zero_install
echo [INFO] Starting Zero-Install Local Mode ^(works without Python or Node.js^)...
if exist "dist\index.html" (
    start "SmartCommunityLocalServer" powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\local_server.ps1" -Port 8000
    powershell -NoProfile -Command "for ($i=0; $i -lt 15; $i++) { try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8000' -TimeoutSec 1; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Milliseconds 400 }; exit 1" >nul 2>&1
    if !errorlevel!==0 (
        echo [OK] Local application ready at http://127.0.0.1:8000
        start "" "http://127.0.0.1:8000"
        goto :done
    )
)

if exist "standalone\index.html" (
    echo [OK] Opening standalone offline application in your browser...
    start "" "%~dp0standalone\index.html"
    goto :done
)

echo [ERROR] Could not locate dist\index.html or standalone\index.html.
echo         Please run: npm install ^&^& npm run build:all
pause
exit /b 1

:done
echo.
echo Application launched! You can run stop.bat anytime to stop background servers.
ping -n 3 127.0.0.1 >nul
exit /b 0
