# 📋 NFC Data Marker 开发指南

## 开发环境搭建

[Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment)

## 连接安卓设备

1. 在手机上打开“开发者选项”中的”无线调试“
2. 在“无线调试”配置项中，选择“使用配对码配对设备”
3. 使用`adb pair`命令配对电脑与手机
4. 使用`adb connect`命令连接手机

## 调试

1. 使用`yarn install`命令安装依赖
2. 使用`yarn android`命令调试程序

## 发布

1. 参考[signed-apk-android](https://reactnative.dev/docs/signed-apk-android)在`~/.gradle/gradle.properties`中配置`keystore`签名文件
2.1 使用`npx react-native build-android --mode=release`或`./gradlew app:bundleRelease`编译生成`.aab`文件
2.2 或使用`./gradlew app:assembleRelease`编译生成`.apk`文件
