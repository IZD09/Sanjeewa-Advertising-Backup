@echo off
title Sanjeewa Advertising ERP - Multi-Worker Server
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\multiworker\start-multiworker.ps1" -Port 8000 -Workers 6 %*
