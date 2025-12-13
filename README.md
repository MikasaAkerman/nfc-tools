# NFC Data Marker

NFC 本地数据记录工具 - 将数据以 JSON 格式存储在 NFC 标签中

## 功能特点

- 📋 **模板管理**：创建、编辑、删除数据模板
- 🏷️ **字段自动标识**：字段英文标识（key）自动生成，用户只需定义中文标识（label）
- 📊 **多种数据类型**：支持文本、整数、小数、布尔、日期、时间、日期时间
- 💾 **JSON 格式存储**：数据以 JSON 格式存储在 NFC 标签中
- 📱 **NFC 读写**：支持 NFC 标签的读取和写入
- 🔔 **本地提醒**：基于数据字段的本地通知提醒

## 技术栈

- React Native (Expo)
- TypeScript
- react-native-nfc-manager
- AsyncStorage
- @notifee/react-native

## 数据格式

数据以 JSON 格式存储在 NFC 标签中：

```json
{
  "a1b2c3d": "玫瑰",
  "e4f5g6h": "7",
  "i7j8k9l": "2025-01-04"
}
```

字段的 key 是自动生成的随机标识符，label 是用户定义的中文标识。

## 开发状态

- ✅ 阶段 1: 项目基础搭建
- ✅ 阶段 2: 核心数据层
- ✅ 阶段 3: NFC 功能模块
- ✅ 阶段 4: 模板管理模块
- 🚧 阶段 5: NFC 标签写入模块（进行中）
- ⏳ 阶段 6: NFC 标签读取模块
- ⏳ 阶段 7: 提醒功能模块

详细开发计划请查看 [docs/development-plan.md](./docs/development-plan.md)
