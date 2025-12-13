/**
 * CSV 大小估算和校验工具
 */

import { Field } from '../types';

/**
 * 估算 CSV 的最大可能大小（字节）
 * 计算公式：每个字段的 key + 逗号 + maxLength + 换行符
 * @param fields 字段数组
 * @returns 估算的最大字节数
 */
export function estimateCSVSize(fields: Field[]): number {
  let total = 0;

  for (const field of fields) {
    // label + 逗号 + maxLength + 换行符
    // 考虑转义情况，最坏情况下每个字符可能需要转义（虽然实际不会）
    // 保守估算：label 长度 + 1(逗号) + maxLength + 1(换行符)
    const lineSize = field.label.length + 1 + field.maxLength + 1;
    total += lineSize;
  }

  return total;
}

/**
 * 计算 CSV 字符串的实际 UTF-8 字节长度
 * @param csv CSV 字符串
 * @returns UTF-8 编码的字节长度
 */
export function getCSVByteLength(csv: string): number {
  // React Native 环境：使用 encodeURIComponent 来计算 UTF-8 字节长度
  // encodeURIComponent 会将非 ASCII 字符编码为 UTF-8 的百分比编码
  // 通过计算编码后的长度可以准确得到 UTF-8 字节数
  try {
    // 对于 ASCII 字符，encodeURIComponent 不会改变
    // 对于非 ASCII 字符，会编码为 %XX 形式（3 个字符代表 1 个字节）
    // 但这种方法不准确，因为 %XX 本身是 3 个字符
    // 更好的方法是直接计算 UTF-8 字节数
    
    // 使用更准确的方法：遍历字符串，计算每个字符的 UTF-8 字节数
    let byteLength = 0;
    for (let i = 0; i < csv.length; i++) {
      const char = csv.charCodeAt(i);
      if (char < 0x80) {
        // ASCII 字符：1 字节
        byteLength += 1;
      } else if (char < 0x800) {
        // 2 字节字符（如拉丁字符）
        byteLength += 2;
      } else if (char < 0xd800 || char >= 0xe000) {
        // 3 字节字符（如中文）
        byteLength += 3;
      } else {
        // 代理对（4 字节，如某些 emoji）
        i++; // 跳过下一个字符（代理对的第二部分）
        byteLength += 4;
      }
    }
    return byteLength;
  } catch {
    // 降级方案：返回字符串长度的 2 倍（保守估算，中文通常占 3 字节）
    return csv.length * 2;
  }
}

/**
 * 验证 CSV 字符串是否超过最大字节限制
 * @param csv CSV 字符串
 * @param maxBytes 最大字节数
 * @returns 是否超过限制
 */
export function validateCSVSize(csv: string, maxBytes: number): boolean {
  const actualSize = getCSVByteLength(csv);
  return actualSize <= maxBytes;
}

/**
 * 获取 CSV 大小信息（用于显示）
 */
export function getCSVSizeInfo(csv: string, maxBytes: number) {
  const actualSize = getCSVByteLength(csv);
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

