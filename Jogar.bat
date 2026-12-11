@echo off
title FRATURA - servidor local
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao foi encontrado. Instale em https://nodejs.org ou jogue pelo site.
  pause
  exit /b
)
node servidor.js
pause
