/**
 * CSV 编码/解码工具
 */

/**
 * CSV 转义处理
 * 如果值包含逗号、换行符或引号，需要用引号包裹，并转义引号
 */
function escapeCSVValue(value: string): string {
  // 如果包含逗号、换行符或引号，需要用引号包裹
  if (value.includes(',') || value.includes('\n') || value.includes('"')) {
    // 转义引号：将 " 替换为 ""
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * CSV 反转义处理
 */
function unescapeCSVValue(value: string): string {
  // 如果以引号开头和结尾，说明被转义过
  if (value.startsWith('"') && value.endsWith('"')) {
    // 移除首尾引号，并将 "" 替换为 "
    return value.slice(1, -1).replace(/""/g, '"');
  }
  return value;
}

/**
 * 将数据对象编码为 CSV 字符串
 * @param data 数据对象，键值对
 * @returns CSV 格式字符串
 */
export function encodeCSV(data: Record<string, string | number>): string {
  const lines: string[] = [];

  for (const [key, value] of Object.entries(data)) {
    // 将值转换为字符串
    const valueStr = String(value);
    // 转义 key 和 value
    const escapedKey = escapeCSVValue(key);
    const escapedValue = escapeCSVValue(valueStr);
    // 格式：key,value
    lines.push(`${escapedKey},${escapedValue}`);
  }

  return lines.join('\n');
}

/**
 * 将 CSV 字符串解码为数据对象
 * @param csv CSV 格式字符串
 * @returns 数据对象
 */
export function decodeCSV(csv: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = csv.split('\n');

  for (const line of lines) {
    // 跳过空行
    if (!line.trim()) {
      continue;
    }

    // 解析 CSV 行
    // 需要考虑引号包裹的情况
    let key = '';
    let value = '';
    let current = '';
    let inQuotes = false;
    let isKey = true;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // 转义的引号
          current += '"';
          i++; // 跳过下一个引号
        } else {
          // 切换引号状态
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        // 遇到逗号且不在引号内，说明 key 结束
        if (isKey) {
          key = current.trim();
          current = '';
          isKey = false;
        } else {
          // value 结束（理论上不应该有多个逗号，但为了健壮性处理）
          value = current.trim();
          current = '';
        }
      } else {
        current += char;
      }
    }

    // 处理最后一个值
    if (isKey) {
      key = current.trim();
    } else {
      value = current.trim();
    }

    // 反转义
    if (key) {
      result[unescapeCSVValue(key)] = value ? unescapeCSVValue(value) : '';
    }
  }

  return result;
}

/**
 * 验证 CSV 字符串格式是否正确
 */
export function validateCSV(csv: string): boolean {
  try {
    decodeCSV(csv);
    return true;
  } catch {
    return false;
  }
}

