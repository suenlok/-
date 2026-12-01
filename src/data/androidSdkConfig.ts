export const XIAOMI_17_SPEC = {
  model: 'Xiaomi 17 / 17 Pro (小米17旗舰系列)',
  os: 'Xiaomi HyperOS 2.0 / 3.0 (Android 15 / API 35)',
  screen: '6.36英寸 极窄四等边 LTPO 高刷全面屏 (顶部微挖孔 + 底部手势条安全区)',
  chipset: '骁龙 8 Elite 旗舰移动平台 (arm64-v8a)',
  haptics: 'X 轴线性马达触觉与轻量音效反馈',
  targetSdk: 35,
  compileSdk: 35,
  minSdk: 24,
  packageId: 'com.marketlens.dualmatrix',
  cutoutMode: 'shortEdges (顶部状态栏浅色深字 + 底部手势安全区)',
};

export const ANDROID_MANIFEST_XML = `<?xml version="1.0" encoding="utf-8"?>
<!-- 市场双棱镜 · 小米17 / HyperOS Android SDK 35 清单 -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">

            <!-- 小米17 全面屏比例与顶部居中挖孔沉浸适配 -->
            <meta-data
                android:name="android.max_aspect"
                android:value="2.5" />
            <meta-data
                android:name="notch.config"
                android:value="portrait|landscape" />

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;

export const BUILD_GRADLE_KTS = `// android/app/build.gradle (Capacitor 6 + SDK 35 + 自动签名 Release)
android {
    namespace "com.marketlens.dualmatrix"
    compileSdk rootProject.ext.compileSdkVersion // 35 (Android 15)

    defaultConfig {
        applicationId "com.marketlens.dualmatrix"
        minSdkVersion rootProject.ext.minSdkVersion     // 24
        targetSdkVersion rootProject.ext.targetSdkVersion // 35
        versionCode 100
        versionName "1.0.0"
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }

    signingConfigs {
        release {
            def ksPath = System.getenv("KEYSTORE_PATH")
            if (ksPath) {
                storeFile file(ksPath)
                storePassword System.getenv("KEYSTORE_PASSWORD")
                keyAlias System.getenv("KEY_ALIAS")
                keyPassword System.getenv("KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            minifyEnabled false
            if (System.getenv("KEYSTORE_PATH")) {
                signingConfig signingConfigs.release
            }
        }
    }
}`;

export const CAPACITOR_CONFIG_JSON = `{
  "appId": "com.marketlens.dualmatrix",
  "appName": "市场双棱镜",
  "webDir": "dist",
  "server": {
    "androidScheme": "https",
    "cleartext": false
  },
  "android": {
    "backgroundColor": "#FBF9F5",
    "allowMixedContent": false,
    "captureInput": true,
    "webContentsDebuggingEnabled": false
  },
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 1200,
      "launchAutoHide": true,
      "launchFadeOutDuration": 280,
      "backgroundColor": "#FBF9F5",
      "androidSplashResourceName": "splash",
      "androidScaleType": "CENTER_CROP",
      "showSpinner": false
    },
    "StatusBar": {
      "overlaysWebView": false,
      "style": "LIGHT",
      "backgroundColor": "#FBF9F5"
    }
  }
}`;

export const APK_BUILD_SHELL_COMMANDS = `# -------------------------------------------------------------
# 小米17 原生已签名 Release APK 构建指令 (Capacitor 6 + SDK 35)
# -------------------------------------------------------------

# 方式一（推荐）：GitHub Actions 自动签名并发布永久 APK 直链
# 1. 将本仓库导出/推送至 GitHub（已内置 .github/workflows/build-xiaomi-apk.yml）
# 2. Actions 自动编译并发布至 GitHub Releases（固定文件名）
# 3. 永久免登录直链格式（在应用内绑定仓库即可自动生成按钮与二维码）：
#    https://github.com/<你的用户名>/<仓库名>/releases/latest/download/MarketDualPrism-Xiaomi17-Release-Signed.apk

# 方式二：本地已安装 JDK 17 与 Android SDK 35 时手动编译
npm run build
node scripts/generate-android-assets.mjs
npx cap sync android

# 生成本地签名密钥（首次执行，小米 HyperOS 要求已签名 APK）
keytool -genkeypair -v -keystore android/app/release-keystore.jks \\
  -storetype PKCS12 -keyalg RSA -keysize 2048 -validity 10000 \\
  -alias marketlens -storepass changeit -keypass changeit \\
  -dname "CN=MarketDualPrism, O=MarketLens, C=CN"

# 注入签名环境变量并编译 Release APK
export KEYSTORE_PATH="$(pwd)/android/app/release-keystore.jks"
export KEYSTORE_PASSWORD="changeit"
export KEY_ALIAS="marketlens"
export KEY_PASSWORD="changeit"

cd android && ./gradlew assembleRelease
# 产物位置：android/app/build/outputs/apk/release/app-release.apk
`;
