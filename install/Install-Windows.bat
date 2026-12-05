@echo off
chcp 65001 >nul
echo Installing FV Pack Studio...
set "DEST=%APPDATA%\Adobe\CEP\extensions\FV-PackStudio"
if exist "%DEST%" rmdir /S /Q "%DEST%"
xcopy /E /I /Y "%~dp0..\extension" "%DEST%" >nul
powershell -NoProfile -Command "Get-ChildItem -Recurse -File '%DEST%' | Where-Object { $_.Name -match '\.(js|jsx)\.txt$' } | Rename-Item -NewName { $_.Name -replace '\.txt$','' }"
if not exist "%DEST%\js\app.js" echo ERROR: js\app.js was not found in %DEST%
if not exist "%DEST%\host\host.jsx" echo ERROR: host\host.jsx was not found in %DEST%
for %%v in (5 6 7 8 9 10 11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul
echo Done. Restart Illustrator, then: Window ^> Extensions ^> FV Pack Studio
pause
