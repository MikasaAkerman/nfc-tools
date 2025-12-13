/**
 * 模板列表页面
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '@/src/utils/theme';
import { spacing, typography } from '@/src/constants/theme';
import { TemplateCard, EmptyState } from '@/src/components';
import { getTemplates, removeTemplate } from '@/src/services/templateService';
import { Template } from '@/src/types';

export default function TemplatesScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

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

  // 监听页面焦点，返回时刷新列表
  useFocusEffect(
    useCallback(() => {
      loadTemplates();
    }, [])
  );

  const handleCreate = () => {
    router.push('/templates/new');
  };

  const handleEdit = (template: Template) => {
    router.push(`/templates/${template.id}`);
  };

  const handleDelete = (template: Template) => {
    Alert.alert(
      '确认删除',
      `确定要删除模板"${template.name}"吗？此操作无法撤销。`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeTemplate(template.id);
              await loadTemplates();
            } catch (error) {
              console.error('删除模板失败:', error);
              Alert.alert('错误', '删除模板失败');
            }
          },
        },
      ]
    );
  };

  const handlePress = (template: Template) => {
    handleEdit(template);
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
      <View style={[styles.header, { paddingTop: Math.max(insets.top, spacing.lg) }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>模板管理</Text>
        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: colors.primary }]}
          onPress={handleCreate}
        >
          <Text style={styles.createButtonText}>创建模板</Text>
        </TouchableOpacity>
      </View>

      {templates.length === 0 ? (
        <EmptyState
          title="还没有模板"
          message="创建一个模板来开始使用 NFC 数据记录功能"
        />
      ) : (
        <FlatList
          data={templates}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TemplateCard
              template={item}
              onPress={() => handlePress(item)}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshing={loading}
          onRefresh={loadTemplates}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    paddingTop: spacing.lg,
  },
  headerTitle: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
  },
  createButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
  },
  listContent: {
    padding: spacing.md,
    paddingTop: 0,
  },
});

