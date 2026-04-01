@echo off
chcp 65001 >nul
cd /d "d:\esp32\test9"
echo 正在启动智能桌面助手...
echo.

:: 使用 electron.cmd 启动，它会正确处理 Electron API
start "" "%~dp0node_modules\electron\dist\electron.exe" "%~dp0." --no-sandbox

echo 应用已启动！
timeout /t 2 >nul
