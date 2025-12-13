/**
 * 编辑模板页面
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useThemeColors } from '@/src/utils/theme';
import { spacing, borderRadius, typography } from '@/src/constants/theme';
import { FieldItem, FieldFormModal } from '@/src/components';
import {
  getTemplate,
  updateTemplateById,
  createField,
  getMaxBytesByChipType,
} from '@/src/services/templateService';
import { estimateJSONSize } from '@/src/utils/jsonSize';
import { ChipType, Field, Template } from '@/src/types';
import { CHIP_CAPACITIES } from '@/src/constants';

export default function EditTemplateScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [chipType, setChipType] = useState<ChipType>('NTAG215');
  const [fields, setFields] = useState<Field[]>([]);
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);

  const maxBytes = getMaxBytesByChipType(chipType);
  const estimatedSize = estimateJSONSize(fields);

  const chipTypes: { label: string; value: ChipType }[] = [
    { label: 'NTAG213 (130 字节)', value: 'NTAG213' },
    { label: 'NTAG215 (480 字节)', value: 'NTAG215' },
    { label: 'NTAG216 (860 字节)', value: 'NTAG216' },
    { label: 'Mifare Ultralight (32 字节)', value: 'Mifare Ultralight' },
  ];

  useEffect(() => {
    loadTemplate();
  }, [id]);

  const loadTemplate = async () => {
    if (!id) {
      Alert.alert('错误', '模板 ID 不存在');
      router.back();
      return;
    }

    try {
      setLoading(true);
      const template = await getTemplate(id);
      if (!template) {
        Alert.alert('错误', '模板不存在');
        router.back();
        return;
      }

      setName(template.name);
      setChipType(template.chipType);
      setFields(template.fields);
    } catch (error) {
      console.error('加载模板失败:', error);
      Alert.alert('错误', '加载模板失败');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleAddField = () => {
    setEditingField(null);
    setShowFieldModal(true);
  };

  const handleSaveField = (fieldData: Omit<Field, 'id'>) => {
    if (editingField) {
      // 更新字段（保留原有的 id）
      setFields(
        fields.map((f) =>
          f.id === editingField.id
            ? { ...createField(fieldData), id: f.id }
            : f
        )
      );
    } else {
      // 添加字段
      setFields([...fields, createField(fieldData)]);
    }
    setShowFieldModal(false);
    setEditingField(null);
  };

  const handleEditField = (field: Field) => {
    setEditingField(field);
    setShowFieldModal(true);
  };

  const handleDeleteField = (fieldId: string) => {
    Alert.alert('确认删除', '确定要删除这个字段吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: () => {
          setFields(fields.filter((f) => f.id !== fieldId));
        },
      },
    ]);
  };

  const handleSave = async () => {
    if (!id) return;

    if (!name.trim()) {
      Alert.alert('错误', '请输入模板名称');
      return;
    }

    if (fields.length === 0) {
      Alert.alert('错误', '至少需要添加一个字段');
      return;
    }

    if (estimatedSize > maxBytes) {
      Alert.alert(
        '错误',
        `字段配置超出容量限制（预计 ${estimatedSize} 字节，最大 ${maxBytes} 字节）`
      );
      return;
    }

    try {
      setSaving(true);
      await updateTemplateById(id, {
        name: name.trim(),
        chipType,
        maxBytes,
        fields,
      });
      router.back();
    } catch (error) {
      Alert.alert('错误', error instanceof Error ? error.message : '更新模板失败');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>基本信息</Text>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>模板名称 *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text }]}
              value={name}
              onChangeText={setName}
              placeholder="例如: 植物管理模板"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.label, { color: colors.text }]}>芯片类型 *</Text>
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              注意：编辑模式下不能修改芯片类型
            </Text>
            <View style={[styles.chipTypeContainer, { opacity: 0.5 }]}>
              {chipTypes.map((item) => (
                <View
                  key={item.value}
                  style={[
                    styles.chipTypeOption,
                    {
                      backgroundColor:
                        chipType === item.value ? colors.primary : colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipTypeText,
                      {
                        color: chipType === item.value ? '#FFFFFF' : colors.text,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              最大容量: {maxBytes} 字节
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>字段配置</Text>
            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: colors.primary }]}
              onPress={handleAddField}
            >
              <Text style={styles.addButtonText}>+ 添加字段</Text>
            </TouchableOpacity>
          </View>

          {fields.length === 0 ? (
            <View style={styles.emptyFields}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                还没有字段，点击上方按钮添加
              </Text>
            </View>
          ) : (
            <View>
              {fields.map((field) => (
                <FieldItem
                  key={field.id}
                  field={field}
                  onEdit={() => handleEditField(field)}
                  onDelete={() => handleDeleteField(field.id)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={[styles.section, styles.capacitySection]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>容量信息</Text>
          <View style={[styles.capacityCard, { backgroundColor: colors.surface }]}>
            <View style={styles.capacityRow}>
              <Text style={[styles.capacityLabel, { color: colors.textSecondary }]}>
                预计大小:
              </Text>
              <Text
                style={[
                  styles.capacityValue,
                  {
                    color: estimatedSize > maxBytes ? colors.error : colors.text,
                    fontWeight: typography.fontWeight.bold,
                  },
                ]}
              >
                {estimatedSize} 字节
              </Text>
            </View>
            <View style={styles.capacityRow}>
              <Text style={[styles.capacityLabel, { color: colors.textSecondary }]}>
                最大容量:
              </Text>
              <Text style={[styles.capacityValue, { color: colors.text }]}>{maxBytes} 字节</Text>
            </View>
            <View style={styles.capacityRow}>
              <Text style={[styles.capacityLabel, { color: colors.textSecondary }]}>使用率:</Text>
              <Text
                style={[
                  styles.capacityValue,
                  {
                    color:
                      estimatedSize > maxBytes
                        ? colors.error
                        : estimatedSize > maxBytes * 0.8
                          ? colors.warning
                          : colors.success,
                  },
                ]}
              >
                {maxBytes > 0 ? Math.round((estimatedSize / maxBytes) * 100) : 0}%
              </Text>
            </View>
            {estimatedSize > maxBytes && (
              <Text style={[styles.warningText, { color: colors.error }]}>
                警告：字段配置超出容量限制！
              </Text>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.cancelButton, { borderColor: colors.border }]}
          onPress={() => router.back()}
        >
          <Text style={[styles.cancelButtonText, { color: colors.text }]}>取消</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>保存</Text>
          )}
        </TouchableOpacity>
      </View>

      <FieldFormModal
        visible={showFieldModal}
        field={editingField}
        onSave={handleSaveField}
        onCancel={() => {
          setShowFieldModal(false);
          setEditingField(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.md,
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    marginBottom: spacing.sm,
  },
  input: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    fontSize: typography.fontSize.md,
  },
  hint: {
    fontSize: typography.fontSize.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  chipTypeContainer: {
    gap: spacing.sm,
  },
  chipTypeOption: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  chipTypeText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
  },
  addButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  emptyFields: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.fontSize.md,
  },
  capacitySection: {
    marginBottom: spacing.xxl,
  },
  capacityCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  capacityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  capacityLabel: {
    fontSize: typography.fontSize.md,
  },
  capacityValue: {
    fontSize: typography.fontSize.md,
  },
  warningText: {
    fontSize: typography.fontSize.sm,
    marginTop: spacing.sm,
    fontWeight: typography.fontWeight.medium,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    gap: spacing.md,
  },
  cancelButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
  },
  saveButton: {
    flex: 1,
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

