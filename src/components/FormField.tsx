/**
 * 表单字段组件（根据字段类型动态生成输入控件）
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useThemeColors } from '../utils/theme';
import { spacing, borderRadius, typography } from '../constants/theme';
import { Field } from '../types';
import { getToday } from '../utils/date';

interface FormFieldProps {
  field: Field;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
  error?: string;
}

export function FormField({ field, value, onChange, error }: FormFieldProps) {
  const colors = useThemeColors();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);

  // 将字符串值转换为 Date 对象
  const getDateValue = (): Date => {
    if (!value) {
      return new Date();
    }

    const valueStr = String(value);
    try {
      if (field.type === 'date') {
        // yyyy-MM-dd
        const [year, month, day] = valueStr.split('-').map(Number);
        return new Date(year, month - 1, day);
      } else if (field.type === 'time') {
        // HH:mm:ss
        const [hours, minutes, seconds] = valueStr.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, seconds);
        return date;
      } else if (field.type === 'datetime') {
        // yyyy-MM-dd HH:mm:ss
        const [datePart, timePart] = valueStr.split(' ');
        const [year, month, day] = datePart.split('-').map(Number);
        const [hours, minutes, seconds] = timePart.split(':').map(Number);
        return new Date(year, month - 1, day, hours, minutes, seconds);
      }
    } catch (error) {
      console.error('日期解析失败:', error);
    }
    return new Date();
  };

  // 处理日期选择器变化
  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      setShowTimePicker(false);
      setShowDateTimePicker(false);
    }

    if (selectedDate && event.type !== 'dismissed') {
      if (field.type === 'date') {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        onChange(`${year}-${month}-${day}`);
      } else if (field.type === 'time') {
        const hours = String(selectedDate.getHours()).padStart(2, '0');
        const minutes = String(selectedDate.getMinutes()).padStart(2, '0');
        const seconds = String(selectedDate.getSeconds()).padStart(2, '0');
        onChange(`${hours}:${minutes}:${seconds}`);
      } else if (field.type === 'datetime') {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const hours = String(selectedDate.getHours()).padStart(2, '0');
        const minutes = String(selectedDate.getMinutes()).padStart(2, '0');
        const seconds = String(selectedDate.getSeconds()).padStart(2, '0');
        onChange(`${year}-${month}-${day} ${hours}:${minutes}:${seconds}`);
      }
    }

    if (Platform.OS === 'ios') {
      setShowDatePicker(false);
      setShowTimePicker(false);
      setShowDateTimePicker(false);
    }
  };

  const getPlaceholder = () => {
    switch (field.type) {
      case 'date':
        return 'yyyy-MM-dd（例如：2025-01-15）';
      case 'time':
        return 'HH:mm:ss（例如：14:30:00）';
      case 'datetime':
        return 'yyyy-MM-dd HH:mm:ss（例如：2025-01-15 14:30:00）';
      case 'integer':
        return '请输入整数';
      case 'float':
        return '请输入小数';
      default:
        return `请输入${field.label}`;
    }
  };

  const renderInput = () => {
    switch (field.type) {
      case 'text':
        return (
          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.surface, color: colors.text, borderColor: error ? colors.error : colors.border },
            ]}
            value={String(value || '')}
            onChangeText={onChange}
            placeholder={`请输入${field.label}`}
            placeholderTextColor={colors.textSecondary}
            maxLength={field.maxLength}
            multiline={field.maxLength > 100}
            numberOfLines={field.maxLength > 100 ? 4 : 1}
          />
        );

      case 'integer':
        return (
          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.surface, color: colors.text, borderColor: error ? colors.error : colors.border },
            ]}
            value={String(value || '0')}
            onChangeText={(text) => {
              const num = parseInt(text, 10);
              onChange(isNaN(num) ? 0 : num);
            }}
            placeholder="请输入整数"
            placeholderTextColor={colors.textSecondary}
            keyboardType="number-pad"
          />
        );

      case 'float':
        return (
          <TextInput
            style={[
              styles.input,
              { backgroundColor: colors.surface, color: colors.text, borderColor: error ? colors.error : colors.border },
            ]}
            value={String(value || '0')}
            onChangeText={(text) => {
              const num = parseFloat(text);
              onChange(isNaN(num) ? 0 : num);
            }}
            placeholder="请输入小数"
            placeholderTextColor={colors.textSecondary}
            keyboardType="decimal-pad"
          />
        );

      case 'bool':
        return (
          <View style={styles.switchContainer}>
            <Switch
              value={value === true || value === 'true' || value === 1}
              onValueChange={onChange}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.background}
            />
            <Text style={[styles.switchLabel, { color: colors.text }]}>
              {value === true || value === 'true' || value === 1 ? '是' : '否'}
            </Text>
          </View>
        );

      case 'date':
        return (
          <View>
            <TouchableOpacity
              style={[
                styles.input,
                styles.dateInput,
                { backgroundColor: colors.surface, borderColor: error ? colors.error : colors.border },
              ]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[styles.dateText, { color: value ? colors.text : colors.textSecondary }]}>
                {value ? String(value) : getPlaceholder()}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={getDateValue()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date(2100, 11, 31)}
                minimumDate={new Date(1900, 0, 1)}
              />
            )}
          </View>
        );

      case 'time':
        return (
          <View>
            <TouchableOpacity
              style={[
                styles.input,
                styles.dateInput,
                { backgroundColor: colors.surface, borderColor: error ? colors.error : colors.border },
              ]}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={[styles.dateText, { color: value ? colors.text : colors.textSecondary }]}>
                {value ? String(value) : getPlaceholder()}
              </Text>
            </TouchableOpacity>
            {showTimePicker && (
              <DateTimePicker
                value={getDateValue()}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                is24Hour={true}
              />
            )}
          </View>
        );

      case 'datetime':
        return (
          <View>
            <TouchableOpacity
              style={[
                styles.input,
                styles.dateInput,
                { backgroundColor: colors.surface, borderColor: error ? colors.error : colors.border },
              ]}
              onPress={() => setShowDateTimePicker(true)}
            >
              <Text style={[styles.dateText, { color: value ? colors.text : colors.textSecondary }]}>
                {value ? String(value) : getPlaceholder()}
              </Text>
            </TouchableOpacity>
            {showDateTimePicker && (
              <DateTimePicker
                value={getDateValue()}
                mode="datetime"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date(2100, 11, 31)}
                minimumDate={new Date(1900, 0, 1)}
                is24Hour={true}
              />
            )}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>
        {field.label} {field.type === 'text' && `(最大 ${field.maxLength} 字符)`}
      </Text>
      {renderInput()}
      {error && <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    borderWidth: 1,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  switchLabel: {
    fontSize: typography.fontSize.md,
  },
  dateInput: {
    justifyContent: 'center',
    minHeight: 48,
  },
  dateText: {
    fontSize: typography.fontSize.md,
  },
  errorText: {
    fontSize: typography.fontSize.sm,
    marginTop: spacing.xs,
  },
});

