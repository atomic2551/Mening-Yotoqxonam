@echo off
rem Saytni va lokal bazani ishga tushiradi. To'xtatish: .\ishga-tushir.cmd -Toxtat
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\lokal.ps1" %*
if errorlevel 1 pause
