/**
 * NFC 标签读取页面
 */

import React, { useState, useEffect } from 'react';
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
import { DataField, EmptyState } from '@/src/components';
import { useNFCReader, useNFCStatus } from '@/src/hooks';
import { readFromTag, matchTemplate, handleAfterRead } from '@/src/services/readService';
import { formatDate } from '@/src/utils/date';
import { Template, TagData, Field } from '@/src/types';

export default function ReadScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ autoRead?: string }>();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { isEnabled, requestPermission } = useNFCStatus();
  const { readTag, isReading, data: tagData, error: readError, reset } = useNFCReader();

  const [matchedTemplate, setMatchedTemplate] = useState<Template | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [hasAutoRead, setHasAutoRead] = useState(false);

  useEffect(() => {
    // 当读取到数据后，尝试匹配模板
    if (tagData && tagData.data) {
      matchTemplateAsync();
    }
  }, [tagData]);


  // 自动读取逻辑：如果从主页跳转过来，自动触发读取
  useEffect(() => {
    const autoRead = async () => {
      if (params.autoRead === 'true' && !hasAutoRead && !isReading && !tagData) {
        setHasAutoRead(true);
        
        // 检查 NFC 是否启用
        if (!isEnabled) {
          const granted = await requestPermission();
          if (!granted) {
            Alert.alert('错误', '需要 NFC 权限才能读取标签');
            return;
          }
        }

        try {
          reset();
          await readTag();
        } catch (error) {
          // 错误已在 Hook 中处理
          console.error('自动读取失败:', error);
        }
      }
    };

    // 延迟一下，确保页面已渲染
    const timer = setTimeout(() => {
      autoRead();
    }, 100);

    return () => clearTimeout(timer);
  }, [params.autoRead, hasAutoRead, isReading, tagData, isEnabled, requestPermission, reset, readTag]);

  const matchTemplateAsync = async () => {
    if (!tagData) return;

    try {
      setLoadingTemplate(true);
      const template = await matchTemplate(tagData);
      setMatchedTemplate(template);
      
      // 处理读取后的操作：更新标签记录和检查通知任务
      await handleAfterRead(tagData, template);
    } catch (error) {
      console.error('匹配模板失败:', error);
    } finally {
      setLoadingTemplate(false);
    }
  };

  const handleRead = async () => {
    // 检查 NFC 是否启用
    if (!isEnabled) {
      const granted = await requestPermission();
      if (!granted) {
        Alert.alert('错误', '需要 NFC 权限才能读取标签');
        return;
      }
    }

    try {
      reset();
      await readTag();
    } catch (error) {
      // 错误已在 Hook 中处理
      console.error('读取失败:', error);
    }
  };

  const handleEdit = () => {
    if (!tagData || !matchedTemplate) {
      Alert.alert('错误', '无法编辑：缺少数据或模板信息');
      return;
    }

    // 跳转到写入页面，并传递数据
    const formData = tagData.data;
    router.push({
      pathname: '/write',
      params: {
        templateId: matchedTemplate.id,
        prefillData: JSON.stringify(formData),
      },
    });
  };


  // 根据模板和标签数据构建字段显示数据
  const getDisplayFields = (): Array<{ field: Field; value: string | number }> => {
    if (!tagData || !tagData.data) {
      return [];
    }

    if (matchedTemplate) {
      // 如果有匹配的模板，使用模板的字段定义
      return matchedTemplate.fields
        .map((field) => ({
          field,
          value: tagData.data[field.label] ?? '-',
        }))
        .filter((item) => item.value !== '-');
    } else {
      // 如果没有匹配的模板，直接显示所有数据
      return Object.entries(tagData.data).map(([label, value]) => ({
        field: {
          id: label,
          label: label,
          type: 'text' as const,
          maxLength: 100,
        },
        value,
      }));
    }
  };

  const displayFields = getDisplayFields();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={[styles.scrollContent, { paddingTop: Math.max(insets.top, spacing.md) }]}
      >
        {/* 读取按钮 */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[
              styles.readButton,
              { backgroundColor: colors.primary },
              isReading && { opacity: 0.5 },
            ]}
            onPress={handleRead}
            disabled={isReading}
          >
            {isReading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.readButtonText}>扫描 NFC 标签</Text>
            )}
          </TouchableOpacity>
          {isReading && (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              请将手机靠近 NFC 标签...
            </Text>
          )}
        </View>

        {/* 错误提示 */}
        {readError && (
          <View style={[styles.errorCard, { backgroundColor: colors.error + '20' }]}>
            <Text style={[styles.errorText, { color: colors.error }]}>{readError}</Text>
          </View>
        )}

        {/* 模板信息 */}
        {matchedTemplate && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>模板信息</Text>
            <View style={[styles.templateCard, { backgroundColor: colors.surface }]}>
              <Text style={[styles.templateName, { color: colors.text }]}>
                {matchedTemplate.name}
              </Text>
              <Text style={[styles.templateInfo, { color: colors.textSecondary }]}>
                芯片类型: {matchedTemplate.chipType} | 字段数: {matchedTemplate.fields.length}
              </Text>
            </View>
          </View>
        )}

        {/* 数据展示 */}
        {tagData && tagData.data && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>标签数据</Text>
              {loadingTemplate && (
                <ActivityIndicator size="small" color={colors.primary} />
              )}
            </View>

            {displayFields.length === 0 ? (
              <View style={styles.emptyData}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  标签中没有数据
                </Text>
              </View>
            ) : (
              <View>
                {displayFields.map((item) => (
                  <DataField key={item.field.id} field={item.field} value={item.value} />
                ))}
              </View>
            )}

            {/* 原始 JSON 显示 */}
            {tagData.rawJSON && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>原始 JSON</Text>
                <View style={[styles.jsonCard, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.jsonText, { color: colors.textSecondary }]} selectable>
                    {tagData.rawJSON}
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* 空状态 */}
        {!tagData && !isReading && !readError && (
          <EmptyState
            title="准备读取 NFC 标签"
            message="点击上方按钮开始扫描 NFC 标签"
          />
        )}
      </ScrollView>

      {/* 操作按钮 */}
      {tagData && tagData.data && matchedTemplate && (
        <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={handleEdit}
          >
            <Text style={styles.actionButtonText}>编辑数据</Text>
          </TouchableOpacity>
        </View>
      )}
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
  readButton: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  readButtonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
  hint: {
    fontSize: typography.fontSize.sm,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  errorCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: typography.fontSize.md,
  },
  templateCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  templateName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.xs,
  },
  templateInfo: {
    fontSize: typography.fontSize.sm,
  },
  emptyData: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.fontSize.md,
  },
  jsonCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  jsonText: {
    fontSize: typography.fontSize.sm,
    fontFamily: 'monospace',
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.md,
    borderTopWidth: 1,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  actionButton: {
    flex: 1,
    minWidth: 100,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
  },
  secondaryActionButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  secondaryActionButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
  },
});

