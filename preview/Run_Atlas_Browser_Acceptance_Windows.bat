@echo off
setlocal EnableExtensions
rem Atlas Academy - Windows browser acceptance launcher.
rem Functional replacement (2026-11-23), not the historical original.
rem Run from a complete checkout. No merge, deployment, or production changes.
cd /d "%~dp0.." || exit /b 2
where node >nul 2>&1 || (echo ERROR: Node.js 20+ is required. & exit /b 2)
where npm >nul 2>&1 || (echo ERROR: npm is required. & exit /b 2)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 20 ? 0 : 1)"
if errorlevel 1 (echo ERROR: Node.js 20+ is required. & exit /b 2)
if not exist "preview\index.html" (echo ERROR: Incomplete Atlas checkout. & exit /b 2)
if not exist "tests\structural-browser.mjs" (echo ERROR: Missing structural QA. & exit /b 2)
if not exist "tests\road5000-browser.mjs" (echo ERROR: Missing ROAD QA. & exit /b 2)
if not exist "node_modules\playwright" (
  echo Installing local Playwright...
  call npm install --no-save --no-package-lock --ignore-scripts playwright
  if errorlevel 1 exit /b 2
)
node -e "import('playwright').then(()=>process.exit(0)).catch(()=>process.exit(1))"
if errorlevel 1 (echo ERROR: Playwright unavailable. & exit /b 2)
echo Installing Chromium if needed...
call npx playwright install chromium
if errorlevel 1 exit /b 2
echo Running Atlas structural QA...
node tests/structural-browser.mjs
if errorlevel 1 (echo FAIL: Structural QA. & exit /b 1)
echo Running ROAD 5000 browser regression...
node tests/road5000-browser.mjs
if errorlevel 1 (echo FAIL: ROAD browser QA. & exit /b 1)
echo PASS: Structural and ROAD QA. Inspect test output and artifacts.
exit /b 0
