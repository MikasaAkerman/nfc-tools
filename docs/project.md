# 📘 《NFC 本地数据记录 APP》产品设计文档（v1.0）

## 1. 产品简介

**NFC Data Marker** 是一款基于 **React Native** 的 NFC 数据记录工具，用于将植物信息、浇水日期、施肥记录等数据直接写入贴片 NFC 标签中。
应用**完全本地运行**，不依赖云端，无需登录账号。

核心特点：

* **以 JSON 格式直接存储在 NFC 标签的 NDEF 中**
* **通过“数据模板”定义字段结构、字段类型、字段长度**
* **模板与芯片型号绑定，自动限制字段数量与最大存储量**
* **字段英文标识（key）自动生成，用户只需定义中文标识（label）**
* **支持多种数据类型：文本、整数、小数、布尔、日期、时间、日期时间**
* **支持基于数据字段的本地提醒（如浇水日期提醒）**
* **支持 NFC 标签读写、格式化、重写**

---

## 2. 使用场景举例

### 场景 1：植物管理

* NFC 标签贴在花盆上
* 内容包含：植物类别、养护要点、上次浇水日期、下次浇水日期、施肥周期等
* 手机读取后自动弹出提醒并建议操作

### 场景 2：仓储 / 物品标记

* 记录物品名称、批次号、生产日期、保质期提醒等

### 场景 3：工具设备标识

* 设备说明
* 维修记录
* 下次保养时间提醒

---

# 3. 技术栈

### 客户端（App）

* **React Native (TypeScript)**
* NFC：`react-native-nfc-manager`
* 本地数据库：MMKV / AsyncStorage（仅存模板）
* 通知：`notifee` / `react-native-push-notification`

### NFC 标签

* NDEF 格式
* 内容以 **JSON 字符串**保存（UTF-8）

格式：

```json
{
  "key1": "value1",
  "key2": "value2",
  ...
}
```

示例：

```json
{
  "a1b2c3d": "玫瑰",
  "e4f5g6h": 7,
  "i7j8k9l": "2025-01-04",
  "m0n1o2p": "放在明亮处"
}
```

> 注意：字段的 key 是自动生成的随机标识符，用于 JSON 存储；label 是用户定义的中文标识，用于界面显示。

---

# 4. NFC 芯片支持列表

| 芯片型号              | 存储容量（字节）  | 可用 NDEF 数据容量 | 备注   |
| ----------------- | --------- | ------------ | ---- |
| NTAG213           | 144 bytes | ~130 bytes   | 超低容量 |
| NTAG215           | 504 bytes | ~480 bytes   | 中容量  |
| NTAG216           | 888 bytes | ~860 bytes   | 高容量  |
| Mifare Ultralight | 48 bytes  | ~32 bytes    | 极低容量 |

> 模板创建时必须选择芯片型号，根据容量自动计算最大 JSON 大小。

---

# 5. 产品功能设计

---

## 5.1 模板管理模块

### 模板结构

```
Template {
  id: string
  name: string
  chipType: "NTAG213" | "NTAG215" | "NTAG216" | ...
  fields: Field[]
  maxBytes: number // 根据芯片型号自动确定
}
```

### 字段结构

```
Field {
  id: string
  key: string            // 自动生成的英文标识符（随机字符串）
  label: string          // UI 显示标题（中文标识），如 "上次浇水"
  type: "text" | "integer" | "float" | "bool" | "date" | "time" | "datetime"
  maxLength: number      // 字段内容最大长度
}
```

**字段类型说明**：

* **text（文本）**：需要用户设置最大长度（1-1000 字符）
* **integer（整数）**：固定长度 11 字节（支持 -2147483648 到 2147483647）
* **float（小数）**：固定长度 15 字节（例如：-123.456789）
* **bool（布尔）**：固定长度 5 字节（true 或 false）
* **date（日期）**：固定长度 10 字节（格式：yyyy-MM-dd）
* **time（时间）**：固定长度 8 字节（格式：HH:mm:ss）
* **datetime（日期时间）**：固定长度 19 字节（格式：yyyy-MM-dd HH:mm:ss）

> 注意：字段的 key 由系统自动生成，用户只需定义 label（中文标识）。这样可以避免用户输入错误的 key 格式，同时保证 key 的唯一性。

---

### 模板相关功能

#### ① 创建模板

* 选择芯片型号 → 自动显示最大容量
* 添加字段（只需输入 label / type / maxLength，key 自动生成）
  * label：中文标识（必填）
  * type：字段类型（必填）
  * maxLength：最大长度
    * 文本类型：需要设置（1-1000）
    * 其他类型：自动设置为固定值，不可编辑
* 系统实时计算 JSON 的"最大可能大小"

  * 若超过芯片最大容量 → 阻止保存

#### ② 编辑模板

* 不能修改 chipType（影响容量校验）
* 字段可增删改

#### ③ 删除模板

#### ④ 模板导入/导出（未来可选 v2.0）

---

## 5.2 NFC 标签写入模块

