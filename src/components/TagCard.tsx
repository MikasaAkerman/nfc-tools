/**
 * 标签卡片组件
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from '../utils/theme';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { TagRecord, Template } from '../types';
import { formatDate } from '../utils/date';

interface TagCardProps {
  tagRecord: TagRecord;
  templateName?: string;
  template?: Template; // 添加模板信息，用于获取字段label
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TagCard({ tagRecord, templateName, template, onPress, onEdit, onDelete }: TagCardProps) {
  const colors = useThemeColors();

  // 显示标签ID的前8个字符
  const shortTagId = tagRecord.id.length > 8 ? `${tagRecord.id.substring(0, 8)}...` : tagRecord.id;

  // 获取字段的显示名称（label）
  const getFieldLabel = (fieldLabel: string): string => {
    if (template) {
      const field = template.fields.find((f) => f.label === fieldLabel);
      return field?.label || fieldLabel;
    }
    return fieldLabel;
  };

  // 格式化字段值
  const formatFieldValue = (value: string | number | boolean): string => {
    if (typeof value === 'boolean') {
      return value ? '是' : '否';
    }
    return String(value);
  };

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface }, shadows.md]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {templateName || '未知模板'}
          </Text>
          <Text style={[styles.tagId, { color: colors.textSecondary }]} numberOfLines={1}>
            ID: {shortTagId}
          </Text>
        </View>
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
        {/* 显示数据 */}
        {Object.entries(tagRecord.data).map(([key, value]) => (
          <View key={key} style={styles.dataRow}>
            <Text style={[styles.dataLabel, { color: colors.textSecondary }]}>
              {getFieldLabel(key)}：
            </Text>
            <Text style={[styles.dataValue, { color: colors.text }]} numberOfLines={1}>
              {formatFieldValue(value)}
            </Text>
          </View>
        ))}
        <View style={styles.infoRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>最后更新：</Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {formatDate(tagRecord.updatedAt)}
          </Text>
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
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  headerLeft: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.xs,
  },
  tagId: {
    fontSize: typography.fontSize.sm,
    fontFamily: 'monospace',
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
  dataRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
    flexWrap: 'wrap',
  },
  dataLabel: {
    fontSize: typography.fontSize.sm,
    marginRight: spacing.xs,
  },
  dataValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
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

