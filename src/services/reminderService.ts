/**
 * 提醒服务
 */

import { Template, NotificationTask } from '../types';
import { addDays, getToday } from '../utils/date';
import { saveNotificationTask, getNotificationTasksByTemplateId, deleteNotificationTask } from '../storage/notificationStorage';
import { createNotification, cancelNotification } from './notificationService';

/**
 * 计算下次提醒日期
 * @param lastDate 上次日期（格式：yyyy-MM-dd）
 * @param cycleDays 周期天数
 * @returns 下次提醒日期（格式：yyyy-MM-dd）
 */
export function calculateNextReminderDate(lastDate: string, cycleDays: number): string {
  try {
    return addDays(lastDate, cycleDays);
  } catch (error) {
    console.error('计算提醒日期失败:', error);
    // 如果计算失败，返回今天
    return getToday();
  }
}

/**
 * 创建提醒任务
 * 注意：此函数已废弃，提醒任务应通过通知规则创建
 * @deprecated 使用 createNotificationTasksFromRules 代替
 */
export async function createReminderTasks(
  template: Template,
  formData: Record<string, string | number>,
  tagId?: string
): Promise<NotificationTask[]> {
  // 提醒任务现在通过通知规则创建，此函数不再使用
  console.warn('createReminderTasks 已废弃，请使用通知规则创建提醒任务');
  return [];
}

/**
 * 更新提醒任务（当标签数据更新时）
 * @param template 模板
 * @param formData 新的表单数据
 * @param tagId 可选的 NFC 标签 ID
 */
export async function updateReminderTasks(
  template: Template,
  formData: Record<string, string | number>,
  tagId?: string
): Promise<void> {
  // 先删除该模板的旧提醒任务
  const oldTasks = await getNotificationTasksByTemplateId(template.id);
  for (const oldTask of oldTasks) {
    try {
      await deleteNotificationTask(oldTask.id);
      await cancelNotification(oldTask.id);
    } catch (error) {
      console.error('删除旧提醒任务失败:', error);
    }
  }

  // 创建新的提醒任务
  await createReminderTasks(template, formData, tagId);
}

/**
 * 获取标签的提醒信息
 * 注意：此函数已废弃，提醒信息应通过通知规则获取
 * @deprecated 提醒信息现在通过通知规则管理
 */
export function getReminderInfo(
  template: Template,
  formData: Record<string, string | number>
): Array<{
  title: string;
  lastDate: string;
  nextDate: string;
  cycleDays: number;
  isOverdue: boolean;
}> {
  // 提醒信息现在通过通知规则管理，此函数不再使用
  console.warn('getReminderInfo 已废弃，提醒信息应通过通知规则获取');
  return [];
}

