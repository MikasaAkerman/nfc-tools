/**
 * 日期计算工具
 */

import { format, addDays as addDaysFns, isAfter, parseISO, isValid } from 'date-fns';

/**
 * 日期格式：yyyy-MM-dd
 */
const DATE_FORMAT_ISO = 'yyyy-MM-dd';

/**
 * 将日期字符串转换为 Date 对象
 */
function parseDate(dateStr: string): Date {
  try {
    // 尝试解析 ISO 格式
    const date = parseISO(dateStr);
    if (isValid(date)) {
      return date;
    }
    // 如果不是 ISO 格式，尝试解析 yyyy-MM-dd 格式
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // 月份从 0 开始
      const day = parseInt(parts[2], 10);
      return new Date(year, month, day);
    }
    throw new Error('无效的日期格式');
  } catch (error) {
    throw new Error(`日期解析失败: ${dateStr}`);
  }
}

/**
 * 在日期基础上添加天数
 * @param date 日期字符串（格式：yyyy-MM-dd）
 * @param days 要添加的天数
 * @returns 新的日期字符串（格式：yyyy-MM-dd）
 */
export function addDays(date: string, days: number): string {
  try {
    const dateObj = parseDate(date);
    const newDate = addDaysFns(dateObj, days);
    return format(newDate, DATE_FORMAT_ISO);
  } catch (error) {
    console.error('日期计算失败:', error);
    throw error;
  }
}

/**
 * 检查日期是否已过期（今天或之前）
 * @param date 日期字符串（格式：yyyy-MM-dd）
 * @returns 是否已过期
 */
export function isDatePassed(date: string): boolean {
  try {
    const dateObj = parseDate(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // 重置时间为 00:00:00
    dateObj.setHours(0, 0, 0, 0);
    return !isAfter(dateObj, today); // 如果日期不在今天之后，说明已过期
  } catch (error) {
    console.error('日期比较失败:', error);
    return false;
  }
}

/**
 * 检查日期是否在未来
 * @param date 日期字符串（格式：yyyy-MM-dd）
 * @returns 是否在未来
 */
export function isDateInFuture(date: string): boolean {
  try {
    const dateObj = parseDate(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dateObj.setHours(0, 0, 0, 0);
    return isAfter(dateObj, today);
  } catch (error) {
    console.error('日期比较失败:', error);
    return false;
  }
}

/**
 * 获取今天的日期字符串
 * @returns 今天的日期（格式：yyyy-MM-dd）
 */
export function getToday(): string {
  return format(new Date(), DATE_FORMAT_ISO);
}

/**
 * 格式化日期显示
 * @param date 日期字符串（格式：yyyy-MM-dd）
 * @param formatStr 格式化字符串，默认为 'yyyy年MM月dd日'
 * @returns 格式化后的日期字符串
 */
export function formatDate(date: string, formatStr: string = 'yyyy年MM月dd日'): string {
  try {
    const dateObj = parseDate(date);
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('日期格式化失败:', error);
    return date; // 如果格式化失败，返回原字符串
  }
}

/**
 * 计算两个日期之间的天数差
 * @param date1 日期1（格式：yyyy-MM-dd）
 * @param date2 日期2（格式：yyyy-MM-dd）
 * @returns 天数差（date2 - date1）
 */
export function daysBetween(date1: string, date2: string): number {
  try {
    const d1 = parseDate(date1);
    const d2 = parseDate(date2);
    const diffTime = d2.getTime() - d1.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  } catch (error) {
    console.error('日期计算失败:', error);
    return 0;
  }
}

/**
 * 验证日期字符串格式是否正确
 * @param date 日期字符串
 * @returns 是否为有效的日期格式
 */
export function isValidDateString(date: string): boolean {
  try {
    const dateObj = parseDate(date);
    return isValid(dateObj);
  } catch {
    return false;
  }
}

