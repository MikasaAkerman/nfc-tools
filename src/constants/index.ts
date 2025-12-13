/**
 * NFC Data Marker - 常量定义
 */

import { ChipType } from '../types';

/**
 * NFC 芯片容量配置（字节）
 */
export const CHIP_CAPACITIES: Record<ChipType, number> = {
  'NTAG213': 130,
  'NTAG215': 480,
  'NTAG216': 860,
  'Mifare Ultralight': 32,
};

/**
 * 存储键名
 */
export const STORAGE_KEYS = {
  TEMPLATES: '@nfc_tools:templates',
  NOTIFICATION_TASKS: '@nfc_tools:notification_tasks',
  NOTIFICATION_RULES: '@nfc_tools:notification_rules',
  SETTINGS: '@nfc_tools:settings',
  TAGS: '@nfc_tools:tags',
} as const;

/**
 * 日期格式
 */
export const DATE_FORMAT = {
  ISO: 'yyyy-MM-dd',
  DISPLAY: 'yyyy年MM月dd日',
  DATETIME: 'yyyy-MM-dd HH:mm:ss',
} as const;

