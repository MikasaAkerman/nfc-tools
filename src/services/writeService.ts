/**
 * 写入服务
 */

import { Template, Field } from '../types';
import { encodeJSON } from '../utils/json';
import { getJSONByteLength, validateJSONSize } from '../utils/jsonSize';
import { writeNFCTag } from './nfcService';
import { getToday } from '../utils/date';

/**
 * 根据模板和表单数据生成 JSON 字符串
 * @param template 模板
 * @param formData 表单数据（key 为字段的 label，value 为字段值）
 * @returns JSON 字符串
 */
export function generateJSONFromForm(
  template: Template,
  formData: Record<string, string | number | boolean>
): string {
  // 构建数据对象，使用字段的 label 作为 JSON 的 key
  const data: Record<string, string | number> = {};

  for (const field of template.fields) {
    const value = formData[field.label];
    
    if (value === undefined || value === null) {
      // 如果字段没有值，跳过或使用空字符串
      continue;
    }

    // 根据字段类型转换值
    let convertedValue: string | number;
    
    switch (field.type) {
      case 'integer':
        convertedValue = typeof value === 'number' ? value : parseInt(String(value), 10);
        if (isNaN(convertedValue)) {
          throw new Error(`字段 "${field.label}" 必须是整数`);
        }
        break;
      case 'float':
        convertedValue = typeof value === 'number' ? value : parseFloat(String(value));
        if (isNaN(convertedValue)) {
          throw new Error(`字段 "${field.label}" 必须是数字`);
        }
        break;
      case 'bool':
        // 布尔值转换为字符串 "true" 或 "false"
        convertedValue = value === true || value === 'true' || value === 1 || value === '1' ? 'true' : 'false';
        break;
      case 'date':
      case 'time':
      case 'datetime':
        // 日期时间类型保持字符串格式
        convertedValue = String(value);
        break;
      case 'text':
      default:
        // 文本类型保持字符串
        convertedValue = String(value);
        break;
    }

    data[field.label] = convertedValue;
  }

  // 编码为 JSON 字符串
  return encodeJSON(data);
}

/**
 * 写入数据到 NFC 标签
 * @param template 模板
 * @param formData 表单数据
 * @param expectedTagId 可选的预期标签ID，如果提供则在写入前校验
 * @returns Promise<string> 返回标签ID
 */
export async function writeToTag(
  template: Template,
  formData: Record<string, string | number | boolean>,
  expectedTagId?: string
): Promise<string> {
  // 生成 JSON 字符串
  const jsonString = generateJSONFromForm(template, formData);

  // 校验容量
  if (!validateJSONSize(jsonString, template.maxBytes)) {
    const actualSize = getJSONByteLength(jsonString);
    throw new Error(
      `数据太大（${actualSize} 字节），超过标签容量（${template.maxBytes} 字节）`
    );
  }

  // 写入标签并返回标签ID
  return await writeNFCTag(jsonString, template.maxBytes, expectedTagId);
}

/**
 * 验证表单数据
 * @param template 模板
 * @param formData 表单数据
 * @returns 验证错误信息数组，空数组表示验证通过
 */
export function validateFormData(
  template: Template,
  formData: Record<string, string | number | boolean>
): string[] {
  const errors: string[] = [];

  for (const field of template.fields) {
    const value = formData[field.label];
    const isEmpty = value === undefined || value === null || value === '';

    // 检查必填（目前所有字段都视为必填，可以根据需要扩展）
    if (isEmpty) {
      errors.push(`字段 "${field.label}" 不能为空`);
      continue;
    }

    // 根据字段类型验证
    switch (field.type) {
      case 'text':
        const textValue = String(value);
        if (textValue.length > field.maxLength) {
          errors.push(`字段 "${field.label}" 长度不能超过 ${field.maxLength} 字符`);
        }
        break;

      case 'integer':
        const intValue = typeof value === 'number' ? value : parseInt(String(value), 10);
        if (isNaN(intValue)) {
          errors.push(`字段 "${field.label}" 必须是整数`);
        } else {
          // 校验整数长度（固定 11 字节）
          const intStr = String(intValue);
          if (intStr.length > 11) {
            errors.push(`字段 "${field.label}" 长度超出限制（最大 11 字符）`);
          }
        }
        break;

      case 'float':
        const floatValue = typeof value === 'number' ? value : parseFloat(String(value));
        if (isNaN(floatValue)) {
          errors.push(`字段 "${field.label}" 必须是数字`);
        } else {
          // 校验小数长度（固定 15 字节）
          const floatStr = String(floatValue);
          if (floatStr.length > 15) {
            errors.push(`字段 "${field.label}" 长度超出限制（最大 15 字符）`);
          }
        }
        break;


      case 'date':
        // 验证日期格式 yyyy-MM-dd
        const dateValue = String(value);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
          errors.push(`字段 "${field.label}" 必须是日期格式（yyyy-MM-dd）`);
        } else {
          // 校验日期长度（固定 10 字节）
          if (dateValue.length !== 10) {
            errors.push(`字段 "${field.label}" 长度不符合要求（应为 10 字符）`);
          }
        }
        break;

      case 'time':
        // 验证时间格式 HH:mm:ss
        const timeValue = String(value);
        if (!/^\d{2}:\d{2}:\d{2}$/.test(timeValue)) {
          errors.push(`字段 "${field.label}" 必须是时间格式（HH:mm:ss）`);
        } else {
          // 校验时间长度（固定 8 字节）
          if (timeValue.length !== 8) {
            errors.push(`字段 "${field.label}" 长度不符合要求（应为 8 字符）`);
          }
        }
        break;

      case 'datetime':
        // 验证日期时间格式 yyyy-MM-dd HH:mm:ss
        const datetimeValue = String(value);
        if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(datetimeValue)) {
          errors.push(`字段 "${field.label}" 必须是日期时间格式（yyyy-MM-dd HH:mm:ss）`);
        } else {
          // 校验日期时间长度（固定 19 字节）
          if (datetimeValue.length !== 19) {
            errors.push(`字段 "${field.label}" 长度不符合要求（应为 19 字符）`);
          }
        }
        break;

      case 'bool':
        // 验证布尔值格式
        const boolValue = value === true || value === 'true' || value === 1 || value === '1';
        const boolStr = boolValue ? 'true' : 'false';
        // 布尔值固定长度为 5（false 更长）
        if (boolStr.length > 5) {
          errors.push(`字段 "${field.label}" 长度超出限制（最大 5 字符）`);
        }
        break;
    }
  }

  return errors;
}

/**
 * 获取字段的默认值
 */
export function getFieldDefaultValue(field: Field): string | number | boolean {
  switch (field.type) {
    case 'integer':
      return 0;
    case 'float':
      return 0;
    case 'bool':
      return false;
    case 'date':
      return getToday();
    case 'time':
      return '00:00:00';
    case 'datetime':
      return `${getToday()} 00:00:00`;
    case 'text':
    default:
      return '';
  }
}

