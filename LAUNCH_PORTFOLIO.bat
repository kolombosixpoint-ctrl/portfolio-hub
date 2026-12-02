@echo off
setlocal
title Portfolio Hub Local Preview
cd /d "%~dp0"

netstat -ano | findstr ":8000" | findstr "LISTENING" >nul
if not errorlevel 1 (
    echo Port 8000 is already in use. Close the other service and try again.
    pause
    exit /b 1
)

where.exe python >nul 2>nul
if not errorlevel 1 (
    start "Portfolio preview server" cmd /k "python -m http.server 8000 --bind 127.0.0.1"
) else (
    where.exe py >nul 2>nul
    if not errorlevel 1 (
        start "Portfolio preview server" cmd /k "py -m http.server 8000 --bind 127.0.0.1"
    ) else if exist "C:\xampp\php\php.exe" (
        start "Portfolio preview server" cmd /k ""C:\xampp\php\php.exe" -S 127.0.0.1:8000"
    ) else (
        echo Python and the XAMPP PHP runtime were not found.
        echo Install a local web runtime, then run this launcher again.
        pause
        exit /b 1
    )
)

timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8000/"
echo The portfolio preview is local to this computer. Close the server window to stop it.
