@echo off
rem Runs update.bat every time you sign in to Windows. Undo with update-auto-off.bat.
setlocal
set "F=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\lupa-update.cmd"
>"%F%" echo @call "%~dp0update.bat" /quiet
if errorlevel 1 (echo Could not turn it on.) else (echo Automatic updates are on. Lupa will check each time you sign in to Windows.)
pause
