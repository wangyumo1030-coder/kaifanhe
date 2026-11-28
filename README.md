# 开饭盒 · Kaifanhe

> 奶油食堂风格的本地随机选餐应用。开一盒，交给运气。

开饭盒是一个 **Local-first** 的“今天吃什么”小工具。它不是转盘，而是用横向卡片快速滚动、减速停靠的方式开出一顿饭。支持浏览器和 Android，数据全部保存在本机，不需要账号、后端或云同步。

![开饭盒安卓界面](docs/screenshots/android-preview.png)

## 功能

- **开箱式随机**：38 张卡片横向滚动并减速停靠，带 tick 音效、成功音效与振动反馈
- **接受或重开**：点“就它了”记录结果，点“再开一盒”继续随机
- **菜品管理**：新增、编辑、删除、停用、排序，支持为菜品上传图片
- **权重模式**：默认关闭，所有启用菜品等概率；开启后支持 `1× / 2× / 3×` 权重
- **随机策略**：可开启“避免连续重复”和“最近 3 盒降权”
- **记录与统计**：按日期查看历史，统计本月开盒数、最常开出和连续天数
- **本地备份**：菜单、图片、记录和设置可导出为 JSON，并在其他设备导入
- **双端适配**：响应式 Web 页面与 Capacitor Android 应用
- **无后端**：没有账号、埋点、云同步或服务端依赖

## 技术栈

| 层 | 技术 |
| --- | --- |
| Web | React 19、TypeScript、Vite |
| Android | Capacitor 6、Android SDK 34 |
| 本地存储 | IndexedDB，失败时降级 localStorage |
| 图标 | Lucide React |
| 测试 | Vitest |

## 本地运行

要求：Node.js 20+。

```bash
npm ci
npm run dev
```

默认开发地址为 `http://localhost:5173`。

生产构建：

```bash
npm run build
npm run preview
```

## 构建 Android APK

要求：

- Node.js 20+
- JDK 17
- Android SDK Platform 34 和 Build Tools 34.0.0

首次构建前，在 `android/local.properties` 中写入 SDK 路径，或设置 `ANDROID_HOME`：

```properties
sdk.dir=/path/to/android-sdk
```

然后执行：

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Windows 使用：

```powershell
.\gradlew.bat assembleDebug
```

也可以在项目根目录使用：

```bash
npm run android:apk
```

生成的 APK 位于：

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

## 数据与隐私

- 所有菜单、图片、记录和设置都保存在本机 IndexedDB 中。
- 不连接后端，不上传数据，不需要登录。
- 卸载 Android 应用会清除本地数据，建议先导出备份。
- 更换设备时，通过“设置 → 数据备份 → 导出/导入”迁移。

## 项目结构

```text
src/
  components/       卡片、导航、弹窗、菜品编辑等
  screens/          开饭盒、记录、设置
  random.ts         随机与权重策略
  storage.ts        IndexedDB / localStorage 持久化
  backup.ts         备份校验与恢复
  image.ts          图片压缩
  fileTransfer.ts   浏览器 / Capacitor 文件导出
android/            Capacitor Android 工程
public/             Web 静态资源
docs/screenshots/   README 截图
```

## 开发约定

- 保持 Local-first：不要默认引入账号、云同步、远程统计或后端服务。
- 新增随机策略时，请补充 `src/random.test.ts`。
- 修改备份格式时，请同步更新 `src/backup.ts` 与测试。
- 提交 UI 改动时，建议附上手机和桌面截图。

## 参与贡献

欢迎提交 Issue 和 Pull Request。提交前请至少运行：

```bash
npm test
npm run build
```

## 许可证

本项目使用 [MIT License](LICENSE)。

## 说明

本项目的“开盒”仅指横向卡片停靠与揭晓结果的交互，与 Counter-Strike、Valve 或其他游戏厂商无关联。
