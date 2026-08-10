@echo off
title Hotel Manager - Shutting Down
echo ============================================
echo     Hotel Manager - Shutting Down...
echo ============================================
echo.
cd /d "%~dp0"
docker-compose down
echo.
echo Hotel Manager has been stopped.
echo You can close this window.
timeout /t 3 /nobreak >nul
