# 项目启动说明

## 问题说明
项目文件实际在 `management system_4/management system_4/` 目录下，所以需要进入内层目录才能运行。

## 启动方法（任选一种）

### 方法 1：使用批处理脚本（最简单）
双击 `start-dev.bat` 文件即可启动

### 方法 2：使用 PowerShell 脚本
右键点击 `start-dev.ps1`，选择"使用 PowerShell 运行"

### 方法 3：手动进入目录（最可靠）
1. 打开命令行（PowerShell 或 CMD）
2. 进入项目目录：
   ```powershell
   cd "C:\Users\mariaaa\Desktop\智建云租\智建云租\新增代码\management system_4\management system_4"
   ```
3. 运行启动命令：
   ```powershell
   npm run dev
   ```

### 方法 4：在 VS Code 中
1. 在 VS Code 中打开项目
2. 打开终端（Terminal）
3. 运行：
   ```powershell
   cd "management system_4"
   npm run dev
   ```

## 注意事项
- 确保已经安装了 Node.js 和 npm
- 如果是第一次运行，可能需要先运行 `npm install` 安装依赖
- 启动成功后，访问 http://localhost:5173 查看应用
