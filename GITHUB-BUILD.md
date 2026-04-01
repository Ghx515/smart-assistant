# 使用 GitHub Actions 自动构建 APK

## 步骤

### 1. 创建 GitHub 仓库

1. 访问 https://github.com/new
2. 仓库名称填写：`smart-assistant`
3. 选择 `Public` 或 `Private`
4. 点击 `Create repository`

### 2. 上传代码到 GitHub

在 `d:\esp32\test9` 目录下执行：

```bash
# 初始化 Git
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit"

# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/smart-assistant.git

# 推送代码
git push -u origin main
```

或者使用 GitHub Desktop 可视化工具上传。

### 3. 自动构建 APK

推送代码后，GitHub Actions 会自动运行：

1. 打开你的 GitHub 仓库页面
2. 点击 `Actions` 标签
3. 看到 `Build Android APK` 工作流正在运行
4. 等待约 5-10 分钟构建完成

### 4. 下载 APK

构建完成后：

1. 进入 `Actions` 页面
2. 点击最新的成功构建
3. 页面下方 `Artifacts` 区域会显示：
   - `app-debug` - 调试版 APK
   - `app-release` - 发布版 APK（未签名）
4. 点击下载 ZIP 文件，解压后就是 APK

### 5. 安装到手机

- 安卓手机：直接安装 APK
- 需要先开启 `允许安装未知来源应用`

---

## 手动触发构建

如果不想推送代码就想构建：

1. 打开 GitHub 仓库
2. 点击 `Actions` 标签
3. 点击 `Build Android APK`
4. 点击 `Run workflow` → `Run workflow`

---

## 本地开发

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建桌面版
npm run package

# 同步到 Android 项目
npm run build && npx cap sync android
```
