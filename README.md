# 赔偿管理系统

一个基于 React + Vite + Tailwind CSS 构建的赔偿管理系统。

## 功能特性

- ✅ 赔偿大类管理（新增、查看、选择）
- ✅ 赔偿明细管理（新增、编辑、查看）
- ✅ 批量导入 Excel 支持
- ✅ 响应式设计
- ✅ 现代化 UI 界面

## 技术栈

- React 18
- Vite
- Tailwind CSS
- Lucide React (图标库)

## 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 启动开发服务器

```bash
npm run dev
```

服务器将在 http://localhost:3000 启动，并自动打开浏览器。

### 3. 构建生产版本

```bash
npm run build
```

### 4. 预览生产版本

```bash
npm run preview
```

## 项目结构

```
lose-compensation/
├── src/
│   ├── components/
│   │   └── ui/              # UI 组件库
│   │       ├── Button.jsx
│   │       ├── Input.jsx
│   │       ├── Table.jsx
│   │       ├── Card.jsx
│   │       ├── Drawer.jsx
│   │       ├── Upload.jsx
│   │       └── index.js
│   ├── pages/
│   │   └── CompensationManager.jsx  # 主页面
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## 使用说明

1. **新增赔偿大类**：点击左侧"+ 新增大类"按钮
2. **选择大类**：在左侧表格中点击"选择"按钮
3. **新增赔偿项**：选择大类后，点击右侧"+ 新增赔偿项"按钮
4. **编辑赔偿项**：在明细表格中点击"编辑"按钮
5. **批量导入**：点击"批量导入Excel"按钮上传 Excel 文件

## License

MIT

