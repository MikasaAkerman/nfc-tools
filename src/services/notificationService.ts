/**
 * 通知服务
 */

import notifee, { AndroidImportance, EventType, TriggerType } from '@notifee/react-native';
import { Platform } from 'react-native';
import { NotificationTask } from '../types';
import { getSettings } from '../storage/settingsStorage';

/**
 * 初始化通知服务
 */
export async function initNotificationService(): Promise<void> {
  try {
    // 创建默认通知渠道（Android）
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: 'reminder',
        name: '提醒通知',
        importance: AndroidImportance.HIGH,
        sound: 'default',
        vibration: true,
      });
    }
  } catch (error) {
    console.error('初始化通知服务失败:', error);
  }
}

/**
 * 请求通知权限
 * @returns 是否已授予权限
 */
export async function requestNotificationPermission(): Promise<boolean> {
  try {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= 1; // 1 = AUTHORIZED, 2 = PROVISIONAL
  } catch (error) {
    console.error('请求通知权限失败:', error);
    return false;
  }
}

/**
 * 检查通知权限
 * @returns 是否已授予权限
 */
export async function checkNotificationPermission(): Promise<boolean> {
  try {
    // 通过请求权限来检查（如果已授权，不会再次弹出）
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= 1;
  } catch (error) {
    console.error('检查通知权限失败:', error);
    return false;
  }
}

/**
 * 创建本地通知
 * @param task 通知任务
 * @returns 通知 ID
 */
export async function createNotification(task: NotificationTask): Promise<string | null> {
  try {
    // 检查应用设置
    const settings = await getSettings();
    if (!settings.notificationsEnabled) {
      console.log('通知已禁用，跳过创建通知');
      return null;
    }

    // 检查权限
    const hasPermission = await checkNotificationPermission();
    if (!hasPermission) {
      console.log('没有通知权限，跳过创建通知');
      return null;
    }

    // 解析触发日期
    const triggerDate = new Date(task.triggerDate);
    const now = new Date();

    // 如果触发日期已过期，不创建通知
    if (triggerDate <= now) {
      console.log('触发日期已过期，跳过创建通知');
      return null;
    }

    // 创建通知
    const notificationId = await notifee.createTriggerNotification(
      {
        id: task.id,
        title: task.title,
        body: task.body,
        android: {
          channelId: 'reminder',
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
        },
        data: {
          taskId: task.id,
        },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: triggerDate.getTime(),
      }
    );

    console.log('通知创建成功，ID:', notificationId);
    return notificationId;
  } catch (error) {
    console.error('创建通知失败:', error);
    return null;
  }
}

/**
 * 立即显示通知（用于已到期的提醒任务）
 * @param task 通知任务
 * @returns 通知 ID
 */
export async function displayNotificationImmediately(task: NotificationTask): Promise<string | null> {
  try {
    // 检查应用设置
    const settings = await getSettings();
    if (!settings.notificationsEnabled) {
      console.log('通知已禁用，跳过显示通知');
      return null;
    }

    // 检查权限
    const hasPermission = await checkNotificationPermission();
    if (!hasPermission) {
      console.log('没有通知权限，跳过显示通知');
      return null;
    }

    // 立即显示通知
    const notificationId = await notifee.displayNotification({
      id: task.id,
      title: task.title,
      body: task.body,
      android: {
        channelId: 'reminder',
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
        },
      },
      data: {
        taskId: task.id,
      },
    });

    console.log('通知已立即显示，ID:', notificationId);
    return notificationId;
  } catch (error) {
    console.error('显示通知失败:', error);
    return null;
  }
}

/**
 * 取消通知
 * @param notificationId 通知 ID
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await notifee.cancelNotification(notificationId);
    console.log('通知已取消，ID:', notificationId);
  } catch (error) {
    console.error('取消通知失败:', error);
  }
}

/**
 * 取消所有通知
 */
export async function cancelAllNotifications(): Promise<void> {
  try {
    await notifee.cancelAllNotifications();
    console.log('所有通知已取消');
  } catch (error) {
    console.error('取消所有通知失败:', error);
  }
}

/**
 * 设置通知点击处理
 */
export function setupNotificationHandlers(
  onNotificationPress?: (taskId: string) => void
): void {
  // 监听通知点击事件
  notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS) {
      const taskId = detail.notification?.data?.taskId as string | undefined;
      if (taskId && onNotificationPress) {
        onNotificationPress(taskId);
      }
    }
  });

  // 监听后台通知点击事件
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const taskId = detail.notification?.data?.taskId as string | undefined;
      if (taskId && onNotificationPress) {
        onNotificationPress(taskId);
      }
    }
  });
}

/**
 * 获取所有已调度的通知
 */
export async function getAllScheduledNotifications(): Promise<string[]> {
  try {
    const notifications = await notifee.getTriggerNotifications();
    return notifications.map((n) => n.notification.id || '');
  } catch (error) {
    console.error('获取已调度通知失败:', error);
    return [];
  }
}

