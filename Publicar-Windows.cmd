@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instala Node.js 24 LTS desde https://nodejs.org/ y volve a abrir este archivo. & pause & exit /b 1)
call npm ci --no-audit --no-fund
if errorlevel 1 goto fin
call npm test
if errorlevel 1 goto fin
call npm run publicar
:fin
pause
