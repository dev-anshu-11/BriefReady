@echo off
setlocal
title BriefReady - Clarity Before Commitment
cd /d "%~dp0"

echo ==================================================
echo   BriefReady - Starting Local Server
echo ==================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not in PATH.
  echo Please install Node.js 22.5 or higher from https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [INFO] Installing dependencies ^(first run^)...
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
  echo.
)

if not exist ".env.local" if exist ".env.example" (
  echo [INFO] No .env.local found. Running with built-in demo ^& deterministic local analysis.
  echo        ^(Optional: copy .env.example to .env.local and add GEMINI_API_KEY for live Gemini.^)
  echo.
)

echo [INFO] Starting BriefReady at http://localhost:3000
echo [INFO] Press Ctrl+C to stop the server.
echo.

start "" /min cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3000"

call npm run dev

if errorlevel 1 (
  echo.
  echo [ERROR] BriefReady exited with an error.
)

pause
