/**
 * 模板存储服务
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Template } from '../types';
import { STORAGE_KEYS } from '../constants';

/**
 * 保存模板
 */
export async function saveTemplate(template: Template): Promise<void> {
  try {
    const templates = await getAllTemplates();
    const existingIndex = templates.findIndex((t) => t.id === template.id);

    if (existingIndex >= 0) {
      // 更新现有模板
      templates[existingIndex] = {
        ...template,
        updatedAt: new Date().toISOString(),
      };
    } else {
      // 添加新模板
      templates.push({
        ...template,
        createdAt: template.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    await AsyncStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  } catch (error) {
    console.error('保存模板失败:', error);
    throw new Error('保存模板失败');
  }
}

/**
 * 获取所有模板
 */
export async function getAllTemplates(): Promise<Template[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TEMPLATES);
    if (!data) {
      return [];
    }
    return JSON.parse(data) as Template[];
  } catch (error) {
    console.error('读取模板列表失败:', error);
    return [];
  }
}

/**
 * 根据 ID 获取模板
 */
export async function getTemplateById(id: string): Promise<Template | null> {
  try {
    const templates = await getAllTemplates();
    return templates.find((t) => t.id === id) || null;
  } catch (error) {
    console.error('读取模板失败:', error);
    return null;
  }
}

/**
 * 更新模板
 */
export async function updateTemplate(
  id: string,
  updates: Partial<Omit<Template, 'id' | 'createdAt'>>
): Promise<void> {
  try {
    const templates = await getAllTemplates();
    const index = templates.findIndex((t) => t.id === id);

    if (index < 0) {
      throw new Error('模板不存在');
    }

    templates[index] = {
      ...templates[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  } catch (error) {
    console.error('更新模板失败:', error);
    throw new Error('更新模板失败');
  }
}

/**
 * 删除模板
 */
export async function deleteTemplate(id: string): Promise<void> {
  try {
    const templates = await getAllTemplates();
    const filtered = templates.filter((t) => t.id !== id);

    if (filtered.length === templates.length) {
      throw new Error('模板不存在');
    }

    await AsyncStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(filtered));
  } catch (error) {
    console.error('删除模板失败:', error);
    throw new Error('删除模板失败');
  }
}

/**
 * 清空所有模板
 */
export async function clearAllTemplates(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.TEMPLATES);
  } catch (error) {
    console.error('清空模板失败:', error);
    throw new Error('清空模板失败');
  }
}

