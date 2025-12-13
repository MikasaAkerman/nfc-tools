/**
 * 待触发通知任务管理页面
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
import { spacing, typography, borderRadius } from '@/src/constants/theme';
import { EmptyState } from '@/src/components';
import {
  getAllNotificationTasks,
  deleteNotificationTask,
} from '@/src/storage/notificationStorage';
import { getTemplates } from '@/src/services/templateService';
import { checkAndTriggerScheduledNotifications } from '@/src/services/notificationRuleService';
import { NotificationTask, Template } from '@/src/types';
import { formatDate } from '@/src/utils/date';

type FilterType = 'all' | 'pending' | 'triggered';

export default function NotificationTasksScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const [tasks, setTasks] = useState<NotificationTask[]>([]);
  const [allTasks, setAllTasks] = useState<NotificationTask[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('pending');

  const loadData = async () => {
    try {
      setLoading(true);
      
      // 先检查并触发到期的通知任务
      try {
        await checkAndTriggerScheduledNotifications();
      } catch (error) {
        console.error('检查通知任务失败:', error);
        // 不阻止页面加载，继续执行
      }
      
      const [tasksData, templatesData] = await Promise.all([
        getAllNotificationTasks(),
        getTemplates(),
      ]);
      setAllTasks(tasksData);
      setTemplates(templatesData);
      applyFilter(tasksData, filter);
    } catch (error) {
      console.error('加载数据失败:', error);
      Alert.alert('错误', '加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (tasksData: NotificationTask[], currentFilter: FilterType) => {
    let filtered: NotificationTask[] = [];
    switch (currentFilter) {
      case 'pending':
        filtered = tasksData.filter((t) => !t.isTriggered);
        break;
      case 'triggered':
        filtered = tasksData.filter((t) => t.isTriggered);
        break;
      case 'all':
      default:
        filtered = tasksData;
        break;
    }
    // 按触发时间倒序排列
    filtered.sort((a, b) => {
      const dateA = new Date(a.triggerDate).getTime();
      const dateB = new Date(b.triggerDate).getTime();
      return dateB - dateA;
    });
    setTasks(filtered);
  };

  const handleFilterChange = (newFilter: FilterType) => {
    setFilter(newFilter);
    applyFilter(allTasks, newFilter);
  };

  // 监听页面焦点，返回时刷新列表
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleDelete = (task: NotificationTask) => {
    Alert.alert(
      '确认删除',
      `确定要删除通知任务"${task.title}"吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNotificationTask(task.id);
              await loadData();
            } catch (error) {
              console.error('删除通知任务失败:', error);
              Alert.alert('错误', '删除通知任务失败');
            }
          },
        },
      ]
    );
  };

  const getTemplateName = (templateId: string): string => {
    const template = templates.find((t) => t.id === templateId);
    return template?.name || '未知模板';
  };

  const formatTriggerDateTime = (triggerDate: string): string => {
    try {
      const date = new Date(triggerDate);
      const dateStr = formatDate(date.toISOString().split('T')[0]);
      const timeStr = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
      return `${dateStr} ${timeStr}`;
    } catch {
      return triggerDate;
    }
  };

  const renderTaskItem = ({ item: task }: { item: NotificationTask }) => {
    const triggerDate = new Date(task.triggerDate);
    const now = new Date();
    const isOverdue = !task.isTriggered && triggerDate < now;

    return (
      <View
        style={[
          styles.taskCard,
          {
            backgroundColor: task.isTriggered 
              ? colors.success + '10' 
              : isOverdue 
                ? colors.error + '20' 
                : colors.surface,
            borderLeftColor: task.isTriggered 
              ? colors.success 
              : isOverdue 
                ? colors.error 
                : colors.primary,
          },
        ]}
      >
        <View style={styles.taskHeader}>
          <Text style={[styles.taskTitle, { color: colors.text }]}>{task.title}</Text>
          <View style={styles.badgeContainer}>
            {task.isTriggered && (
              <View style={[styles.badge, { backgroundColor: colors.success }]}>
                <Text style={styles.badgeText}>已触发</Text>
              </View>
            )}
            {!task.isTriggered && isOverdue && (
              <View style={[styles.badge, { backgroundColor: colors.error }]}>
                <Text style={styles.badgeText}>已过期</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.taskInfo}>
          <Text style={[styles.taskInfoText, { color: colors.textSecondary }]}>
            模板: {getTemplateName(task.templateId)}
          </Text>
          <Text style={[styles.taskInfoText, { color: colors.textSecondary }]}>
            字段值: {task.fieldValue}
          </Text>
          <Text style={[styles.taskInfoText, { color: colors.textSecondary }]}>
            触发时间: {formatTriggerDateTime(task.triggerDate)}
          </Text>
          {task.isTriggered && task.triggeredAt && (
            <Text style={[styles.taskInfoText, { color: colors.textSecondary }]}>
              已触发于: {formatTriggerDateTime(task.triggeredAt)}
            </Text>
          )}
        </View>
        <View style={styles.taskActions}>
          <TouchableOpacity
            style={[styles.actionButton, { borderColor: colors.error }]}
            onPress={() => handleDelete(task)}
          >
            <Text style={[styles.actionButtonText, { color: colors.error }]}>删除</Text>
          </TouchableOpacity>
        </View>
      </View>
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>通知任务</Text>
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                backgroundColor: filter === 'pending' ? colors.primary : colors.surface,
                borderColor: filter === 'pending' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleFilterChange('pending')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'pending' ? '#FFFFFF' : colors.text,
                },
              ]}
            >
              待触发
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                backgroundColor: filter === 'triggered' ? colors.primary : colors.surface,
                borderColor: filter === 'triggered' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleFilterChange('triggered')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'triggered' ? '#FFFFFF' : colors.text,
                },
              ]}
            >
              已触发
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                backgroundColor: filter === 'all' ? colors.primary : colors.surface,
                borderColor: filter === 'all' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleFilterChange('all')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'all' ? '#FFFFFF' : colors.text,
                },
              ]}
            >
              全部
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {tasks.length === 0 ? (
        <EmptyState
          title={
            filter === 'pending'
              ? '没有待触发的通知'
              : filter === 'triggered'
                ? '没有已触发的通知'
                : '没有通知任务'
          }
          message={
            filter === 'pending'
              ? '所有通知任务都已触发或已移除'
              : filter === 'triggered'
                ? '还没有通知被触发'
                : '创建通知规则后，任务会显示在这里'
          }
        />
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTaskItem}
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
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.sm,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  filterButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  listContent: {
    padding: spacing.md,
  },
  taskCard: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  taskTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    flex: 1,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: typography.fontSize.xs,
  },
  taskInfo: {
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  taskInfoText: {
    fontSize: typography.fontSize.sm,
  },
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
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

