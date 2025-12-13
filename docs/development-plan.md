# 📋 NFC Data Marker 开发计划与功能清单

## 一、项目概述

**项目名称**: NFC Data Marker  
**技术栈**: React Native (Expo) + TypeScript  
**开发阶段**: 从零开始构建  
**预计开发周期**: 4-6 周

---

## 二、开发阶段规划

### 阶段 1: 项目基础搭建 (Week 1)

#### 1.1 环境配置
- [x] 安装并配置必要的依赖包
  - [x] `react-native-nfc-manager` - NFC 读写功能
  - [x] `@react-native-async-storage/async-storage` - 本地存储
  - [x] `@notifee/react-native` - 本地通知
  - [x] `date-fns` - 日期处理工具
- [x] 配置 Android/iOS 权限
  - [x] Android: NFC 权限配置
  - [x] iOS: NFC 权限配置（Info.plist）
- [x] 配置 TypeScript 类型定义

#### 1.2 项目结构搭建
- [x] 创建目录结构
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
- [x] 配置路由（Expo Router）
- [x] 配置主题和样式系统

---

### 阶段 2: 核心数据层 (Week 1-2)

#### 2.1 类型定义
- [x] 定义 `Template` 类型
- [x] 定义 `Field` 类型
- [x] 定义 `TagData` 类型
- [x] 定义芯片类型枚举

#### 2.2 存储服务
- [x] 实现模板存储服务（AsyncStorage）
  - [x] 保存模板
  - [x] 读取模板列表
  - [x] 更新模板
  - [x] 删除模板
- [x] 实现通知任务存储
  - [x] 保存通知任务
  - [x] 读取通知任务
  - [x] 删除通知任务
  - [x] 获取待触发任务
  - [x] 标记任务为已完成
- [x] 实现应用设置存储
  - [x] 获取设置
  - [x] 保存设置
  - [x] 重置设置

#### 2.3 工具函数
- [x] JSON 编码/解码工具
  - [x] `encodeJSON(data: Record<string, string | number>): string`
  - [x] `decodeJSON(json: string): Record<string, string | number>`
  - [x] JSON 验证功能
- [x] JSON 大小估算工具
  - [x] `estimateJSONSize(fields: Field[]): number`
  - [x] `getJSONByteLength(json: string): number`
  - [x] `getJSONSizeInfo(json: string, maxBytes: number)`
- [x] 字节长度校验工具
  - [x] `validateJSONSize(json: string, maxBytes: number): boolean`
- [x] 日期计算工具
  - [x] `addDays(date: string, days: number): string`
  - [x] `isDatePassed(date: string): boolean`
  - [x] `isDateInFuture(date: string): boolean`
  - [x] `getToday(): string`
  - [x] `formatDate(date: string, formatStr?: string): string`
  - [x] `daysBetween(date1: string, date2: string): number`
  - [x] `isValidDateString(date: string): boolean`

---

### 阶段 3: NFC 功能模块 (Week 2-3)

#### 3.1 NFC 服务封装
- [x] 初始化 NFC 管理器
- [x] 检查 NFC 是否可用
- [x] 请求 NFC 权限
- [x] 停止 NFC 会话

#### 3.2 NFC 读取功能
- [x] 实现 NFC 标签扫描
- [x] 解析 NDEF 消息
- [x] 从 NDEF 中提取 JSON 字符串
- [x] 解析 JSON 为数据结构
- [x] 错误处理（标签不支持、读取失败等）
- [x] 芯片类型识别

#### 3.3 NFC 写入功能
- [x] 实现 NFC 标签写入
- [x] 将 JSON 字符串编码为 NDEF 消息
- [x] 写入前容量校验
- [x] 格式化标签功能
- [x] 错误处理（容量不足、写入失败等）

#### 3.4 NFC Hooks
- [x] `useNFCReader()` - NFC 读取 Hook
- [x] `useNFCWriter()` - NFC 写入 Hook
- [x] `useNFCStatus()` - NFC 状态检查 Hook

---

### 阶段 4: 模板管理模块 (Week 3)

#### 4.1 模板列表页面
- [x] 显示所有模板列表
- [x] 模板卡片组件（显示名称、芯片类型、字段数量）
- [x] 创建模板按钮
- [x] 编辑模板入口
- [x] 删除模板功能（带确认）
- [x] 空状态提示

#### 4.2 模板创建/编辑页面
- [x] 模板基本信息表单
  - [x] 模板名称输入
  - [x] 芯片类型选择器（NTAG213/215/216/Mifare Ultralight）
  - [x] 自动显示最大容量
- [x] 字段管理功能
  - [x] 字段列表展示
  - [x] 添加字段表单
    - [x] 字段 label（中文标识，必填）
    - [x] 字段类型选择（text/integer/float/bool/date/time/datetime）
    - [x] 字段 key 自动生成（无需用户输入）
    - [x] 最大长度设置
  - [x] 编辑字段功能
  - [x] 删除字段功能
- [x] 实时容量校验
  - [x] 显示"预计 JSON 最大长度 / 芯片容量"
  - [x] 超出容量时阻止保存并提示
