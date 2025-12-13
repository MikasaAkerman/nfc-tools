/**
 * 数据字段展示组件
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemeColors } from '../utils/theme';
import { spacing, borderRadius, typography } from '../constants/theme';
import { Field } from '../types';
import { formatFieldValue } from '../services/readService';

interface DataFieldProps {
  field: Field;
  value: string | number;
}

export function DataField({ field, value }: DataFieldProps) {
  const colors = useThemeColors();
  const formattedValue = formatFieldValue(field, value);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{field.label}</Text>
      <Text style={[styles.value, { color: colors.text }]}>{formattedValue}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.xs,
  },
  value: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.xs,
  },
  key: {
    fontSize: typography.fontSize.xs,
  },
});

