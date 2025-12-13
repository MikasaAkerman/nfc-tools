/**
 * 标签存储服务
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TagRecord } from '../types';
import { STORAGE_KEYS } from '../constants';

/**
 * 保存标签记录
 */
export async function saveTagRecord(tagRecord: TagRecord): Promise<void> {
  try {
    const tags = await getAllTagRecords();
    const existingIndex = tags.findIndex((t) => t.id === tagRecord.id);

    if (existingIndex >= 0) {
      // 更新现有标签
      tags[existingIndex] = {
        ...tagRecord,
        updatedAt: new Date().toISOString(),
      };
    } else {
      // 添加新标签
      tags.push({
        ...tagRecord,
        createdAt: tagRecord.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    await AsyncStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(tags));
  } catch (error) {
    console.error('保存标签记录失败:', error);
    throw new Error('保存标签记录失败');
  }
}

/**
 * 获取所有标签记录
 */
export async function getAllTagRecords(): Promise<TagRecord[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TAGS);
    if (!data) {
      return [];
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('获取标签记录失败:', error);
    return [];
  }
}

/**
 * 根据ID获取标签记录
 */
export async function getTagRecordById(id: string): Promise<TagRecord | null> {
  try {
    const tags = await getAllTagRecords();
    return tags.find((t) => t.id === id) || null;
  } catch (error) {
    console.error('获取标签记录失败:', error);
    return null;
  }
}

/**
 * 删除标签记录
 */
export async function deleteTagRecord(id: string): Promise<void> {
  try {
    const tags = await getAllTagRecords();
    const filtered = tags.filter((t) => t.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(filtered));
  } catch (error) {
    console.error('删除标签记录失败:', error);
    throw new Error('删除标签记录失败');
  }
}

/**
 * 清空所有标签记录
 */
export async function clearAllTagRecords(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.TAGS);
  } catch (error) {
    console.error('清空标签记录失败:', error);
    throw new Error('清空标签记录失败');
  }
}

