@echo off
rem Makes THIS folder match the latest Lupa on GitHub. The extension then reloads itself within a minute.
rem Using your own copy of the project? Change REPO below.
setlocal
set "REPO=L-Henriq/open-russian-course"
set "WORK=%TEMP%\lupa-update-%RANDOM%%RANDOM%"
if not exist "%~dp0manifest.json" goto wrongfolder
mkdir "%WORK%" || goto fail
echo Downloading the latest Lupa...
"%SystemRoot%\System32\curl.exe" -fsSL --retry 5 --retry-delay 10 --retry-all-errors -o "%WORK%\repo.zip" "https://github.com/%REPO%/archive/refs/heads/main.zip" || goto fail
"%SystemRoot%\System32\tar.exe" -xf "%WORK%\repo.zip" -C "%WORK%" || goto fail
set "SRC="
for /d %%D in ("%WORK%\*") do if exist "%%D\extension\manifest.json" set "SRC=%%D\extension"
if not defined SRC goto fail
rem manifest.json goes last: it is what tells the extension that everything is in place.
robocopy "%SRC%" "%~dp0." /E /XF manifest.json *.bat update.sh /R:2 /W:2 >nul
if errorlevel 8 goto fail
copy /y "%SRC%\manifest.json" "%~dp0manifest.json" >nul || goto fail
rmdir /s /q "%WORK%"
echo Done. Lupa reloads by itself within a minute. Then press F5 on tabs that were already open.
if /i not "%~1"=="/quiet" pause
exit /b 0
:wrongfolder
echo Run this file from inside the Lupa folder (the one that has manifest.json).
if /i not "%~1"=="/quiet" pause
exit /b 1
:fail
echo The update did not work. Check your internet connection and try again. Nothing else needs to be done.
if exist "%WORK%" rmdir /s /q "%WORK%"
if /i not "%~1"=="/quiet" pause
exit /b 1
