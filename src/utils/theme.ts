/**
 * 主题工具函数
 */

import { useColorScheme } from 'react-native';
import { colors } from '../constants/theme';

/**
 * 获取当前主题颜色
 */
export const useThemeColors = () => {
  const colorScheme = useColorScheme();
  return colorScheme === 'dark' ? colors.dark : colors.light;
};

/**
 * 获取主题颜色（非 Hook 版本）
 */
export const getThemeColors = (isDark: boolean) => {
  return isDark ? colors.dark : colors.light;
};

