/**
 * 通知任务存储服务
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationTask } from '../types';
import { STORAGE_KEYS } from '../constants';

/**
 * 保存通知任务
 */
export async function saveNotificationTask(task: NotificationTask): Promise<void> {
  try {
    const tasks = await getAllNotificationTasks();
    const existingIndex = tasks.findIndex((t) => t.id === task.id);

    if (existingIndex >= 0) {
      // 更新现有任务
      tasks[existingIndex] = task;
    } else {
      // 添加新任务
      tasks.push(task);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_TASKS, JSON.stringify(tasks));
  } catch (error) {
    console.error('保存通知任务失败:', error);
    throw new Error('保存通知任务失败');
  }
}

/**
 * 获取所有通知任务
 */
export async function getAllNotificationTasks(): Promise<NotificationTask[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATION_TASKS);
    if (!data) {
      return [];
    }
    return JSON.parse(data) as NotificationTask[];
  } catch (error) {
    console.error('读取通知任务列表失败:', error);
    return [];
  }
}

/**
 * 根据 ID 获取通知任务
 */
export async function getNotificationTaskById(id: string): Promise<NotificationTask | null> {
  try {
    const tasks = await getAllNotificationTasks();
    return tasks.find((t) => t.id === id) || null;
  } catch (error) {
    console.error('读取通知任务失败:', error);
    return null;
  }
}

/**
 * 获取待触发的通知任务（未触发且触发日期已到）
 */
export async function getPendingNotificationTasks(): Promise<NotificationTask[]> {
  try {
    const tasks = await getAllNotificationTasks();
    const now = new Date().toISOString();
    return tasks.filter(
      (task) => !task.isTriggered && task.triggerDate <= now
    );
  } catch (error) {
    console.error('读取待触发通知任务失败:', error);
    return [];
  }
}

/**
 * 根据模板 ID 获取通知任务
 */
export async function getNotificationTasksByTemplateId(
  templateId: string
): Promise<NotificationTask[]> {
  try {
    const tasks = await getAllNotificationTasks();
    return tasks.filter((t) => t.templateId === templateId);
  } catch (error) {
    console.error('根据模板 ID 读取通知任务失败:', error);
    return [];
  }
}

/**
 * 更新通知任务
 */
export async function updateNotificationTask(
  id: string,
  updates: Partial<Omit<NotificationTask, 'id' | 'createdAt'>>
): Promise<void> {
  try {
    const tasks = await getAllNotificationTasks();
    const index = tasks.findIndex((t) => t.id === id);

    if (index < 0) {
      throw new Error('通知任务不存在');
    }

    tasks[index] = {
      ...tasks[index],
      ...updates,
    };

    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_TASKS, JSON.stringify(tasks));
  } catch (error) {
    console.error('更新通知任务失败:', error);
    throw new Error('更新通知任务失败');
  }
}

/**
 * 删除通知任务
 */
export async function deleteNotificationTask(id: string): Promise<void> {
  try {
    const tasks = await getAllNotificationTasks();
    const filtered = tasks.filter((t) => t.id !== id);

    if (filtered.length === tasks.length) {
      throw new Error('通知任务不存在');
    }

    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_TASKS, JSON.stringify(filtered));
  } catch (error) {
    console.error('删除通知任务失败:', error);
    throw new Error('删除通知任务失败');
  }
}

/**
 * 标记通知任务为已触发
 */
export async function markNotificationTaskAsTriggered(id: string): Promise<void> {
  await updateNotificationTask(id, { 
    isTriggered: true,
    triggeredAt: new Date().toISOString(),
  });
}

/**
 * 根据标签 ID 获取待触发的通知任务
 */
export async function getPendingNotificationTaskByTagId(tagId: string): Promise<NotificationTask | null> {
  try {
    const tasks = await getAllNotificationTasks();
    const now = new Date().toISOString();
    const pendingTask = tasks.find(
      (task) => task.tagId === tagId && !task.isTriggered && task.triggerDate > now
    );
    return pendingTask || null;
  } catch (error) {
    console.error('根据标签 ID 读取待触发通知任务失败:', error);
    return null;
  }
}

/**
 * 删除指定标签的所有待触发通知任务
 */
export async function deletePendingNotificationTasksByTagId(tagId: string): Promise<void> {
  try {
    const tasks = await getAllNotificationTasks();
    const now = new Date().toISOString();
    // 只删除未触发且触发日期未到的任务
    const filtered = tasks.filter(
      (task) => !(task.tagId === tagId && !task.isTriggered && task.triggerDate > now)
    );
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATION_TASKS, JSON.stringify(filtered));
  } catch (error) {
    console.error('删除标签待触发通知任务失败:', error);
    throw new Error('删除标签待触发通知任务失败');
  }
}

/**
 * 清空所有通知任务
 */
export async function clearAllNotificationTasks(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.NOTIFICATION_TASKS);
  } catch (error) {
    console.error('清空通知任务失败:', error);
    throw new Error('清空通知任务失败');
  }
}

