import { palette, radius, spacing } from '@core/theme/theme';
import { getDueDateStatus } from '@core/utils/dateUtils';
import { Task } from '@domain/entities/Task';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { IconButton, Surface, Text } from 'react-native-paper';

import PriorityBadge from './PriorityBadge';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onToggleComplete: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TaskCard({
  task,
  onPress,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const dueStatus = getDueDateStatus(task.dueDate, task.isCompleted);

  return (
    <Surface style={[styles.card, task.isCompleted && styles.completedCard]} elevation={1}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
        android_ripple={{ color: palette.primaryLight }}
      >
        <View style={styles.row}>
          <Pressable
            onPress={onToggleComplete}
            hitSlop={10}
            style={styles.checkboxWrapper}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.isCompleted }}
            accessibilityLabel={`Mark ${task.title} as ${
              task.isCompleted ? 'incomplete' : 'complete'
            }`}
          >
            <MaterialCommunityIcons
              name={task.isCompleted ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
              size={26}
              color={task.isCompleted ? palette.success : palette.textMuted}
            />
          </Pressable>

          <View style={styles.content}>
            <View style={styles.titleRow}>
              <Text
                variant="titleMedium"
                numberOfLines={1}
                style={[styles.title, task.isCompleted && styles.completedText]}
              >
                {task.title}
              </Text>
              {task.pendingSync ? (
                <MaterialCommunityIcons
                  name="cloud-upload-outline"
                  size={16}
                  color={palette.warning}
                />
              ) : null}
            </View>

            {task.description ? (
              <Text
                variant="bodySmall"
                numberOfLines={2}
                style={[styles.description, task.isCompleted && styles.completedText]}
              >
                {task.description}
              </Text>
            ) : null}

            <View style={styles.metaRow}>
              <PriorityBadge priority={task.priority} compact />

              <View
                style={[
                  styles.dueBadge,
                  dueStatus.isOverdue && styles.overdueBadge,
                  dueStatus.isToday && !task.isCompleted && styles.todayBadge,
                ]}
              >
                <MaterialCommunityIcons
                  name="calendar-clock"
                  size={13}
                  color={
                    dueStatus.isOverdue
                      ? palette.danger
                      : dueStatus.isToday && !task.isCompleted
                      ? palette.warning
                      : palette.textSecondary
                  }
                />
                <Text
                  variant="labelSmall"
                  style={[
                    styles.dueText,
                    dueStatus.isOverdue && styles.overdueText,
                    dueStatus.isToday && !task.isCompleted && styles.todayText,
                  ]}
                >
                  {dueStatus.label}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <IconButton
              icon="pencil-outline"
              size={18}
              iconColor={palette.textSecondary}
              onPress={onEdit}
              accessibilityLabel={`Edit ${task.title}`}
              style={styles.actionButton}
            />
            <IconButton
              icon="trash-can-outline"
              size={18}
              iconColor={palette.danger}
              onPress={onDelete}
              accessibilityLabel={`Delete ${task.title}`}
              style={styles.actionButton}
            />
          </View>
        </View>
      </Pressable>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    overflow: Platform.OS === 'android' ? 'hidden' : 'visible',
    borderWidth: 1,
    borderColor: palette.border,
  },
  completedCard: {
    backgroundColor: '#F8FAFC',
    opacity: 0.88,
  },
  pressable: {
    borderRadius: radius.lg,
  },
  pressed: {
    opacity: 0.92,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    gap: spacing.sm,
  },
  checkboxWrapper: {
    paddingTop: 2,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    flex: 1,
    color: palette.textPrimary,
    fontWeight: '700',
  },
  description: {
    color: palette.textSecondary,
    lineHeight: 18,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: palette.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 2,
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceVariant,
  },
  overdueBadge: {
    backgroundColor: palette.dangerBg,
  },
  todayBadge: {
    backgroundColor: palette.warningBg,
  },
  dueText: {
    color: palette.textSecondary,
    fontWeight: '600',
  },
  overdueText: {
    color: palette.danger,
  },
  todayText: {
    color: palette.warning,
  },
  actions: {
    flexDirection: 'column',
    marginLeft: -spacing.xs,
    marginRight: -spacing.sm,
    marginVertical: -spacing.xs,
  },
  actionButton: {
    margin: 0,
  },
});
