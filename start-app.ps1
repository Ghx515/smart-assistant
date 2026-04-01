# 启动智能桌面助手
Set-Location -Path "d:\esp32\test9"
Write-Host "正在启动智能桌面助手..." -ForegroundColor Green

# 直接启动 electron.exe
$electronPath = Join-Path $PSScriptRoot "node_modules\electron\dist\electron.exe"
$appPath = $PSScriptRoot

Write-Host "Electron 路径: $electronPath" -ForegroundColor Gray
Write-Host "应用路径: $appPath" -ForegroundColor Gray

# 启动应用
& $electronPath $appPath
