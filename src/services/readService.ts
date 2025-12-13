/**
 * 读取服务
 */

import { TagData, Template } from '../types';
import { readNFCTag } from './nfcService';
import { decodeJSON } from '../utils/json';
import { getTemplates, getTemplate } from './templateService';
import { saveTagRecord, getTagRecordById } from '../storage/tagStorage';
import { getPendingNotificationTaskByTagId, deletePendingNotificationTasksByTagId } from '../storage/notificationStorage';
import { createNotificationTasksFromRules } from './notificationRuleService';

/**
 * 从 NFC 标签读取数据
 * @returns 标签数据
 */
export async function readFromTag(): Promise<TagData> {
  return await readNFCTag();
}

/**
 * 匹配模板（根据字段 label 匹配）
 * @param tagData 标签数据
 * @returns 匹配的模板，如果未匹配则返回 null
 */
export async function matchTemplate(tagData: TagData): Promise<Template | null> {
  if (!tagData.data || Object.keys(tagData.data).length === 0) {
    return null;
  }

  // 获取所有模板
  const templates = await getTemplates();

  // 尝试匹配模板：检查标签数据中的 key 是否与模板中的字段 label 匹配
  for (const template of templates) {
    const tagKeys = Object.keys(tagData.data);
    const templateLabels = template.fields.map((f) => f.label);

    // 计算匹配度：标签中的 key 有多少个在模板中存在
    const matchedKeys = tagKeys.filter((key) => templateLabels.includes(key));
    const matchRatio = matchedKeys.length / templateLabels.length;

    // 如果匹配度超过 80%，认为匹配成功
    if (matchRatio >= 0.8) {
      return template;
    }
  }

  return null;
}

/**
 * 解析标签数据（JSON 字符串转换为数据对象）
 * @param json JSON 字符串
 * @returns 数据对象
 */
export function parseTagData(json: string): Record<string, string | number> {
  return decodeJSON(json);
}

/**
 * 格式化字段值显示（根据字段类型）
 */
export function formatFieldValue(field: { type: string; label: string }, value: string | number | boolean): string {
  if (value === undefined || value === null) {
    return '-';
  }

  // 统一转换为字符串进行处理
  const stringValue = String(value);

  switch (field.type) {
    case 'bool':
      const boolValue = value === true || value === 'true' || value === 1 || value === '1';
      return boolValue ? '是' : '否';

    case 'date':
      // 日期格式化：yyyy-MM-dd -> yyyy年MM月dd日
      if (/^\d{4}-\d{2}-\d{2}$/.test(stringValue)) {
        const parts = stringValue.split('-');
        if (parts.length === 3) {
          const [year, month, day] = parts;
          return `${year}年${month}月${day}日`;
        }
      }
      return stringValue;

    case 'time':
      // 时间格式化：HH:mm:ss -> HH时mm分ss秒
      if (/^\d{2}:\d{2}:\d{2}$/.test(stringValue)) {
        const parts = stringValue.split(':');
        if (parts.length === 3) {
          const [hours, minutes, seconds] = parts;
          return `${hours}时${minutes}分${seconds}秒`;
        }
      }
      return stringValue;

    case 'datetime':
      // 日期时间格式化：yyyy-MM-dd HH:mm:ss -> yyyy年MM月dd日 HH时mm分ss秒
      if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(stringValue)) {
        const [datePart, timePart] = stringValue.split(' ');
        if (datePart && timePart) {
          const dateParts = datePart.split('-');
          const timeParts = timePart.split(':');
          if (dateParts.length === 3 && timeParts.length === 3) {
            const [year, month, day] = dateParts;
            const [hours, minutes, seconds] = timeParts;
            return `${year}年${month}月${day}日 ${hours}时${minutes}分${seconds}秒`;
          }
        }
      }
      return stringValue;

    case 'integer':
    case 'float':
      // 数字格式化：添加千位分隔符
      if (typeof value === 'number') {
        return value.toLocaleString('zh-CN');
      }
      const num = parseFloat(stringValue);
      return isNaN(num) ? stringValue : num.toLocaleString('zh-CN');

    case 'text':
    default:
      return stringValue;
  }
}

/**
 * 处理读取后的操作：更新标签记录和检查通知任务
 * @param tagData 读取到的标签数据
 * @param template 匹配到的模板（可选）
 */
export async function handleAfterRead(
  tagData: TagData,
  template?: Template | null
): Promise<void> {
  if (!tagData.tagId) {
    console.log('标签没有 ID，跳过后续处理');
    return;
  }

  // 1. 更新标签记录
  if (template && tagData.data) {
    try {
      // 获取原有记录的创建时间
      let createdAt = new Date().toISOString();
      const existingRecord = await getTagRecordById(tagData.tagId);
      if (existingRecord) {
        createdAt = existingRecord.createdAt;
      }

      await saveTagRecord({
        id: tagData.tagId,
        templateId: template.id,
        data: tagData.data as Record<string, string | number | boolean>,
        jsonString: tagData.rawJSON,
        createdAt: createdAt,
        updatedAt: new Date().toISOString(),
      });
      console.log('标签记录已更新:', tagData.tagId);
    } catch (error) {
      console.error('更新标签记录失败:', error);
      // 不阻止后续处理
    }
  }

  // 2. 检查并更新待触发通知任务
  if (template && tagData.data) {
    try {
      // 先检查是否存在待触发通知
      const pendingTask = await getPendingNotificationTaskByTagId(tagData.tagId);
      
      if (pendingTask) {
        // 如果存在待触发通知，删除旧任务并根据新数据重新创建
        console.log('发现待触发通知任务，根据新数据更新:', pendingTask.id);
        
        // 删除旧任务
        try {
          await deletePendingNotificationTasksByTagId(tagData.tagId);
        } catch (error) {
          console.error('删除旧通知任务失败:', error);
        }
      }

      // 无论是否有待触发通知，都根据新数据创建通知任务
      // 这样即使之前没有通知任务，读取后也会创建新的通知任务
      try {
        const createdTasks = await createNotificationTasksFromRules(
          template,
          tagData.data as Record<string, string | number>,
          tagData.tagId
        );
        if (createdTasks.length > 0) {
          console.log(`已根据新数据创建/更新 ${createdTasks.length} 个通知任务`);
        } else {
          console.log('模板没有配置通知规则或没有符合条件的通知任务');
        }
      } catch (error) {
        console.error('创建新通知任务失败:', error);
      }
    } catch (error) {
      console.error('检查通知任务失败:', error);
      // 不阻止后续处理
    }
  }
}

