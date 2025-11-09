@echo off
REM Quick launcher scripts for ReconWizard CLI

echo Creating launcher shortcuts...

REM Create rw.bat (short alias)
echo @echo off > rw.bat
echo "C:\Program Files\nodejs\node.exe" "%%~dp0index.js" %%* >> rw.bat

REM Create recon.bat (alternative alias)
echo @echo off > recon.bat
echo "C:\Program Files\nodejs\node.exe" "%%~dp0index.js" %%* >> recon.bat

echo.
echo ✓ Launchers created successfully!
echo.
echo You can now use:
echo   - reconwizard.bat [command]
echo   - rw.bat [command]  (short alias)
echo   - recon.bat [command]  (alternative)
echo.
echo Examples:
echo   reconwizard subdomains google.com
echo   rw vt example.com
echo   recon interactive
echo.
pause
