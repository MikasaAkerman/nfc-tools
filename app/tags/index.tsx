/**
 * 标签管理页面
 */

import React, { useState, useCallback } from 'react';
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
import { TagCard, EmptyState } from '@/src/components';
import { getAllTagRecords, deleteTagRecord } from '@/src/storage/tagStorage';
import { getTemplates } from '@/src/services/templateService';
import { TagRecord, Template } from '@/src/types';

export default function TagsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [tags, setTags] = useState<TagRecord[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tagsData, templatesData] = await Promise.all([
        getAllTagRecords(),
        getTemplates(),
      ]);
      setTags(tagsData);
      setTemplates(templatesData);
    } catch (error) {
      console.error('加载数据失败:', error);
      Alert.alert('错误', '加载标签列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 监听页面焦点，返回时刷新列表
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleEdit = (tagRecord: TagRecord) => {
    // 跳转到写入页面，并传递标签ID和数据
    router.push({
      pathname: '/write',
      params: {
        tagId: tagRecord.id,
        templateId: tagRecord.templateId,
        prefillData: JSON.stringify(tagRecord.data),
      },
    });
  };

  const handleDelete = (tagRecord: TagRecord) => {
    Alert.alert('确认删除', `确定要删除标签 "${tagRecord.id.substring(0, 8)}..." 吗？`, [
      {
        text: '取消',
        style: 'cancel',
      },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTagRecord(tagRecord.id);
            await loadData();
          } catch (error) {
            console.error('删除标签失败:', error);
            Alert.alert('错误', '删除标签失败');
          }
        },
      },
    ]);
  };

  const getTemplateName = (templateId: string): string => {
    const template = templates.find((t) => t.id === templateId);
    return template?.name || '未知模板';
  };

  const getTemplate = (templateId: string): Template | undefined => {
    return templates.find((t) => t.id === templateId);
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
      <View style={[styles.header, { paddingTop: Math.max(insets.top, spacing.md) }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>标签管理</Text>
      </View>

      {tags.length === 0 ? (
        <EmptyState
          title="还没有标签记录"
          message="写入 NFC 标签后，记录会自动保存到这里"
        />
      ) : (
        <FlatList
          data={tags}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TagCard
              tagRecord={item}
              templateName={getTemplateName(item.templateId)}
              template={getTemplate(item.templateId)}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshing={loading}
          onRefresh={loadData}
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
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  listContent: {
    padding: spacing.md,
  },
});

