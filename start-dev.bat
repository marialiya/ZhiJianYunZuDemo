@echo off
chcp 65001 >nul
echo 正在启动开发服务器...
:: 跳转到脚本所在目录（项目根目录）
cd /d "%~dp0"

:: 检查是否跳转到了正确目录
echo 当前工作目录：%CD%

:: 检查 package.json 是否存在
if exist "package.json" (
    echo 找到 package.json 文件
    :: 检查 node_modules 文件夹是否存在（依赖是否安装）
    if not exist "node_modules" (
        echo 未找到依赖文件夹 node_modules，正在执行 npm install 安装依赖...
        npm install
        if errorlevel 1 (
            echo 错误：npm install 执行失败，请检查网络或 npm 是否安装
            pause
            exit /b 1
        )
    )
    :: 启动开发服务器
    echo 正在执行 npm run dev...
    npm run dev
    if errorlevel 1 (
        echo 错误：npm run dev 执行失败
        echo 可能原因：1. package.json 中无 dev 命令 2. 端口被占用 3. 代码报错
        pause
    )
) else (
    echo.
    echo ========================================
    echo 错误：未找到 package.json 文件
    echo ========================================
    echo.
    echo 当前工作目录：%CD%
    echo.
    echo 请确认：
    echo 1. 脚本文件 start-dev.bat 是否在项目根目录下
    echo 2. package.json 文件是否存在于该目录
    echo 3. 如果脚本位置不对，请将脚本移动到项目根目录
    echo.
    echo 提示：项目根目录应包含以下文件：
    echo   - package.json
    echo   - vite.config.js
    echo   - src/ 文件夹
    echo.
    pause
)
