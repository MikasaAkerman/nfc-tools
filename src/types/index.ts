/**
 * NFC Data Marker - 类型定义
 */

/**
 * 芯片类型枚举
 */
export type ChipType = 'NTAG213' | 'NTAG215' | 'NTAG216' | 'Mifare Ultralight';

/**
 * 字段类型
 */
export type FieldType = 'text' | 'integer' | 'float' | 'bool' | 'date' | 'time' | 'datetime';

/**
 * 字段定义
 */
export interface Field {
  id: string;
  label: string; // UI 显示标题（中文标识），如 "上次浇水"，同时作为 JSON 的 key
  type: FieldType;
  maxLength: number; // 字段内容最大长度（文本类型需要设置，其他类型固定）
}

/**
 * 模板定义
 */
export interface Template {
  id: string;
  name: string;
  chipType: ChipType;
  maxBytes: number; // 根据芯片型号自动确定
  fields: Field[];
  createdAt: string; // ISO 日期字符串
  updatedAt: string; // ISO 日期字符串
}

/**
 * 标签数据（JSON 转换后结构）
 */
export interface TagData {
  tagId?: string; // NFC 标签的唯一标识
  templateId?: string; // 可选，如果能够匹配到模板
  chipType?: string;
  data: Record<string, string | number>;
  rawJSON: string; // JSON 字符串
}

/**
 * 通知规则
 */
export interface NotificationRule {
  id: string;
  templateId: string; // 关联的模板 ID
  fieldLabel: string; // 关联的字段 label（日期或日期时间类型）
  triggerTime: string; // 触发时间，格式：HH:mm（如 "18:00"）
  title: string; // 通知标题
  isEnabled: boolean; // 是否启用
  createdAt: string; // ISO 日期字符串
  updatedAt: string; // ISO 日期字符串
}

/**
 * 通知任务
 */
export interface NotificationTask {
  id: string;
  ruleId: string; // 关联的通知规则 ID
  tagId?: string; // 关联的 NFC 标签 ID（可选）
  templateId: string;
  fieldLabel: string; // 关联的字段 label
  fieldValue: string; // 字段值（日期或日期时间）
  triggerDate: string; // ISO 日期时间字符串（包含日期和时间）
  title: string;
  body: string;
  isTriggered: boolean; // 是否已触发
  triggeredAt?: string; // 触发时间（ISO 日期时间字符串）
  createdAt: string;
}

/**
 * 应用设置
 */
export interface AppSettings {
  notificationsEnabled: boolean;
  backgroundSyncEnabled: boolean; // Android only
}

/**
 * 标签记录（存储写入的标签数据）
 */
export interface TagRecord {
  id: string; // 标签ID（NFC标签的唯一标识）
  templateId: string; // 使用的模板ID
  data: Record<string, string | number | boolean>; // 写入的数据
  jsonString: string; // JSON字符串
  createdAt: string; // ISO 日期字符串
  updatedAt: string; // ISO 日期字符串
}

