@echo off
rem USB orqali ulangan telefonga debug ilovani ornatadi va uni lokal bazaga ulaydi.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\telefon.ps1" %*
if errorlevel 1 pause
