@echo off
title Playground WebAR Server Launcher
echo Spoustim WebAR server pomoci PowerShellu...
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "server.ps1"
pause
