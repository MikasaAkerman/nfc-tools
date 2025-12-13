/**
 * 通知规则存储服务
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationRule } from '../types';
import { STORAGE_KEYS } from '../constants';

/**
 * 保存通知规则
 */
export async function saveNotificationRule(rule: NotificationRule): Promise<void> {
  try {
    const rules = await getAllNotificationRules();
    const existingIndex = rules.findIndex((r) => r.id === rule.id);

    if (existingIndex >= 0) {
      // 更新现有规则
      rules[existingIndex] = {
        ...rule,
        updatedAt: new Date().toISOString(),
      };
    } else {
      // 添加新规则
      rules.push(rule);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_RULES, JSON.stringify(rules));
  } catch (error) {
    console.error('保存通知规则失败:', error);
    throw new Error('保存通知规则失败');
  }
}

/**
 * 获取所有通知规则
 */
export async function getAllNotificationRules(): Promise<NotificationRule[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_RULES);
    if (!data) {
      return [];
    }
    return JSON.parse(data) as NotificationRule[];
  } catch (error) {
    console.error('读取通知规则列表失败:', error);
    return [];
  }
}

/**
 * 根据 ID 获取通知规则
 */
export async function getNotificationRuleById(id: string): Promise<NotificationRule | null> {
  try {
    const rules = await getAllNotificationRules();
    return rules.find((r) => r.id === id) || null;
  } catch (error) {
    console.error('读取通知规则失败:', error);
    return null;
  }
}

/**
 * 根据模板 ID 获取通知规则
 */
export async function getNotificationRulesByTemplateId(
  templateId: string
): Promise<NotificationRule[]> {
  try {
    const rules = await getAllNotificationRules();
    return rules.filter((r) => r.templateId === templateId && r.isEnabled);
  } catch (error) {
    console.error('根据模板 ID 读取通知规则失败:', error);
    return [];
  }
}

/**
 * 更新通知规则
 */
export async function updateNotificationRule(
  id: string,
  updates: Partial<Omit<NotificationRule, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  try {
    const rules = await getAllNotificationRules();
    const index = rules.findIndex((r) => r.id === id);

    if (index < 0) {
      throw new Error('通知规则不存在');
    }

    rules[index] = {
      ...rules[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_RULES, JSON.stringify(rules));
  } catch (error) {
    console.error('更新通知规则失败:', error);
    throw new Error('更新通知规则失败');
  }
}

/**
 * 删除通知规则
 */
export async function deleteNotificationRule(id: string): Promise<void> {
  try {
    const rules = await getAllNotificationRules();
    const filtered = rules.filter((r) => r.id !== id);

    if (filtered.length === rules.length) {
      throw new Error('通知规则不存在');
    }

    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_RULES, JSON.stringify(filtered));
  } catch (error) {
    console.error('删除通知规则失败:', error);
    throw new Error('删除通知规则失败');
  }
}

/**
 * 清空所有通知规则
 */
export async function clearAllNotificationRules(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.NOTIFICATION_RULES);
  } catch (error) {
    console.error('清空通知规则失败:', error);
    throw new Error('清空通知规则失败');
  }
}

