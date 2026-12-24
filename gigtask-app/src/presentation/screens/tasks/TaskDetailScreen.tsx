import { palette, radius, spacing } from '@core/theme/theme';
import { formatDate, formatDateTime, getDueDateStatus } from '@core/utils/dateUtils';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import EmptyState from '@presentation/components/EmptyState';
import PriorityBadge from '@presentation/components/PriorityBadge';
import { AppStackParamList } from '@presentation/navigation/types';
import { useAuthStore } from '@presentation/store/useAuthStore';
import { useTaskStore } from '@presentation/store/useTaskStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Dialog, Divider, Portal, Surface, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<AppStackParamList, 'TaskDetail'>;

export default function TaskDetailScreen({ navigation, route }: Props) {
  const { taskId } = route.params;
  const user = useAuthStore((state) => state.user);
  const task = useTaskStore((state) => state.tasks.find((item) => item.id === taskId));
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const deleteTask = useTaskStore((state) => state.deleteTask);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!task) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <EmptyState
          icon="file-search-outline"
          title="Task not found"
          description="This task may have been deleted."
          actionLabel="Back to Tasks"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const dueStatus = getDueDateStatus(task.dueDate, task.isCompleted);

  const handleToggle = () => {
    if (user?.uid) {
      void toggleTaskCompletion(user.uid, task);
    }
  };

  const handleDelete = async () => {
    setShowDeleteDialog(false);
    if (user?.uid) {
      const deleted = await deleteTask(user.uid, task.id);
      if (deleted) {
        navigation.goBack();
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Surface style={styles.card} elevation={1}>
          <View style={styles.badgesRow}>
            <PriorityBadge priority={task.priority} />
            <View
              style={[
                styles.statusBadge,
                task.isCompleted ? styles.completedBadge : styles.pendingBadge,
              ]}
            >
              <MaterialCommunityIcons
                name={task.isCompleted ? 'check-circle' : 'progress-clock'}
                size={14}
                color={task.isCompleted ? palette.success : palette.primary}
              />
              <Text
                variant="labelSmall"
                style={[
                  styles.statusText,
                  { color: task.isCompleted ? palette.success : palette.primary },
                ]}
              >
                {task.isCompleted ? 'Completed' : 'Incomplete'}
              </Text>
            </View>
            {task.pendingSync ? (
              <View style={styles.syncBadge}>
                <MaterialCommunityIcons
                  name="cloud-upload-outline"
                  size={13}
                  color={palette.warning}
                />
                <Text variant="labelSmall" style={styles.syncText}>
                  Pending sync
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            variant="headlineSmall"
            style={[styles.title, task.isCompleted && styles.completedTitle]}
          >
            {task.title}
          </Text>

          <Divider style={styles.divider} />

          <Text variant="labelMedium" style={styles.sectionLabel}>
            DESCRIPTION
          </Text>
          <Text variant="bodyLarge" style={styles.description}>
            {task.description ? task.description : 'No description provided for this task.'}
          </Text>

          <Divider style={styles.divider} />

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <MaterialCommunityIcons
                name="calendar-month-outline"
                size={20}
                color={dueStatus.isOverdue ? palette.danger : palette.primary}
              />
              <View style={styles.metaTextContainer}>
                <Text variant="labelSmall" style={styles.metaLabel}>
                  Due Date
                </Text>
                <Text
                  variant="bodyMedium"
                  style={[
                    styles.metaValue,
                    dueStatus.isOverdue && { color: palette.danger },
                  ]}
                >
                  {formatDate(task.dueDate)} ({dueStatus.label})
                </Text>
              </View>
            </View>

            <View style={styles.metaItem}>
              <MaterialCommunityIcons
                name="clock-plus-outline"
                size={20}
                color={palette.textSecondary}
              />
              <View style={styles.metaTextContainer}>
                <Text variant="labelSmall" style={styles.metaLabel}>
                  Created
                </Text>
                <Text variant="bodyMedium" style={styles.metaValue}>
                  {formatDateTime(task.createdAt)}
                </Text>
              </View>
            </View>

            <View style={styles.metaItem}>
              <MaterialCommunityIcons
                name="update"
                size={20}
                color={palette.textSecondary}
              />
              <View style={styles.metaTextContainer}>
                <Text variant="labelSmall" style={styles.metaLabel}>
                  Last Updated
                </Text>
                <Text variant="bodyMedium" style={styles.metaValue}>
                  {formatDateTime(task.updatedAt)}
                </Text>
              </View>
            </View>
          </View>
        </Surface>

        <View style={styles.actionsContainer}>
          <Button
            mode="contained"
            icon={task.isCompleted ? 'restore' : 'check-circle-outline'}
            onPress={handleToggle}
            buttonColor={task.isCompleted ? palette.secondary : palette.success}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            {task.isCompleted ? 'Mark as Incomplete' : 'Mark as Complete'}
          </Button>

          <Button
            mode="outlined"
            icon="pencil-outline"
            onPress={() => navigation.navigate('TaskForm', { taskId: task.id })}
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            Edit Task
          </Button>

          <Button
            mode="text"
            icon="trash-can-outline"
            textColor={palette.danger}
            onPress={() => setShowDeleteDialog(true)}
            style={styles.deleteButton}
          >
            Delete Task
          </Button>
        </View>
      </ScrollView>

      <Portal>
        <Dialog visible={showDeleteDialog} onDismiss={() => setShowDeleteDialog(false)}>
          <Dialog.Title>Delete task?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to permanently delete "{task.title}"?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button textColor={palette.danger} onPress={handleDelete}>
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.border,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  completedBadge: {
    backgroundColor: palette.successBg,
  },
  pendingBadge: {
    backgroundColor: palette.primaryLight,
  },
  statusText: {
    fontWeight: '700',
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: palette.warningBg,
  },
  syncText: {
    color: palette.warning,
    fontWeight: '600',
  },
  title: {
    color: palette.textPrimary,
    fontWeight: '800',
    lineHeight: 30,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: palette.textMuted,
  },
  divider: {
    marginVertical: spacing.lg,
    backgroundColor: palette.border,
  },
  sectionLabel: {
    color: palette.textSecondary,
    letterSpacing: 0.7,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  description: {
    color: palette.textPrimary,
    lineHeight: 24,
  },
  metaGrid: {
    gap: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  metaTextContainer: {
    flex: 1,
  },
  metaLabel: {
    color: palette.textSecondary,
  },
  metaValue: {
    color: palette.textPrimary,
    fontWeight: '600',
    marginTop: 2,
  },
  actionsContainer: {
    gap: spacing.sm,
  },
  actionButton: {
    borderRadius: radius.md,
  },
  actionButtonContent: {
    paddingVertical: spacing.xs,
  },
  deleteButton: {
    marginTop: spacing.xs,
  },
});
