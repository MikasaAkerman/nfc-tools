# 项目设置说明

## 阶段一完成情况

✅ 已完成阶段一的所有任务：
- [x] 安装并配置必要的依赖包
- [x] 配置 Android/iOS NFC 权限
- [x] 创建项目目录结构
- [x] 配置 TypeScript 类型定义
- [x] 配置主题和样式系统
- [x] 更新路由配置

## 安装依赖

运行以下命令安装所有依赖：

```bash
yarn install
# 或
npm install
```

## 新增的依赖包

- `react-native-nfc-manager` - NFC 读写功能
- `@react-native-async-storage/async-storage` - 本地存储
- `@notifee/react-native` - 本地通知
- `date-fns` - 日期处理工具

## 项目结构

```
/src
  /types          # TypeScript 类型定义
  /utils          # 工具函数
  /services       # 业务逻辑服务
  /components     # 通用组件
  /screens        # 页面组件
  /hooks          # 自定义 Hooks
  /constants      # 常量定义
  /storage        # 存储管理
```

## 权限配置

### Android
已在 `android/app/src/main/AndroidManifest.xml` 中配置：
- NFC 权限
- NFC Intent Filters

### iOS
已在 `app.json` 中配置：
- NFC 使用说明
- NFC Reader Session 格式

## 下一步

可以开始实现阶段二：核心数据层

