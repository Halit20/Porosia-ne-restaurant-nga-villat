@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Po rigjeneroj QR kodet dhe kartelat per printim...
python tools\generate_qr.py
echo.
pause
