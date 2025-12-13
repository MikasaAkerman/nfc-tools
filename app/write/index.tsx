/**
 * NFC 标签写入页面
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '@/src/utils/theme';
import { spacing, borderRadius, typography } from '@/src/constants/theme';
import { FormField } from '@/src/components';
import { getTemplates, getTemplate } from '@/src/services/templateService';
import { writeToTag, validateFormData, generateJSONFromForm, getFieldDefaultValue } from '@/src/services/writeService';
import { createNotificationTasksFromRules } from '@/src/services/notificationRuleService';
import { getJSONSizeInfo } from '@/src/utils/jsonSize';
import { useNFCWriter, useNFCStatus } from '@/src/hooks';
import { saveTagRecord, getTagRecordById } from '@/src/storage/tagStorage';
import { Template, Field } from '@/src/types';

export default function WriteScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ templateId?: string; prefillData?: string; tagId?: string }>();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { isEnabled, requestPermission } = useNFCStatus();
  const { writeTag, isWriting, error: writeError, success, reset } = useNFCWriter();

  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState<Record<string, string | number | boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  useEffect(() => {
    if (selectedTemplate) {
      // 初始化表单数据
      let initialData: Record<string, string | number | boolean> = {};

      // 如果有预填充数据，使用预填充数据
      if (params.prefillData) {
        try {
          const prefill = JSON.parse(params.prefillData);
          // 使用预填充数据，但确保所有字段都有值
          for (const field of selectedTemplate.fields) {
            if (prefill[field.label] !== undefined) {
              initialData[field.label] = prefill[field.label];
            } else {
              initialData[field.label] = getFieldDefaultValue(field);
            }
          }
        } catch (error) {
          console.error('解析预填充数据失败:', error);
          // 解析失败，使用默认值
          for (const field of selectedTemplate.fields) {
            initialData[field.label] = getFieldDefaultValue(field);
          }
        }
      } else {
        // 没有预填充数据，使用默认值
        for (const field of selectedTemplate.fields) {
          initialData[field.label] = getFieldDefaultValue(field);
        }
      }

      setFormData(initialData);
      setErrors({});
    }
  }, [selectedTemplate, params.prefillData]);

  // 处理从路由参数传入的模板 ID
  useEffect(() => {
    if (params.templateId && templates.length > 0) {
      const template = templates.find((t) => t.id === params.templateId);
      if (template) {
        setSelectedTemplate(template);
      }
    }
  }, [params.templateId, templates]);

  useEffect(() => {
    if (success) {
      Alert.alert('成功', '数据已成功写入 NFC 标签', [
        {
          text: '确定',
          onPress: () => {
            reset();
            // 跳转回主页
            router.push('/');
          },
        },
      ]);
    }
  }, [success, reset, router]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await getTemplates();
      setTemplates(data);
      if (data.length > 0 && !selectedTemplate) {
        // 默认选择第一个模板
        setSelectedTemplate(data[0]);
      }
    } catch (error) {
      console.error('加载模板失败:', error);
      Alert.alert('错误', '加载模板列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = async (templateId: string) => {
    try {
      const template = await getTemplate(templateId);
      if (template) {
        setSelectedTemplate(template);
      }
    } catch (error) {
      console.error('加载模板失败:', error);
      Alert.alert('错误', '加载模板失败');
    }
  };

  const handleFieldChange = (fieldLabel: string, value: string | number | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [fieldLabel]: value,
    }));
    // 清除该字段的错误
    if (errors[fieldLabel]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[fieldLabel];
        return newErrors;
      });
    }
  };

  const handleWrite = async () => {
    if (!selectedTemplate) {
      Alert.alert('错误', '请先选择模板');
      return;
    }

    // 检查 NFC 是否启用
    if (!isEnabled) {
      const granted = await requestPermission();
      if (!granted) {
        Alert.alert('错误', '需要 NFC 权限才能写入标签');
        return;
      }
    }

    // 验证表单数据
    const validationErrors = validateFormData(selectedTemplate, formData);
    if (validationErrors.length > 0) {
      const errorMap: Record<string, string> = {};
      // 将错误映射到对应的字段
      for (const error of validationErrors) {
        // 错误格式：字段 "label" 不能为空
        const match = error.match(/字段 "([^"]+)" (.+)/);
        if (match) {
          const fieldLabel = match[1];
          const field = selectedTemplate.fields.find((f) => f.label === fieldLabel);
          if (field) {
            errorMap[field.label] = match[2];
          }
        }
      }
      setErrors(errorMap);
      Alert.alert('验证失败', validationErrors.join('\n'));
      return;
    }

    try {
      // 使用已计算的 JSON 字符串
      if (!jsonString) {
        throw new Error('无法生成 JSON 数据');
      }

      // 写入标签并获取标签ID（如果是编辑模式，传入预期标签ID进行校验）
      const tagId = await writeTag(jsonString, selectedTemplate.maxBytes, params.tagId);

      // 保存标签记录
      try {
        // 如果是编辑模式，获取原有记录的创建时间
        let createdAt = new Date().toISOString();
        if (params.tagId) {
          const existingRecord = await getTagRecordById(params.tagId);
          if (existingRecord) {
            createdAt = existingRecord.createdAt;
          }
        }

        await saveTagRecord({
          id: tagId,
          templateId: selectedTemplate.id,
          data: formData,
          jsonString: jsonString,
          createdAt: createdAt,
          updatedAt: new Date().toISOString(),
        });
      } catch (saveError) {
        // 保存失败不影响写入成功，只记录错误
        console.error('保存标签记录失败:', saveError);
      }

      // 写入成功后，根据规则创建通知任务（传递 tagId 以确保删除旧的待触发通知）
      try {
        await createNotificationTasksFromRules(
          selectedTemplate,
          formData as Record<string, string | number>,
          tagId
        );
      } catch (notificationError) {
        // 通知任务创建失败不影响写入成功
        console.error('创建通知任务失败:', notificationError);
      }
    } catch (error) {
      console.error('写入失败:', error);
      Alert.alert('错误', error instanceof Error ? error.message : '写入 NFC 标签失败');
    }
  };

  // 计算 JSON 字符串和容量信息（使用 useMemo 缓存）
  const { jsonString, sizeInfo } = useMemo(() => {
    if (!selectedTemplate) {
      return { jsonString: '', sizeInfo: null };
    }
    try {
      const json = generateJSONFromForm(selectedTemplate, formData);
      const size = getJSONSizeInfo(json, selectedTemplate.maxBytes);
      return { jsonString: json, sizeInfo: size };
    } catch (error) {
      console.error('生成 JSON 失败:', error);
      return { jsonString: '', sizeInfo: null };
    }
  }, [selectedTemplate, formData]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (templates.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.text }]}>还没有模板</Text>
          <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
            请先创建模板
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/templates')}
          >
            <Text style={styles.buttonText}>去创建模板</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={[styles.scrollContent, { paddingTop: Math.max(insets.top, spacing.md) }]}
      >
        {/* 模板选择 */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>选择模板</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.templateScroll}>
            {templates.map((template) => (
              <TouchableOpacity
                key={template.id}
                style={[
                  styles.templateOption,
                  {
                    backgroundColor:
                      selectedTemplate?.id === template.id ? colors.primary : colors.surface,
                    borderColor: selectedTemplate?.id === template.id ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => handleTemplateSelect(template.id)}
              >
                <Text
                  style={[
                    styles.templateOptionText,
                    {
                      color:
                        selectedTemplate?.id === template.id ? '#FFFFFF' : colors.text,
                    },
                  ]}
                >
                  {template.name}
                </Text>
                <Text
                  style={[
                    styles.templateOptionSubtext,
                    {
                      color:
                        selectedTemplate?.id === template.id ? '#FFFFFF' : colors.textSecondary,
                    },
                  ]}
                >
                  {template.fields.length} 个字段
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 表单 */}
        {selectedTemplate && (
          <>
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>填写数据</Text>
              {selectedTemplate.fields.map((field) => (
                <FormField
                  key={field.id}
                  field={field}
                  value={formData[field.label] ?? getFieldDefaultValue(field)}
                  onChange={(value) => handleFieldChange(field.label, value)}
                  error={errors[field.label]}
                />
              ))}
            </View>

            {/* 容量信息 */}
            {sizeInfo && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>容量信息</Text>
                <View style={[styles.capacityCard, { backgroundColor: colors.surface }]}>
                  <View style={styles.capacityRow}>
                    <Text style={[styles.capacityLabel, { color: colors.textSecondary }]}>
                      当前大小:
                    </Text>
                    <Text
                      style={[
                        styles.capacityValue,
                        {
                          color: sizeInfo.isOverLimit ? colors.error : colors.text,
                          fontWeight: typography.fontWeight.bold,
                        },
                      ]}
                    >
                      {sizeInfo.actualSize} 字节
                    </Text>
                  </View>
                  <View style={styles.capacityRow}>
                    <Text style={[styles.capacityLabel, { color: colors.textSecondary }]}>
                      最大容量:
                    </Text>
                    <Text style={[styles.capacityValue, { color: colors.text }]}>
                      {sizeInfo.maxBytes} 字节
                    </Text>
                  </View>
                  <View style={styles.capacityRow}>
                    <Text style={[styles.capacityLabel, { color: colors.textSecondary }]}>使用率:</Text>
                    <Text
                      style={[
                        styles.capacityValue,
                        {
                          color: sizeInfo.isOverLimit
                            ? colors.error
                            : sizeInfo.percentage > 80
                              ? colors.warning
                              : colors.success,
                        },
                      ]}
                    >
                      {sizeInfo.percentage}%
                    </Text>
                  </View>
                  {sizeInfo.isOverLimit && (
                    <Text style={[styles.warningText, { color: colors.error }]}>
                      警告：数据超出容量限制！
                    </Text>
                  )}
                </View>
              </View>
            )}

            {/* JSON 预览（可选） */}
            {jsonString && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>JSON 预览</Text>
                <View style={[styles.previewCard, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.previewText, { color: colors.textSecondary }]} selectable>
                    {jsonString}
                  </Text>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* 底部操作栏 */}
      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        {writeError && (
          <Text style={[styles.errorText, { color: colors.error }]}>{writeError}</Text>
        )}
        {isWriting && (
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            请将手机靠近 NFC 标签...
          </Text>
        )}
        <TouchableOpacity
          style={[
            styles.writeButton,
            { backgroundColor: colors.primary },
            (isWriting || !selectedTemplate) && { opacity: 0.5 },
          ]}
          onPress={handleWrite}
          disabled={isWriting || !selectedTemplate}
        >
          {isWriting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.writeButtonText}>写入 NFC 标签</Text>
          )}
        </TouchableOpacity>
      </View>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    fontSize: typography.fontSize.md,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.md,
  },
  templateScroll: {
    marginHorizontal: -spacing.md,
    paddingHorizontal: spacing.md,
  },
  templateOption: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginRight: spacing.sm,
    borderWidth: 1,
    minWidth: 120,
  },
  templateOptionText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.xs,
  },
  templateOptionSubtext: {
    fontSize: typography.fontSize.sm,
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
  previewCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  previewText: {
    fontSize: typography.fontSize.sm,
    fontFamily: 'monospace',
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
  },
  errorText: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.sm,
  },
  hint: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  writeButton: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  writeButtonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
  button: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
});

