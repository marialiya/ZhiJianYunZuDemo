# 启动开发服务器脚本
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$targetPath = Join-Path $scriptPath "management system_4"

Write-Host "正在启动开发服务器..."
Write-Host "目标目录: $targetPath"

if (Test-Path (Join-Path $targetPath "package.json")) {
    Set-Location $targetPath
    Write-Host "找到 package.json，正在启动..."
    npm run dev
} else {
    Write-Host "错误：未找到 package.json 文件"
    Write-Host "当前目录: $(Get-Location)"
    Read-Host "按 Enter 键退出"
}
