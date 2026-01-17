# Netease Music Web Control & Widget

> 可以根据这个逻辑开发自家的桌面组件，这还只是一个简单的demo，后期开发尽量保持这个格式，非必要时只增不改。

这是一个将原有的 Raycast 网易云音乐插件重构为**前后端分离**的全栈项目。它包含一个基于 Node.js 的后端服务（用于控制本地网易云音乐 App）和一个基于 React + Vite 的精致磨砂玻璃风格控制挂件。

## 🚀 核心功能

- **全栈控制**：通过 Web 界面远程控制 Mac 本地网易云音乐（播放、暂停、切歌、音量、收藏）。
- **响应式 Widget**：
  - **方块模式**：经典的音乐控制卡片布局。
  - **长条模式**：当宽度超过高度 4 倍时，自动折叠为极简的一排控制条。
- **智能状态检测**：
  - 自动识别“喜欢”状态（红心点亮）。
  - 实时同步播放状态（正在播放/暂停）。
- **WebSocket 联动**：
  - 提供 `ws://localhost:3000/ws?app=tile` 接口。
  - 播放时推送 `{"name": "neteasemusic", "action": true}`。
  - 停止播放推送 `{"name": "neteasemusic", "action": false}`。

## 🛠️ 技术来源与致谢

本项目基于原有的 Raycast 扩展进行重构，核心控制逻辑继承自：
- **[@chyroc/netease-music-controller](https://github.com/chyroc/netease-music-controller)**: 原 Raycast 插件的核心依赖包，通过 AppleScript 实现对网易云音乐 macOS 客户端的底层控制。

## 📦 快速开始

### 1. 环境准备
- 确保你的电脑是 **macOS**（控制逻辑依赖 AppleScript）。
- 确保已安装 **网易云音乐 App** 且处于打开状态。
- 安装 Node.js 环境。

### 2. 安装依赖
在项目根目录下运行以下命令一键安装所有依赖：
```bash
npm run install:all
```

### 3. 启动开发环境
在根目录下运行：
```bash
npm run dev
```
启动后：
- **前端地址**: `http://localhost:5137/neteasemusic/`
- **后端 API**: `http://localhost:3000`
- **WebSocket**: `ws://localhost:3000/ws?app=tile`

## 📖 局域网访问

项目已配置支持局域网访问。你可以在同一 WiFi 下使用手机或其他设备访问：
`http://[你的电脑IP]:5137/neteasemusic/`

## 🔧 项目结构

```text
├── backend/            # Node.js + Express + WebSocket 服务
│   ├── src/index.ts    # 核心控制与监控逻辑
│   └── package.json
├── frontend/           # React + Vite + Lucide Icons 前端
│   ├── src/App.tsx     # 响应式挂件实现
│   ├── src/App.css     # 磨砂玻璃与响应式样式
│   └── vite.config.ts  # 固定端口与路径配置
└── package.json        # 根目录管理脚本
```
