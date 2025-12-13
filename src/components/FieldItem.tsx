/**
 * 字段项组件
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from '../utils/theme';
import { spacing, borderRadius, typography } from '../constants/theme';
import { Field } from '../types';

interface FieldItemProps {
  field: Field;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function FieldItem({ field, onEdit, onDelete }: FieldItemProps) {
  const colors = useThemeColors();

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'text':
        return '文本';
      case 'integer':
        return '整数';
      case 'float':
        return '小数';
      case 'bool':
        return '布尔';
      case 'date':
        return '日期';
      case 'time':
        return '时间';
      case 'datetime':
        return '日期时间';
      default:
        return type;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.label, { color: colors.text }]} numberOfLines={1}>
            {field.label}
          </Text>
          <View style={[styles.typeBadge, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.typeText, { color: colors.primary }]}>
              {getTypeLabel(field.type)}
            </Text>
          </View>
        </View>
        <Text style={[styles.maxLength, { color: colors.textSecondary }]}>
          最大长度: {field.maxLength}
        </Text>
      </View>
      <View style={styles.actions}>
        {onEdit && (
          <TouchableOpacity
            onPress={onEdit}
            style={[styles.actionButton, { backgroundColor: colors.primary + '20' }]}
          >
            <Text style={[styles.actionText, { color: colors.primary }]}>编辑</Text>
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity
            onPress={onDelete}
            style={[styles.actionButton, { backgroundColor: colors.error + '20' }]}
          >
            <Text style={[styles.actionText, { color: colors.error }]}>删除</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  content: {
    flex: 1,
    marginRight: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  label: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
    marginRight: spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.sm,
  },
  typeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
  key: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.xs / 2,
  },
  maxLength: {
    fontSize: typography.fontSize.sm,
  },
  actions: {
    justifyContent: 'center',
    gap: spacing.xs,
  },
  actionButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    minWidth: 50,
    alignItems: 'center',
  },
  actionText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
});