### 写入流程

1. 用户选择模板
2. 用户填写字段内容
3. 系统将内容格式化为 JSON 字符串
4. **检查 JSON 字节长度 ≤ 模板.maxBytes**
5. 写入标签
6. 若字段包含需要提醒的字段，则创建本地通知任务

---

### JSON 字符串生成规则

```json
{
  "key1": "value1",
  "key2": "value2",
  ...
}
```

注意事项：

* 使用标准的 JSON 格式
* 所有值都以字符串形式存储（包括数字）
* UTF-8 编码长度必须在写入前校验
* JSON 结构开销（大括号、引号、逗号等）已计入容量计算

---

## 5.3 NFC 标签读取模块

读取后数据结构示例：

```json
{
  "templateId": "template123",
  "chipType": "NTAG215",
  "data": {
    "a1b2c3d": "玫瑰",
    "e4f5g6h": "7",
    "i7j8k9l": "2025-01-04",
    "m0n1o2p": "放在明亮处"
  },
  "rawJSON": "{\"a1b2c3d\":\"玫瑰\",\"e4f5g6h\":\"7\",\"i7j8k9l\":\"2025-01-04\",\"m0n1o2p\":\"放在明亮处\"}"
}
```

读取动作：

* NFC 扫描 → 解析 NDEF → 解析 JSON → 匹配模板 → 显示表单页面
* 若字段含日期，则执行「是否需要提醒」检查

---

## 5.4 浇水/施肥提醒功能

### 逻辑

例如字段（通过 label 匹配）：

```
label: "上次浇水日期" (key: 自动生成)
label: "浇水周期（天）" (key: 自动生成)
```

系统每天本地检测：

```
next_water_date = last_water_date + water_cycle_days
if today >= next_water_date:
    触发本地通知
```

通知内容示例：

> 你的 “玫瑰花盆 1 号” 需要浇水啦！

数据完全存储在 NFC 标签，无云端。

---

## 5.5 设置模块（Optional）

* 通知开关
* 背景同步开关（Android）
* 模板管理入口

---

# 6. 数据结构（可直接给 AI 用于生成代码）

---

## 6.1 模板数据（本地存储）

```ts
type Template = {
  id: string;
  name: string;
  chipType: "NTAG213" | "NTAG215" | "NTAG216";
  maxBytes: number;
  fields: Field[];
};

type Field = {
  id: string;
  key: string;
  label: string;
  type: "text" | "number" | "date";
  maxLength: number;
};
```

---

## 6.2 标签数据（JSON 转换后结构）

```ts
type TagData = {
  templateId?: string; // 可选，如果能够匹配到模板
  chipType?: string;
  data: Record<string, string | number>;
  rawJSON: string; // JSON 字符串
};
```

---

# 7. 页面设计（可供 AI 自动生成前端代码）

---

## 页面 1：模板列表页

* 显示所有模板
* 创建模板按钮
* 编辑/删除按钮

---

## 页面 2：模板创建/编辑页

* 输入模板名称
* 选择芯片型号
* 字段列表（可添加、编辑、删除字段）
  * 添加字段时只需输入中文标识（label）、类型和长度
  * 字段 key 自动生成，无需用户输入
* 实时显示"预计 JSON 最大长度 / 芯片容量"

---

## 页面 3：标签写入页面

* 选择模板
* 根据模板字段自动生成表单
* 提交后生成 JSON → NFC 写入

---

## 页面 4：标签读取展示页

* 自动根据字段类型展示数据
* 可选择：

  * 更新字段
  * 重新写入 NFC 标签
  * 查看提醒信息（如下次浇水时间）

---

# 8. 关键算法说明（供 AI 生成代码）

---

## 8.1 估算 JSON 最大长度算法

```
total = 2  // 开始和结束的大括号 {}
for each field:
    overhead = 8  // ", "key": " 等 JSON 结构字符
    keyLength = UTF8字节长度(field.key)
    valueLength = field.maxLength + 2  // 值长度 + 引号
    total += overhead + keyLength + valueLength
return total
```

**字段类型固定长度**：
* integer: 11 字节
* float: 15 字节
* bool: 5 字节
* date: 10 字节
* time: 8 字节
* datetime: 19 字节
* text: 用户设置（1-1000）

---

## 8.2 JSON 编码校验

```ts
const jsonString = JSON.stringify(data);
const byteLength = getUTF8ByteLength(jsonString);
if (byteLength > template.maxBytes) {
    throw new Error("JSON too large");
}
```

---

## 8.3 JSON 解析

```ts
const data = JSON.parse(jsonString);
// 返回 Record<string, string | number>
```

---

## 8.4 本地提醒任务生成

当字段包含（通过 label 匹配）：

```
label: "上次浇水日期" (key: 自动生成)
label: "浇水周期（天）" (key: 自动生成)
```

时：

```ts
nextWaterDate = addDays(last_water_date, water_cycle_days);
scheduleLocalNotification(nextWaterDate);
```

---
