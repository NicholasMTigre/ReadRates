@echo off
cd /d "%~dp0"
set "runtime=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if not exist "%runtime%" set "runtime=python"
echo Open http://127.0.0.1:8000 in your browser. Keep this window open.
"%runtime%" server.py
pause
