@echo off
title Dental AI Agent
echo ==========================================
echo   Starting Dental AI Agent...
echo ==========================================
echo.
echo Launching services in separate windows...
powershell.exe -ExecutionPolicy Bypass -File "%~dp0start_all.ps1"
