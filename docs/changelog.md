# 更新日志

## v1.1.0 - 数据格式重构

### 重大变更

#### 1. 数据格式从 CSV 改为 JSON
- **变更原因**：JSON 格式更易解析，支持更复杂的数据结构，未来可扩展嵌套数据
- **影响范围**：
  - NFC 读写服务
  - 数据编码/解码工具
  - 容量计算逻辑
  - 所有相关文档

#### 2. 字段 key 自动生成
- **变更前**：用户需要手动输入字段的英文标识（key）
- **变更后**：系统自动生成随机标识符作为 key，用户只需定义中文标识（label）
- **优势**：
  - 避免用户输入错误的 key 格式
  - 保证 key 的唯一性
  - 简化用户操作流程

#### 3. 数据类型扩展
- **变更前**：支持 `text`、`number`、`date` 三种类型
- **变更后**：支持 7 种数据类型
  - `text` - 文本（需设置长度 1-1000）
  - `integer` - 整数（固定 11 字节）
  - `float` - 小数（固定 15 字节）
  - `bool` - 布尔（固定 5 字节，true/false）
  - `date` - 日期（固定 10 字节，格式：yyyy-MM-dd）
  - `time` - 时间（固定 8 字节，格式：HH:mm:ss）
  - `datetime` - 日期时间（固定 19 字节，格式：yyyy-MM-dd HH:mm:ss）

#### 4. 字段长度规则优化
- **文本类型**：需要用户设置最大长度（1-1000 字符）
- **其他类型**：长度固定，系统自动设置，用户无需配置

### 技术细节

#### JSON 格式示例

**变更前（CSV）**：
```
plant_name,rose
water_cycle_days,7
last_water_date,2025-01-04
```

**变更后（JSON）**：
```json
{
  "a1b2c3d": "玫瑰",
  "e4f5g6h": "7",
  "i7j8k9l": "2025-01-04"
}
```

#### 容量计算

JSON 格式的容量计算考虑了：
- JSON 结构开销（大括号、引号、逗号等）
- 字段 key 的 UTF-8 字节长度
- 字段值的长度（根据类型确定）

### 文件变更

#### 新增文件
- `src/utils/json.ts` - JSON 编码/解码工具
- `src/utils/jsonSize.ts` - JSON 大小估算工具

#### 修改文件
- `src/types/index.ts` - 更新类型定义
- `src/services/nfcService.ts` - 改为 JSON 格式
- `src/services/templateService.ts` - 更新验证逻辑
- `src/components/FieldFormModal.tsx` - 移除 key 输入，支持新类型
- `src/components/FieldItem.tsx` - 更新类型显示
- `app/templates/new.tsx` - 更新容量计算
- `app/templates/[id].tsx` - 更新容量计算

#### 废弃文件
- `src/utils/csv.ts` - 已废弃（保留用于兼容性，但不再使用）
- `src/utils/csvSize.ts` - 已废弃（保留用于兼容性，但不再使用）

### 迁移指南

#### 对于现有模板
- 现有模板需要重新创建（因为字段结构已变更）
- 建议导出旧模板数据（如果已实现导出功能）

#### 对于现有 NFC 标签
- 旧标签（CSV 格式）无法直接读取
- 需要重新写入标签（使用新模板）

### 向后兼容性

⚠️ **不兼容**：此版本与 v1.0.0 不兼容
- 数据格式从 CSV 改为 JSON
- 字段结构变更（key 自动生成）
- 数据类型扩展

### 下一步计划

- [ ] 实现数据迁移工具（CSV → JSON）
- [ ] 支持模板导入/导出
- [ ] 优化 JSON 压缩（减少存储空间）

---

## v1.0.0 - 初始版本

- 基础功能实现
- CSV 格式数据存储
- 模板管理
- NFC 读写功能

