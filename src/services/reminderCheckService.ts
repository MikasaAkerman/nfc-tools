/**
 * 提醒任务检查服务
 * 用于每日检查待触发的提醒任务
 */

import { checkAndTriggerScheduledNotifications } from './notificationRuleService';

/**
 * 检查并触发待触发的提醒任务
 */
export async function checkAndTriggerReminders(): Promise<void> {
  try {
    // 使用新的基于规则的检查逻辑
    await checkAndTriggerScheduledNotifications();
  } catch (error) {
    console.error('检查提醒任务失败:', error);
  }
}

