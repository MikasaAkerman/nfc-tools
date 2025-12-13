/**
 * 通知规则服务
 */

import { Template, Field, NotificationRule, NotificationTask } from '../types';
import { getNotificationRulesByTemplateId } from '../storage/notificationRuleStorage';
import { saveNotificationTask, deletePendingNotificationTasksByTagId } from '../storage/notificationStorage';
import { createNotification } from './notificationService';

/**
 * 替换通知标题中的字段占位符
 * 支持格式：{fieldLabel}
 * 例如："{上次浇水} 需要浇水" 会被替换为 "2024-01-01 需要浇水"
 */
function replaceFieldPlaceholders(
  text: string,
  template: Template,
  formData: Record<string, string | number>
): string {
  let result = text;

  // 替换所有字段占位符 {fieldLabel}
  template.fields.forEach((field) => {
    const value = formData[field.label];
    if (value !== undefined && value !== null) {
      const valueStr = String(value);
      // 替换 {fieldLabel}
      result = result.replace(new RegExp(`\\{${field.label}\\}`, 'g'), valueStr);
    }
  });

  return result;
}

/**
 * 根据规则创建通知任务
 * @param template 模板
 * @param formData 表单数据
 * @param tagId 可选的 NFC 标签 ID
 * @returns 创建的通知任务数组
 */
export async function createNotificationTasksFromRules(
  template: Template,
  formData: Record<string, string | number>,
  tagId?: string
): Promise<NotificationTask[]> {
  const tasks: NotificationTask[] = [];

  // 如果提供了 tagId，先删除该标签的旧待触发通知任务（确保同一标签只有一个待触发通知）
  if (tagId) {
    try {
      await deletePendingNotificationTasksByTagId(tagId);
      console.log(`已删除标签 ${tagId} 的旧待触发通知任务`);
    } catch (error) {
      console.error('删除旧通知任务失败:', error);
      // 继续执行，不阻止新任务创建
    }
  }

  // 获取该模板的所有启用规则
  const rules = await getNotificationRulesByTemplateId(template.id);

  if (rules.length === 0) {
    console.log('模板没有配置通知规则');
    return tasks;
  }

  for (const rule of rules) {
    // 检查字段是否存在
    const field = template.fields.find((f) => f.label === rule.fieldLabel);
    if (!field) {
      console.log(`规则 ${rule.id} 关联的字段 ${rule.fieldLabel} 不存在`);
      continue;
    }

    // 检查字段类型是否为日期或日期时间
    if (field.type !== 'date' && field.type !== 'datetime') {
      console.log(`规则 ${rule.id} 关联的字段 ${rule.fieldLabel} 类型不是日期或日期时间`);
      continue;
    }

    // 获取字段值
    const fieldValue = String(formData[rule.fieldLabel] || '');
    if (!fieldValue) {
      console.log(`规则 ${rule.id} 关联的字段 ${rule.fieldLabel} 没有值`);
      continue;
    }

    // 解析触发时间
    const [hours, minutes] = rule.triggerTime.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) {
      console.log(`规则 ${rule.id} 的触发时间格式错误: ${rule.triggerTime}`);
      continue;
    }

    // 计算触发日期时间
    let triggerDateTime: Date;
    try {
      if (field.type === 'date') {
        // 日期类型：使用字段值作为日期，加上触发时间
        const dateParts = fieldValue.split('-');
        if (dateParts.length !== 3) {
          throw new Error('日期格式错误');
        }
        triggerDateTime = new Date(
          parseInt(dateParts[0], 10),
          parseInt(dateParts[1], 10) - 1,
          parseInt(dateParts[2], 10),
          hours,
          minutes
        );
      } else {
        // 日期时间类型：解析日期时间，替换时间为触发时间
        const dateTimeParts = fieldValue.split(' ');
        if (dateTimeParts.length !== 2) {
          throw new Error('日期时间格式错误');
        }
        const dateParts = dateTimeParts[0].split('-');
        triggerDateTime = new Date(
          parseInt(dateParts[0], 10),
          parseInt(dateParts[1], 10) - 1,
          parseInt(dateParts[2], 10),
          hours,
          minutes
        );
      }

      // 如果触发时间已过期，不创建任务
      if (triggerDateTime <= new Date()) {
        console.log(`规则 ${rule.id} 的触发时间已过期`);
        continue;
      }
    } catch (error) {
      console.error(`解析触发日期时间失败:`, error);
      continue;
    }

    // 生成通知标题和内容（支持字段占位符）
    const title = replaceFieldPlaceholders(rule.title, template, formData);
    const body = replaceFieldPlaceholders(
      `提醒：${rule.title}，字段值：${fieldValue}`,
      template,
      formData
    );

    // 创建通知任务
    const task: NotificationTask = {
      id: `${rule.id}_${tagId || 'unknown'}_${Date.now()}`,
      ruleId: rule.id,
      tagId,
      templateId: template.id,
      fieldLabel: rule.fieldLabel,
      fieldValue,
      triggerDate: triggerDateTime.toISOString(),
      title,
      body,
      isTriggered: false,
      createdAt: new Date().toISOString(),
    };

    // 保存任务
    try {
      await saveNotificationTask(task);
      
      // 创建通知
      await createNotification(task);
      
      tasks.push(task);
      console.log('通知任务创建成功:', task.id);
    } catch (error) {
      console.error('创建通知任务失败:', error);
    }
  }

  return tasks;
}

