@echo off
title Hotel Manager
echo ============================================
echo         Hotel Manager - Starting...
echo ============================================
echo.

:: Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Starting Docker Desktop...
    start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    echo Waiting for Docker to start (this may take a minute)...
    :waitloop
    ping 127.0.0.1 -n 4 > nul
    docker info >nul 2>&1
    if %errorlevel% neq 0 goto waitloop
    echo Docker is ready!
    ping 127.0.0.1 -n 3 > nul
)

:: Navigate to the app folder
cd /d "%~dp0"

:: Start the container
echo Starting Hotel Manager...
docker-compose up -d

:: Wait for app to be ready
echo Waiting for app to load...
:readyloop
ping 127.0.0.1 -n 3 > nul
curl -s -o nul http://localhost:3000 >nul 2>&1
if %errorlevel% neq 0 goto readyloop

:: Open browser
echo Opening Hotel Manager in browser...
start http://localhost:3000

echo.
echo ============================================
echo   Hotel Manager is running!
echo   You can close this window.
echo ============================================
ping 127.0.0.1 -n 6 > nul
