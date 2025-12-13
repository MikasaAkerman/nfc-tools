/**
 * 编辑通知规则页面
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useThemeColors } from '@/src/utils/theme';
import { spacing, typography, borderRadius } from '@/src/constants/theme';
import { getTemplates } from '@/src/services/templateService';
import {
  getNotificationRuleById,
  updateNotificationRule,
  deleteNotificationRule,
} from '@/src/storage/notificationRuleStorage';
import { Template, Field, NotificationRule } from '@/src/types';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function EditNotificationRuleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const colors = useThemeColors();
  const [rule, setRule] = useState<NotificationRule | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [triggerTime, setTriggerTime] = useState<Date>(new Date(2024, 0, 1, 18, 0));
  const [title, setTitle] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ruleData, templatesData] = await Promise.all([
        getNotificationRuleById(params.id || ''),
        getTemplates(),
      ]);

      if (!ruleData) {
        Alert.alert('错误', '通知规则不存在', [
          { text: '确定', onPress: () => router.back() },
        ]);
        return;
      }

      setRule(ruleData);
      setTemplates(templatesData);

      // 设置表单数据
      const template = templatesData.find((t) => t.id === ruleData.templateId);
      if (template) {
        setSelectedTemplate(template);
        const field = template.fields.find((f) => f.label === ruleData.fieldLabel);
        if (field) {
          setSelectedField(field);
        }
      }

      // 解析触发时间
      const [hours, minutes] = ruleData.triggerTime.split(':').map(Number);
      setTriggerTime(new Date(2024, 0, 1, hours, minutes));
      setTitle(ruleData.title);
    } catch (error) {
      console.error('加载数据失败:', error);
      Alert.alert('错误', '加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSelect = (template: Template) => {
    setSelectedTemplate(template);
    setSelectedField(null);
  };

  const handleFieldSelect = (field: Field) => {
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
    if (!rule) return;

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
      await updateNotificationRule(rule.id, {
        templateId: selectedTemplate.id,
        fieldLabel: selectedField.label,
        triggerTime: `${String(triggerTime.getHours()).padStart(2, '0')}:${String(triggerTime.getMinutes()).padStart(2, '0')}`,
        title: title.trim(),
      });

      Alert.alert('成功', '通知规则更新成功', [
        {
          text: '确定',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.error('更新通知规则失败:', error);
      Alert.alert('错误', '更新通知规则失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!rule) return;

    Alert.alert('确认删除', `确定要删除通知规则"${rule.title}"吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteNotificationRule(rule.id);
            Alert.alert('成功', '通知规则已删除', [
              { text: '确定', onPress: () => router.back() },
            ]);
          } catch (error) {
            console.error('删除通知规则失败:', error);
            Alert.alert('错误', '删除通知规则失败');
          }
        },
      },
    ]);
  };

  const getAvailableFields = (): Field[] => {
    if (!selectedTemplate) return [];
    return selectedTemplate.fields.filter(
      (f) => f.type === 'date' || f.type === 'datetime'
    );
  };

  if (loading || !rule) {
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
          {selectedTemplate && selectedTemplate.fields.length > 0 && (
            <View style={styles.fieldButtonsContainer}>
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
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            点击上方字段按钮可插入字段占位符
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
        </View>
      </ScrollView>

      {/* 底部按钮 */}
      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.deleteButton, { borderColor: colors.error }]}
          onPress={handleDelete}
        >
          <Text style={[styles.deleteButtonText, { color: colors.error }]}>删除</Text>
        </TouchableOpacity>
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
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    gap: spacing.md,
  },
  deleteButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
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

