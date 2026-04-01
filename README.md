# 智能桌面助手

一个集成待办事项、天气提醒、上下班打卡功能的桌面应用。

## 功能

- **待办事项管理**：支持当天、当周、当月三个维度的待办管理
- **天气 + 雨伞提醒**：自动获取天气，下雨时提醒带伞
- **上下班打卡**：可配置的打卡时间，自动提醒
- **通勤清单**：自定义通勤检查项，一键重置
- **已完成任务**：查看历史已完成任务，支持还原
- **安静时段**：设置免打扰时间段

## 启动方式

### 方式1：VS Code 调试（推荐）

1. 在 VS Code 中打开项目
2. 按 `F5` 或点击左侧调试面板选择 "Debug Main Process"
3. 应用将自动启动

### 方式2：命令行

```bash
# 先启动 Vite 开发服务器
npm run dev:vite

# 在另一个终端中启动 Electron
npm run dev:electron
```

### 方式3：同时启动

```bash
npm run dev
```

## 打包

```bash
npm run package
```

打包后的文件将在 `dist` 目录中。

## 技术栈

- Electron 26
- React 18
- Vite 5
- electron-store
- node-schedule