/**
 * 检查并触发到期的通知任务
 * @param currentTime 当前时间（可选，默认使用当前时间）
 */
export async function checkAndTriggerScheduledNotifications(currentTime?: Date): Promise<void> {
  const now = currentTime || new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTimeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;

  // 获取所有待触发的任务
  const { getPendingNotificationTasks } = await import('../storage/notificationStorage');
  const { displayNotificationImmediately } = await import('./notificationService');
  const { markNotificationTaskAsTriggered } = await import('../storage/notificationStorage');
  const { getSettings } = await import('../storage/settingsStorage');

  // 检查应用设置
  const settings = await getSettings();
  if (!settings.notificationsEnabled) {
    console.log('通知已禁用，跳过检查通知任务');
    return;
  }

  const pendingTasks = await getPendingNotificationTasks();

  // 过滤出需要触发的任务
  // 检查逻辑：
  // 1. 精确匹配：触发日期已到，且触发时间匹配（精确到分钟）- 用于定时触发
  // 2. 过期处理：触发时间已过期但未触发 - 用于补发通知
  const tasksToTrigger = pendingTasks.filter((task) => {
    const triggerDate = new Date(task.triggerDate);
    const triggerHour = triggerDate.getHours();
    const triggerMinute = triggerDate.getMinutes();
    const triggerTimeStr = `${String(triggerHour).padStart(2, '0')}:${String(triggerMinute).padStart(2, '0')}`;

    // 检查日期是否已到（同一天或更早）
    const triggerDateOnly = new Date(triggerDate.getFullYear(), triggerDate.getMonth(), triggerDate.getDate());
    const nowDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 情况1：精确匹配时间（定时触发）
    if (triggerDateOnly <= nowDateOnly && triggerTimeStr === currentTimeStr) {
      return true;
    }

    // 情况2：触发时间已过期但未触发（补发通知，但只处理今天或昨天的任务，避免处理太旧的任务）
    const daysDiff = Math.floor((now.getTime() - triggerDate.getTime()) / (1000 * 60 * 60 * 24));
    if (triggerDate < now && daysDiff <= 1) {
      return true;
    }

    return false;
  });

  console.log(`找到 ${tasksToTrigger.length} 个需要触发的通知任务（当前时间：${currentTimeStr}）`);

  // 触发通知
  for (const task of tasksToTrigger) {
    try {
      // 立即显示通知
      await displayNotificationImmediately(task);

      // 标记任务为已触发（不删除，供后续查看）
      await markNotificationTaskAsTriggered(task.id);

      console.log('通知任务已触发:', task.id);
    } catch (error) {
      console.error('触发通知任务失败:', error, task.id);
    }
  }
}

