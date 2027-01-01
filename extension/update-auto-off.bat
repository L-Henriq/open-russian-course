@echo off
set "F=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\lupa-update.cmd"
if exist "%F%" del "%F%"
echo Automatic updates are off.
pause
