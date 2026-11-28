# 第三方依赖说明

开饭盒使用以下主要开源依赖。完整依赖树和版本请查看 `package-lock.json`，具体协议文本以各依赖包内附带的 `LICENSE` 文件为准。

| 依赖 | 用途 | 许可证 |
| --- | --- | --- |
| React / React DOM | UI 框架 | MIT |
| Vite | Web 构建与开发服务器 | MIT |
| @vitejs/plugin-react | Vite React 插件 | MIT |
| TypeScript | 类型系统 | Apache-2.0 |
| Capacitor Core / Android / CLI | Android 容器与原生桥接 | MIT |
| @capacitor/filesystem | 文件导出与备份 | MIT |
| @capacitor/haptics | 振动反馈 | MIT |
| @capacitor/share | 系统分享 | MIT |
| Lucide React | 图标 | ISC |
| Vitest | 单元测试 | MIT |
| Playwright | 浏览器自动化测试（开发依赖） | Apache-2.0 |

如果你分发包含上述依赖的构建产物（例如 APK），建议同时保留本说明以及各依赖的许可证文本。
