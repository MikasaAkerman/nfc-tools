/**
 * JSON 大小估算和校验工具
 */

import { Field, FieldType } from '../types';

/**
 * 根据字段类型获取固定长度
 */
function getFieldTypeFixedLength(type: FieldType): number {
  switch (type) {
    case 'integer':
      // 整数：最大支持 -2147483648 到 2147483647，约 11 个字符
      return 11;
    case 'float':
      // 小数：例如 -123.456789，约 15 个字符
      return 15;
    case 'bool':
      // 布尔值：true 或 false，5 个字符（false 更长）
      return 5;
    case 'date':
      // 日期：yyyy-MM-dd，10 个字符
      return 10;
    case 'time':
      // 时间：HH:mm:ss，8 个字符
      return 8;
    case 'datetime':
      // 日期时间：yyyy-MM-dd HH:mm:ss，19 个字符
      return 19;
    case 'text':
      // 文本类型需要用户设置长度
      return 0;
    default:
      return 0;
  }
}

/**
 * 估算 JSON 的最大可能大小（字节）
 * 计算公式：JSON 结构开销 + 每个字段的 key + 值长度
 * @param fields 字段数组
 * @returns 估算的最大字节数
 */
export function estimateJSONSize(fields: Field[]): number {
  if (fields.length === 0) {
    return 2; // 空对象 "{}"
  }

  let total = 0;

  // JSON 结构开销：{ } 和字段之间的逗号和冒号
  // { "key1": "value1", "key2": "value2" }
  // 基础开销：{ } = 2 字节
  // 每个字段：, "key": "value" = 逗号(1) + 引号(2) + key长度 + 引号(2) + 冒号(1) + 空格(1) + 引号(1) + value长度 + 引号(1)
  // 简化计算：每个字段约 8 字节开销 + key长度 + value长度
  total += 2; // 开始和结束的大括号

  for (const field of fields) {
    // 字段分隔符（逗号、引号、冒号、空格）
    const overhead = 8; // ", "key": "
    
    // label 长度（UTF-8 字节）
    const labelLength = getUTF8ByteLength(field.label);
    
    // value 长度
    let valueLength = 0;
    if (field.type === 'text') {
      // 文本类型使用用户设置的长度
      valueLength = field.maxLength;
    } else {
      // 其他类型使用固定长度
      valueLength = getFieldTypeFixedLength(field.type);
    }
    
    // 值需要引号包裹（JSON 字符串）
    valueLength += 2; // 开始和结束的引号
    
    total += overhead + labelLength + valueLength;
  }

  return total;
}

/**
 * 计算字符串的 UTF-8 字节长度
 */
function getUTF8ByteLength(str: string): number {
  let byteLength = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    if (char < 0x80) {
      byteLength += 1;
    } else if (char < 0x800) {
      byteLength += 2;
    } else if (char < 0xd800 || char >= 0xe000) {
      byteLength += 3;
    } else {
      i++;
      byteLength += 4;
    }
  }
  return byteLength;
}

/**
 * 计算 JSON 字符串的实际 UTF-8 字节长度
 * @param json JSON 字符串
 * @returns UTF-8 编码的字节长度
 */
export function getJSONByteLength(json: string): number {
  return getUTF8ByteLength(json);
}

/**
 * 验证 JSON 字符串是否超过最大字节限制
 * @param json JSON 字符串
 * @param maxBytes 最大字节数
 * @returns 是否超过限制
 */
export function validateJSONSize(json: string, maxBytes: number): boolean {
  const actualSize = getJSONByteLength(json);
  return actualSize <= maxBytes;
}

/**
 * 获取 JSON 大小信息（用于显示）
 */
export function getJSONSizeInfo(json: string, maxBytes: number) {
  const actualSize = getJSONByteLength(json);
  const percentage = maxBytes > 0 ? Math.round((actualSize / maxBytes) * 100) : 0;
  const isOverLimit = actualSize > maxBytes;

  return {
    actualSize,
    maxBytes,
    percentage,
    isOverLimit,
    remainingBytes: maxBytes - actualSize,
  };
}

