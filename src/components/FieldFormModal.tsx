/**
 * 字段表单模态框组件
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useThemeColors } from '../utils/theme';
import { spacing, borderRadius, typography } from '../constants/theme';
import { Field, FieldType } from '../types';
import { validateField, getDefaultFieldLength } from '../services/templateService';

interface FieldFormModalProps {
  visible: boolean;
  field?: Field | null;
  onSave: (field: Omit<Field, 'id'>) => void;
  onCancel: () => void;
}

export function FieldFormModal({ visible, field, onSave, onCancel }: FieldFormModalProps) {
  const colors = useThemeColors();
  const [label, setLabel] = useState('');
  const [type, setType] = useState<FieldType>('text');
  const [maxLength, setMaxLength] = useState('50');

  useEffect(() => {
    if (field) {
      setLabel(field.label);
      setType(field.type);
      setMaxLength(String(field.maxLength));
    } else {
      setLabel('');
      setType('text');
      setMaxLength('50');
    }
  }, [field, visible]);

  // 当类型改变时，自动更新长度
  useEffect(() => {
    if (!field) {
      // 新建字段时，根据类型设置默认长度
      const defaultLength = getDefaultFieldLength(type);
      setMaxLength(String(defaultLength));
    }
  }, [type, field]);

  const handleSave = () => {
    try {
      const fieldData: Omit<Field, 'id'> = {
        label: label.trim(),
        type,
        maxLength: parseInt(maxLength, 10),
      };

      validateField(fieldData);
      onSave(fieldData);
    } catch (error) {
      Alert.alert('错误', error instanceof Error ? error.message : '字段验证失败');
    }
  };

  const fieldTypes: { label: string; value: FieldType }[] = [
    { label: '文本', value: 'text' },
    { label: '整数', value: 'integer' },
    { label: '小数', value: 'float' },
    { label: '布尔', value: 'bool' },
    { label: '日期', value: 'date' },
    { label: '时间', value: 'time' },
    { label: '日期时间', value: 'datetime' },
  ];

  const isTextType = type === 'text';

  const getTypeLabel = (fieldType: FieldType): string => {
    const typeItem = fieldTypes.find((item) => item.value === fieldType);
    return typeItem ? typeItem.label : fieldType;
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              {field ? '编辑字段' : '添加字段'}
            </Text>
            <TouchableOpacity onPress={onCancel}>
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>取消</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>显示名称 *</Text>
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                字段的中文标识，用于界面显示
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
                value={label}
                onChangeText={setLabel}
                placeholder="例如: 上次浇水日期"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>字段类型 *</Text>
              <View style={styles.typeContainer}>
                {fieldTypes.map((item) => (
                  <TouchableOpacity
                    key={item.value}
                    style={[
                      styles.typeOption,
                      {
                        backgroundColor: type === item.value ? colors.primary : colors.surface,
                      },
                    ]}
                    onPress={() => setType(item.value)}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        {
                          color: type === item.value ? '#FFFFFF' : colors.text,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={[styles.label, { color: colors.text }]}>
                最大长度 {isTextType ? '*' : ''}
              </Text>
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                {isTextType
                  ? '文本字段内容的最大字符数'
                  : `${getTypeLabel(type)}类型长度固定，无需设置`}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, color: colors.text },
                  !isTextType && { opacity: 0.5 },
                ]}
                value={maxLength}
                onChangeText={setMaxLength}
                placeholder={String(getDefaultFieldLength(type))}
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
                editable={isTextType}
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: colors.primary }]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>保存</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  cancelText: {
    fontSize: typography.fontSize.md,
  },
  content: {
    padding: spacing.md,
  },
  formGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    marginBottom: spacing.xs,
  },
  hint: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.sm,
  },
  input: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    fontSize: typography.fontSize.md,
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeOption: {
    width: '31%', // 3列布局，每个占约31%宽度（留出间距）
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40, // 确保按钮有足够的高度
  },
  typeText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    textAlign: 'center',
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  saveButton: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
});

