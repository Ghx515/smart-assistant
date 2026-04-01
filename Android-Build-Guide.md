# 构建 Android APK 指南

## 前置条件

构建 APK 需要安装以下软件：

### 1. Java JDK (必需)
下载地址：https://www.oracle.com/java/technologies/downloads/#jdk21-windows
或 https://adoptium.net/

安装后设置环境变量：
```
JAVA_HOME=C:\Program Files\Java\jdk-21
PATH=%JAVA_HOME%\bin;%PATH%
```

### 2. Android Studio (推荐)
下载地址：https://developer.android.com/studio

安装后 SDK 会自动配置。

---

## 方法一：使用 Android Studio (推荐)

1. **打开 Android Studio**
2. **导入项目**：选择 `d:\esp32\test9\android` 文件夹
3. **等待同步**：让 Gradle 完成同步
4. **构建 APK**：
   - 菜单栏 `Build` → `Build Bundle(s) / APK(s)` → `Build APK(s)`
5. **找到 APK**：构建完成后在右下角点击链接，或到：
   `android\app\build\outputs\apk\debug\app-debug.apk`

---

## 方法二：命令行构建

安装完 Java 和 Android SDK 后：

```bash
# 进入 Android 目录
cd d:\esp32\test9\android

# 构建 Debug APK
./gradlew assembleDebug

# 构建 Release APK (需要签名密钥)
./gradlew assembleRelease
```

APK 位置：
- Debug: `android\app\build\outputs\apk\debug\app-debug.apk`
- Release: `android\app\build\outputs\apk\release\app-release.apk`

---

## 快速设置 (Windows PowerShell)

```powershell
# 设置 Java 环境 (根据实际安装路径修改)
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

# 设置 Android SDK (如果使用 Android Studio 自带的)
$env:ANDROID_HOME = "$env:USERPROFILE\AppData\Local\Android\Sdk"
$env:PATH = "$env:ANDROID_HOME\platform-tools;$env:PATH"

# 验证
cd d:\esp32\test9\android
./gradlew assembleDebug
```

---

## 当前状态

Capacitor 已配置完成，项目结构：
```
d:\esp32\test9\
├── android\              # Android 原生项目
│   └── app\src\main\     # 资源文件
├── dist-renderer\        # 编译后的 Web 代码
├── capacitor.config.ts   # Capacitor 配置
└── src\renderer\         # React 源代码
```

只需要安装 Java 和 Android SDK 即可构建 APK。
