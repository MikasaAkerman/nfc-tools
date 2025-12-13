/**
 * 模板服务（业务逻辑层）
 */

import {
  saveTemplate,
  getAllTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
} from '../storage/templateStorage';
import { Template, Field, ChipType, FieldType } from '../types';
import { CHIP_CAPACITIES } from '../constants';
import { estimateJSONSize } from '../utils/jsonSize';
import { generateId, generateShortId } from '../utils/id';

/**
 * 创建模板
 */
export async function createTemplate(template: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>): Promise<Template> {
  // 验证字段
  validateTemplateFields(template.fields, template.maxBytes);

  const newTemplate: Template = {
    ...template,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await saveTemplate(newTemplate);
  return newTemplate;
}

/**
 * 更新模板
 */
export async function updateTemplateById(
  id: string,
  updates: Partial<Omit<Template, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<Template> {
  const existingTemplate = await getTemplateById(id);
  if (!existingTemplate) {
    throw new Error('模板不存在');
  }

  // 合并更新
  const updatedTemplate: Template = {
    ...existingTemplate,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  // 如果更新了字段或芯片类型，需要重新验证
  if (updates.fields || updates.chipType) {
    const maxBytes = updates.chipType
      ? CHIP_CAPACITIES[updates.chipType]
      : updatedTemplate.maxBytes;
    validateTemplateFields(updatedTemplate.fields, maxBytes);
    updatedTemplate.maxBytes = maxBytes;
  }

  await saveTemplate(updatedTemplate);
  return updatedTemplate;
}

/**
 * 删除模板
 */
export async function removeTemplate(id: string): Promise<void> {
  const template = await getTemplateById(id);
  if (!template) {
    throw new Error('模板不存在');
  }
  await deleteTemplate(id);
}

/**
 * 获取所有模板
 */
export async function getTemplates(): Promise<Template[]> {
  return await getAllTemplates();
}

/**
 * 获取模板
 */
export async function getTemplate(id: string): Promise<Template | null> {
  return await getTemplateById(id);
}

/**
 * 根据芯片类型获取最大容量
 */
export function getMaxBytesByChipType(chipType: ChipType): number {
  return CHIP_CAPACITIES[chipType];
}

/**
 * 验证模板字段
 */
function validateTemplateFields(fields: Field[], maxBytes: number): void {
  if (fields.length === 0) {
    throw new Error('模板至少需要一个字段');
  }

  // 检查字段 label 是否重复
  const labels = fields.map((f) => f.label);
  const uniqueLabels = new Set(labels);
  if (labels.length !== uniqueLabels.size) {
    throw new Error('字段 label 不能重复');
  }

  // 检查字段 label 是否为空
  for (const field of fields) {
    if (!field.label || !field.label.trim()) {
      throw new Error('字段 label 不能为空');
    }
    if (field.maxLength <= 0) {
      throw new Error(`字段 "${field.label}" 的最大长度必须大于 0`);
    }
  }

  // 估算 JSON 大小
  const estimatedSize = estimateJSONSize(fields);
  if (estimatedSize > maxBytes) {
    throw new Error(
      `字段配置超出容量限制（预计 ${estimatedSize} 字节，最大 ${maxBytes} 字节）`
    );
  }
}

/**
 * 创建新字段
 */
export function createField(field: Omit<Field, 'id'>): Field {
  return {
    ...field,
    id: generateId(),
  };
}

/**
 * 验证字段配置
 */
export function validateField(field: Omit<Field, 'id'>): void {
  if (!field.label || !field.label.trim()) {
    throw new Error('字段 label 不能为空');
  }
  
  if (field.type === 'text') {
    // 文本类型需要设置长度
    if (field.maxLength <= 0) {
      throw new Error('文本字段的最大长度必须大于 0');
    }
    if (field.maxLength > 1000) {
      throw new Error('文本字段的最大长度不能超过 1000');
    }
  } else {
    // 其他类型长度固定，不需要验证 maxLength
    // 但为了统一，仍然保留 maxLength 字段
  }
}

/**
 * 根据字段类型获取默认长度
 */
export function getDefaultFieldLength(type: FieldType): number {
  switch (type) {
    case 'integer':
      return 11; // 整数固定长度
    case 'float':
      return 15; // 小数固定长度
    case 'bool':
      return 5; // 布尔值固定长度（true/false）
    case 'date':
      return 10; // 日期固定长度 yyyy-MM-dd
    case 'time':
      return 8; // 时间固定长度 HH:mm:ss
    case 'datetime':
      return 19; // 日期时间固定长度 yyyy-MM-dd HH:mm:ss
    case 'text':
      return 50; // 文本类型默认长度
    default:
      return 50;
  }
}

