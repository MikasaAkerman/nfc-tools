/**
 * JSON 编码/解码工具
 */

/**
 * 将数据对象编码为 JSON 字符串
 * @param data 数据对象，键值对
 * @returns JSON 格式字符串
 */
export function encodeJSON(data: Record<string, string | number>): string {
  try {
    return JSON.stringify(data);
  } catch (error) {
    console.error('JSON 编码失败:', error);
    throw new Error('JSON 编码失败');
  }
}

/**
 * 将 JSON 字符串解码为数据对象
 * @param json JSON 格式字符串
 * @returns 数据对象
 */
export function decodeJSON(json: string): Record<string, string | number> {
  try {
    const parsed = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new Error('无效的 JSON 格式');
    }
    return parsed as Record<string, string | number>;
  } catch (error) {
    console.error('JSON 解码失败:', error);
    throw new Error('JSON 解码失败');
  }
}

/**
 * 验证 JSON 字符串格式是否正确
 */
export function validateJSON(json: string): boolean {
  try {
    JSON.parse(json);
    return true;
  } catch {
    return false;
  }
}

