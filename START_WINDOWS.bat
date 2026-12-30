@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  python run_local.py 8765 --open
) else (
  py -3 run_local.py 8765 --open
)
pause
