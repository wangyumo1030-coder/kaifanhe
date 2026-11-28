# 参与贡献

感谢你愿意改进开饭盒。

## 开发流程

1. Fork 本仓库并创建功能分支。
2. 安装依赖：`npm ci`
3. 本地运行：`npm run dev`
4. 修改后执行：
   ```bash
   npm test
   npm run build
   ```
5. 提交 Pull Request，并说明改动内容和验证方式。

## 约定

- 保持 Local-first：不要默认加入账号、云同步、远程统计或后端服务。
- 修改随机逻辑时，请补充或更新 `src/random.test.ts`。
- 修改备份格式时，请同步更新 `src/backup.ts` 和 `src/backup.test.ts`。
- UI 改动建议附上手机与桌面截图。
- 不要提交 `node_modules`、构建产物、APK、签名文件或本地 SDK 路径。

## 问题反馈

提交 Issue 时，请尽量包含：

- 操作系统和浏览器 / 手机型号
- 复现步骤
- 预期结果与实际结果
- 相关截图或控制台报错
