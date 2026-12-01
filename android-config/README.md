# 市场双棱镜 · 小米17 / HyperOS Android SDK 35 APK 构建指南

本工程已针对**小米17（Xiaomi 17 / HyperOS 2.0+ / Android 15 & 16）**全面完成底层适配：

## 1. 核心技术参数
- **Target SDK**: 35 (Android 15) / 36 (Android 16)
- **Min SDK**: 26 (Android 8.0+)
- **Compile SDK**: 35
- **全面屏适配**: 适配 6.36" 超窄四等边、居中挖孔屏 `shortEdges` 与 HyperOS 手势导航条
- **显示帧率**: 原生 120Hz/144Hz LTPO OLED 极速刷新率与硬件加速
- **物理震感**: 接入小米 CyberEngine X轴超宽频线性马达模拟物理透镜阻尼

## 2. 方式 A：免编译直接安装为 WebAPK（最推荐，零门槛）
1. 在小米17自带的「小米浏览器」或「Chrome 浏览器」中打开应用链接。
2. 点击界面顶部的「📱 小米17 APK 安装」或浏览器菜单中的「添加到桌面 / 安装应用」。
3. 系统将直接在桌面生成带金黄双棱镜独立图标的 **WebAPK 原生应用**，无浏览器地址栏，享受独立后台任务卡片。

## 3. 方式 B：使用 Capacitor 导出原生离线 APK
```bash
# 1. 编译前端
npm run build

# 2. 安装 Capacitor 原生包装器
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli

# 3. 初始化并同步 Android 工程
npx cap init "市场双棱镜" "com.marketlens.dualmatrix" --web-dir dist
npx cap add android
npx cap sync android

# 4. 构建 Release APK
cd android
./gradlew assembleRelease
```
构建生成的 APK 文件位于：
`android/app/build/outputs/apk/release/app-release-unsigned.apk`
直接投送到小米17手机即可直接运行！