- [x] 保存/取消按钮
- [x] 表单验证

#### 4.3 模板服务
- [x] `createTemplate(template: Template): Promise<void>`
- [x] `updateTemplate(id: string, template: Partial<Template>): Promise<void>`
- [x] `deleteTemplate(id: string): Promise<void>`
- [x] `getTemplate(id: string): Promise<Template | null>`
- [x] `getAllTemplates(): Promise<Template[]>`

---

### 阶段 5: NFC 标签写入模块 (Week 4)

#### 5.1 标签写入页面
- [x] 模板选择器
- [x] 根据模板动态生成表单
  - [x] 文本字段输入框
  - [x] 数字字段输入框（整数、小数，带数字键盘）
  - [x] 布尔字段开关
  - [x] 日期字段输入框（日期、时间、日期时间）
- [x] 表单验证
  - [x] 必填字段校验
  - [x] 字段长度校验
  - [x] 数据类型校验
- [x] 实时显示 JSON 预览
- [x] 实时显示容量使用情况
- [x] 写入按钮
- [x] 写入流程
  1. 表单验证
  2. 生成 JSON 字符串
  3. 容量校验
  4. 触发 NFC 写入
  5. 写入成功反馈

#### 5.2 写入服务
- [x] `generateJSONFromForm(template: Template, formData: Record<string, any>): string`
- [x] `writeToTag(template: Template, formData: Record<string, any>): Promise<void>`
- [x] `validateFormData(template: Template, formData: Record<string, any>): string[]`
- [x] `getFieldDefaultValue(field: Field): string | number | boolean`

---

### 阶段 6: NFC 标签读取模块 (Week 4-5)

#### 6.1 标签读取展示页面
- [x] NFC 扫描触发（手动触发）
- [x] 加载状态显示
- [x] 解析后的数据展示
  - [x] 根据字段类型格式化显示
  - [x] 日期字段友好显示（yyyy年MM月dd日）
  - [x] 时间字段友好显示（HH时mm分ss秒）
  - [x] 数字字段格式化（千位分隔符）
  - [x] 布尔字段友好显示（是/否）
- [x] 模板匹配逻辑
  - [x] 根据字段 key 匹配模板（匹配度 >= 80%）
  - [x] 显示匹配的模板信息
- [x] 操作按钮
  - [x] 更新字段（跳转到写入页面，预填充数据）
  - [x] 重新写入 NFC 标签（跳转到写入页面，预填充数据）
  - [x] 查看提醒信息（占位功能）
- [x] 错误处理
  - [x] 无法解析的标签提示
  - [x] 不支持的格式提示
  - [x] NFC 权限检查

#### 6.2 读取服务
- [x] `readFromTag(): Promise<TagData>`
- [x] `matchTemplate(tagData: TagData): Promise<Template | null>`
- [x] `parseTagData(json: string): Record<string, string | number>`
- [x] `formatFieldValue(field, value): string` - 格式化字段值显示

---

### 阶段 7: 提醒功能模块 (Week 5)

#### 7.1 通知服务
- [x] 初始化通知服务
- [x] 请求通知权限
- [x] 创建本地通知
- [x] 取消通知
- [x] 通知点击处理

#### 7.2 提醒任务管理
- [x] 识别需要提醒的字段组合
  - [x] `last_water_date` + `water_cycle_days` → 浇水提醒
  - [x] 可扩展其他提醒类型（施肥提醒）
- [x] 计算下次提醒日期
- [x] 创建提醒任务
  - [x] 关联 NFC 标签 ID（可选）
  - [x] 存储提醒配置
- [x] 每日检查提醒任务
  - [x] 应用启动时检查
  - [x] 应用进入前台时检查
- [x] 触发通知
  - [x] 通知标题和内容
  - [x] 通知图标和声音

#### 7.3 提醒展示
- [ ] 提醒列表页面（可选）
- [x] 在标签读取页面显示提醒信息
  - [x] 显示下次浇水日期
  - [x] 显示是否已过期

---

### 阶段 8: 设置模块 (Week 5-6)

#### 8.1 设置页面
- [ ] 通知开关
- [ ] 背景同步开关（Android）
- [ ] 模板管理入口
- [ ] 关于页面
- [ ] 清除所有数据（危险操作，需确认）

#### 8.2 设置存储
- [ ] 保存用户设置
- [ ] 读取用户设置

---

### 阶段 9: UI/UX 优化 (Week 6)

#### 9.1 界面优化
- [ ] 统一设计风格
- [ ] 添加加载动画
- [ ] 添加成功/失败提示
- [ ] 优化表单交互体验
- [ ] 添加空状态插图

#### 9.2 用户体验优化
- [ ] NFC 扫描引导提示
- [ ] 错误提示友好化
- [ ] 操作确认对话框
- [ ] 键盘处理优化

---

### 阶段 10: 测试与优化 (Week 6)

#### 10.1 功能测试
- [ ] 模板管理功能测试
- [ ] NFC 读写功能测试
- [ ] 提醒功能测试
- [ ] 边界情况测试
  - [ ] 容量超限处理
  - [ ] 特殊字符处理
  - [ ] 空数据处理

