@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22.12 or newer is required to build this project locally.
  echo You can instead use the GitHub Actions workflow: Windows desktop build.
  pause
  exit /b 1
)
node -e "const [major,minor]=process.versions.node.split('.').map(Number); process.exit(major < 22 || (major === 22 && minor < 12) ? 1 : 0)"
if errorlevel 1 (
  echo Node.js 22.12 or newer is required. Current version:
  node -v
  pause
  exit /b 1
)
echo Installing dependencies from package-lock.json...
call npm ci
if errorlevel 1 goto failed
echo Running automated tests...
call npm test
if errorlevel 1 goto failed
echo Building Windows x64 installer and portable executable...
call npm run package:win
if errorlevel 1 goto failed
echo.
echo Build complete. Open the release folder for the installer and portable EXE.
explorer "%~dp0release"
exit /b 0
:failed
echo.
echo Build failed. Review the error above; no release is being reported as complete.
pause
exit /b 1
