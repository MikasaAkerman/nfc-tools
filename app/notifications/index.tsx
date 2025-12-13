/**
 * 通知规则管理页面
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
  Switch,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '@/src/utils/theme';
import { spacing, typography, borderRadius } from '@/src/constants/theme';
import { EmptyState } from '@/src/components';
import {
  getAllNotificationRules,
  deleteNotificationRule,
  updateNotificationRule,
} from '@/src/storage/notificationRuleStorage';
import { getTemplates } from '@/src/services/templateService';
import { NotificationRule, Template } from '@/src/types';
import { formatDate } from '@/src/utils/date';

export default function NotificationsScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [rules, setRules] = useState<NotificationRule[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rulesData, templatesData] = await Promise.all([
        getAllNotificationRules(),
        getTemplates(),
      ]);
      setRules(rulesData);
      setTemplates(templatesData);
    } catch (error) {
      console.error('加载数据失败:', error);
      Alert.alert('错误', '加载数据失败');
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

  const handleCreate = () => {
    router.push('/notifications/new');
  };

  const handleEdit = (rule: NotificationRule) => {
    router.push(`/notifications/${rule.id}`);
  };

  const handleDelete = (rule: NotificationRule) => {
    const template = templates.find((t) => t.id === rule.templateId);
    Alert.alert(
      '确认删除',
      `确定要删除通知规则"${rule.title}"吗？此操作无法撤销。`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNotificationRule(rule.id);
              await loadData();
            } catch (error) {
              console.error('删除通知规则失败:', error);
              Alert.alert('错误', '删除通知规则失败');
            }
          },
        },
      ]
    );
  };

  const handleToggleEnabled = async (rule: NotificationRule) => {
    try {
      await updateNotificationRule(rule.id, { isEnabled: !rule.isEnabled });
      await loadData();
    } catch (error) {
      console.error('更新通知规则失败:', error);
      Alert.alert('错误', '更新通知规则失败');
    }
  };

  const getTemplateName = (templateId: string): string => {
    const template = templates.find((t) => t.id === templateId);
    return template?.name || '未知模板';
  };

  const renderRuleItem = ({ item: rule }: { item: NotificationRule }) => {
    const template = templates.find((t) => t.id === rule.templateId);
    const field = template?.fields.find((f) => f.label === rule.fieldLabel);

    return (
      <TouchableOpacity
        style={[styles.ruleCard, { backgroundColor: colors.surface }]}
        onPress={() => handleEdit(rule)}
      >
        <View style={styles.ruleHeader}>
          <View style={styles.ruleHeaderLeft}>
            <Text style={[styles.ruleTitle, { color: colors.text }]}>{rule.title}</Text>
            {!rule.isEnabled && (
              <View style={[styles.disabledBadge, { backgroundColor: colors.textSecondary + '40' }]}>
                <Text style={[styles.disabledBadgeText, { color: colors.textSecondary }]}>已禁用</Text>
              </View>
            )}
          </View>
          <Switch
            value={rule.isEnabled}
            onValueChange={() => handleToggleEnabled(rule)}
            onPress={(e) => e.stopPropagation()}
          />
        </View>
        <View style={styles.ruleInfo}>
          <Text style={[styles.ruleInfoText, { color: colors.textSecondary }]}>
            模板: {getTemplateName(rule.templateId)}
          </Text>
          <Text style={[styles.ruleInfoText, { color: colors.textSecondary }]}>
            字段: {field?.label || rule.fieldLabel}
          </Text>
          <Text style={[styles.ruleInfoText, { color: colors.textSecondary }]}>
            触发时间: {rule.triggerTime}
          </Text>
        </View>
        <View style={styles.ruleActions}>
          <TouchableOpacity
            style={[styles.actionButton, { borderColor: colors.error }]}
            onPress={(e) => {
              e.stopPropagation();
              handleDelete(rule);
            }}
          >
            <Text style={[styles.actionButtonText, { color: colors.error }]}>删除</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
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
      <View style={[styles.header, { paddingTop: Math.max(insets.top, spacing.md) }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>通知规则</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerButton, { borderColor: colors.border }]}
            onPress={() => router.push('/notifications/tasks')}
          >
            <Text style={[styles.headerButtonText, { color: colors.text }]}>待触发通知</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: colors.primary }]}
            onPress={handleCreate}
          >
            <Text style={styles.createButtonText}>+ 新建规则</Text>
          </TouchableOpacity>
        </View>
      </View>

      {rules.length === 0 ? (
        <EmptyState
          title="还没有通知规则"
          message="点击上方按钮创建第一个通知规则"
        />
      ) : (
        <FlatList
          data={rules}
          renderItem={renderRuleItem}
          keyExtractor={(item) => item.id}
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
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  headerButton: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  headerButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  createButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
  listContent: {
    padding: spacing.md,
  },
  ruleCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  ruleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  ruleHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.sm,
  },
  ruleTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
  },
  disabledBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  disabledBadgeText: {
    fontSize: typography.fontSize.xs,
  },
  ruleInfo: {
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  ruleInfoText: {
    fontSize: typography.fontSize.sm,
  },
  ruleActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  actionButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
});