#### 10.2 性能优化
- [ ] 存储性能优化
- [ ] 列表渲染优化
- [ ] NFC 操作性能优化

#### 10.3 兼容性测试
- [ ] Android 不同版本测试
- [ ] iOS 不同版本测试（如支持）
- [ ] 不同 NFC 芯片测试

---

## 三、功能清单

### 核心功能

#### ✅ 模板管理
- [x] 创建模板
  - [x] 设置模板名称
  - [x] 选择芯片型号
  - [x] 添加/编辑/删除字段
  - [x] 字段类型支持（text/number/date）
  - [x] 字段长度限制
  - [x] 容量实时校验
- [x] 编辑模板
  - [x] 修改模板名称
  - [x] 修改字段配置
  - [x] 不能修改芯片类型
- [x] 删除模板
- [x] 模板列表展示

#### ✅ NFC 标签写入
- [x] 选择模板
- [x] 动态表单生成
- [x] 表单数据验证
- [x] JSON 生成
- [x] 容量校验
- [x] NFC 标签写入
- [x] 写入成功/失败反馈

#### ✅ NFC 标签读取
- [x] NFC 标签扫描
- [x] JSON 解析
- [x] 数据展示
- [x] 模板匹配
- [x] 更新数据功能
- [x] 重新写入功能

#### ✅ 提醒功能
- [x] 日期字段识别
- [x] 提醒任务创建
- [x] 提醒日期计算
- [x] 本地通知触发
- [x] 提醒状态展示

#### ✅ 设置功能
- [x] 通知开关
- [x] 背景同步开关
- [x] 模板管理入口

---

### 辅助功能

#### 📦 数据管理
- [ ] 模板导入/导出（v2.0）
- [ ] 数据备份/恢复
- [ ] 批量操作

#### 🔔 通知增强
- [ ] 自定义通知声音
- [ ] 通知重复设置
- [ ] 通知历史记录

#### 🎨 UI 增强
- [ ] 深色模式支持
- [ ] 多语言支持
- [ ] 主题自定义

#### 📊 统计功能
- [ ] 标签使用统计
- [ ] 模板使用频率

---

## 四、技术实现要点

### 4.1 NFC 芯片容量配置

```typescript
const CHIP_CAPACITIES = {
  NTAG213: 130,      // 字节
  NTAG215: 480,      // 字节
  NTAG216: 860,      // 字节
  'Mifare Ultralight': 32,  // 字节
};
```

### 4.2 JSON 编码规则

- 格式: `{"key1":"value1","key2":"value2",...}`
- 标准 JSON 格式
- 所有值以字符串形式存储（包括数字）
- UTF-8 编码
- JSON 结构开销（大括号、引号、逗号等）已计入容量计算

### 4.3 提醒字段识别规则

- 浇水提醒: 通过 label 匹配（如 "上次浇水日期" + "浇水周期（天）"）
- 施肥提醒: 通过 label 匹配（如 "上次施肥日期" + "施肥周期（天）"）
- 可扩展其他提醒类型

---

## 五、开发优先级

### P0 - 核心功能（必须实现）
1. 模板管理（创建、编辑、删除、列表）
2. NFC 标签写入
3. NFC 标签读取
4. JSON 编码/解码
5. 容量校验

### P1 - 重要功能（应该实现）
1. 提醒功能
2. 设置页面
3. 错误处理
4. 用户引导

### P2 - 增强功能（可选实现）
1. 模板导入/导出
2. 数据统计
3. 深色模式
4. 多语言支持

---

## 六、风险评估

### 技术风险
- **NFC 兼容性**: 不同设备、不同芯片的兼容性差异
  - 缓解措施: 充分测试，提供清晰的芯片支持说明
- **容量限制**: 小容量芯片（如 NTAG213）存储空间有限
  - 缓解措施: 实时容量校验，清晰的错误提示

### 用户体验风险
- **NFC 操作学习成本**: 用户可能不熟悉 NFC 操作
  - 缓解措施: 添加操作引导和提示

---

## 七、后续迭代计划（v2.0）

- [ ] 模板导入/导出功能
- [ ] 数据云同步（可选）
- [ ] 标签分组管理
- [ ] 批量操作功能
- [ ] 更多提醒类型
- [ ] 数据统计和分析
- [ ] 自定义主题
- [ ] 多语言支持

---

## 八、开发检查清单

### 开发前准备
- [ ] 阅读项目文档
- [ ] 熟悉 React Native 和 Expo
- [ ] 准备 NFC 标签测试设备
- [ ] 配置开发环境

### 每个功能完成后
- [ ] 代码审查
- [ ] 功能测试
- [ ] 边界情况测试
- [ ] 错误处理验证
- [ ] UI/UX 检查

### 发布前检查
- [ ] 所有 P0 功能完成
- [ ] 所有 P1 功能完成
- [ ] 完整测试覆盖
- [ ] 文档更新
- [ ] 性能优化
- [ ] 安全性检查

---

**文档版本**: v1.0  
**最后更新**: 2025-01-XX  
**维护者**: 开发团队

