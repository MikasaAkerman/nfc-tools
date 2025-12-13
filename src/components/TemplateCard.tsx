/**
 * 模板卡片组件
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from '../utils/theme';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { Template } from '../types';

interface TemplateCardProps {
  template: Template;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TemplateCard({ template, onPress, onEdit, onDelete }: TemplateCardProps) {
  const colors = useThemeColors();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface }, shadows.md]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
          {template.name}
        </Text>
        {onEdit && (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            style={styles.editButton}
          >
            <Text style={[styles.editButtonText, { color: colors.primary }]}>编辑</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.infoRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>芯片类型：</Text>
          <Text style={[styles.value, { color: colors.text }]}>{template.chipType}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>字段数量：</Text>
          <Text style={[styles.value, { color: colors.text }]}>{template.fields.length}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>最大容量：</Text>
          <Text style={[styles.value, { color: colors.text }]}>{template.maxBytes} 字节</Text>
        </View>
      </View>

      {onDelete && (
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          style={[styles.deleteButton, { backgroundColor: colors.error + '20' }]}
        >
          <Text style={[styles.deleteButtonText, { color: colors.error }]}>删除</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    flex: 1,
    marginRight: spacing.sm,
  },
  editButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  editButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  info: {
    marginTop: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  label: {
    fontSize: typography.fontSize.sm,
    marginRight: spacing.xs,
  },
  value: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  deleteButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
});

