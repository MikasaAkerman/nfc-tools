/**
 * 创建通知规则页面
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeColors } from '@/src/utils/theme';
import { spacing, typography, borderRadius } from '@/src/constants/theme';
import { getTemplates } from '@/src/services/templateService';
import { saveNotificationRule } from '@/src/storage/notificationRuleStorage';
import { Template, Field, NotificationRule } from '@/src/types';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function NewNotificationRuleScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [triggerTime, setTriggerTime] = useState<Date>(new Date(2024, 0, 1, 18, 0));
  const [title, setTitle] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const data = await getTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('加载模板失败:', error);
      Alert.alert('错误', '加载模板列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    setSelectedField(null); // 重置字段选择
  };

  const handleFieldSelect = (field: Field) => {
    // 只允许选择日期或日期时间类型的字段
    if (field.type !== 'date' && field.type !== 'datetime') {
      Alert.alert('提示', '只能选择日期或日期时间类型的字段');
      return;
    }
    setSelectedField(field);
  };

  // 插入字段占位符到标题
  const handleInsertFieldPlaceholder = (field: Field) => {
    const placeholder = `{${field.label}}`;
    setTitle((prev) => prev + placeholder);
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      setTriggerTime(selectedTime);
    }
  };

  const handleSave = async () => {
    // 验证
    if (!selectedTemplate) {
      Alert.alert('错误', '请选择模板');
      return;
    }
    if (!selectedField) {
      Alert.alert('错误', '请选择字段');
      return;
    }
    if (!title.trim()) {
      Alert.alert('错误', '请输入通知标题');
      return;
    }

    try {
      setSaving(true);
      const rule: NotificationRule = {
        id: `rule_${Date.now()}`,
        templateId: selectedTemplate.id,
        fieldLabel: selectedField.label,
        triggerTime: `${String(triggerTime.getHours()).padStart(2, '0')}:${String(triggerTime.getMinutes()).padStart(2, '0')}`,
        title: title.trim(),
        isEnabled: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await saveNotificationRule(rule);
      Alert.alert('成功', '通知规则创建成功', [
        {
          text: '确定',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error('保存通知规则失败:', error);
      Alert.alert('错误', '保存通知规则失败');
    } finally {
      setSaving(false);
    }
  };

  // 获取可选的字段（日期和日期时间类型）
  const getAvailableFields = (): Field[] => {
    if (!selectedTemplate) return [];
    return selectedTemplate.fields.filter(
      (f) => f.type === 'date' || f.type === 'datetime'
    );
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
        {/* 模板选择 */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>选择模板</Text>
          {templates.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              还没有模板，请先创建模板
            </Text>
          ) : (
            <View style={styles.optionsContainer}>
              {templates.map((template) => (
                <TouchableOpacity
                  key={template.id}
                  style={[
                    styles.option,
                    {
                      backgroundColor:
                        selectedTemplate?.id === template.id ? colors.primary : colors.surface,
                      borderColor:
                        selectedTemplate?.id === template.id ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => handleTemplateSelect(template)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color:
                          selectedTemplate?.id === template.id ? '#FFFFFF' : colors.text,
                      },
                    ]}
                  >
                    {template.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* 字段选择 */}
        {selectedTemplate && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>选择字段</Text>
            {getAvailableFields().length === 0 ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                该模板没有日期或日期时间类型的字段
              </Text>
            ) : (
              <View style={styles.optionsContainer}>
                {getAvailableFields().map((field) => (
                  <TouchableOpacity
                    key={field.id}
                    style={[
                      styles.option,
                      {
                        backgroundColor:
                          selectedField?.id === field.id ? colors.primary : colors.surface,
                        borderColor:
                          selectedField?.id === field.id ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => handleFieldSelect(field)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color:
                            selectedField?.id === field.id ? '#FFFFFF' : colors.text,
                        },
                      ]}
                    >
                      {field.label} ({field.type})
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {/* 触发时间选择 */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>触发时间</Text>
          <TouchableOpacity
            style={[styles.timeButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={[styles.timeButtonText, { color: colors.text }]}>
              {String(triggerTime.getHours()).padStart(2, '0')}:
              {String(triggerTime.getMinutes()).padStart(2, '0')}
            </Text>
          </TouchableOpacity>
          {showTimePicker && (
            <DateTimePicker
              value={triggerTime}
              mode="time"
              is24Hour={true}
              display="default"
              onChange={handleTimeChange}
            />
          )}
        </View>

        {/* 通知标题 */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>通知标题</Text>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            点击下方字段按钮可插入字段占位符
          </Text>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border },
            ]}
            placeholder="例如: 需要浇水"
            placeholderTextColor={colors.textSecondary}
            value={title}
            onChangeText={setTitle}
            multiline={false}
          />
          {selectedTemplate && selectedTemplate.fields.length > 0 && (
            <View style={styles.fieldButtonsContainer}>
              <Text style={[styles.fieldButtonsLabel, { color: colors.textSecondary }]}>
                插入字段：
              </Text>
              <View style={styles.fieldButtonsRow}>
                {selectedTemplate.fields.map((field) => (
                  <TouchableOpacity
                    key={field.id}
                    style={[
                      styles.fieldButton,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                    onPress={() => handleInsertFieldPlaceholder(field)}
                  >
                    <Text style={[styles.fieldButtonText, { color: colors.primary }]}>
                      {field.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* 保存按钮 */}
      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.saveButton,
            { backgroundColor: colors.primary },
            saving && { opacity: 0.5 },
          ]}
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
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.md,
  },
  optionsContainer: {
    gap: spacing.sm,
  },
  option: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  optionText: {
    fontSize: typography.fontSize.md,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    fontStyle: 'italic',
  },
  hint: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.xs,
  },
  timeButton: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  timeButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
  },
  input: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    fontSize: typography.fontSize.md,
    marginBottom: spacing.sm,
  },
  fieldButtonsContainer: {
    marginTop: spacing.sm,
  },
  fieldButtonsLabel: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.xs,
  },
  fieldButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  fieldButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  fieldButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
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

