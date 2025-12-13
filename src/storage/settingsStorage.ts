/**
 * 应用设置存储服务
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings } from '../types';
import { STORAGE_KEYS } from '../constants';

/**
 * 默认设置
 */
const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  backgroundSyncEnabled: true,
};

/**
 * 获取应用设置
 */
export async function getSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) {
      return DEFAULT_SETTINGS;
    }
    const settings = JSON.parse(data) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...settings,
    };
  } catch (error) {
    console.error('读取设置失败:', error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * 保存应用设置
 */
export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  try {
    const currentSettings = await getSettings();
    const newSettings: AppSettings = {
      ...currentSettings,
      ...settings,
    };
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
  } catch (error) {
    console.error('保存设置失败:', error);
    throw new Error('保存设置失败');
  }
}

/**
 * 重置设置为默认值
 */
export async function resetSettings(): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  } catch (error) {
    console.error('重置设置失败:', error);
    throw new Error('重置设置失败');
  }
}

