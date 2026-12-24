import { filterAndSortTasksUseCase } from '@core/di/container';
import { palette, radius, spacing } from '@core/theme/theme';
import { Task } from '@domain/entities/Task';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import EmptyState from '@presentation/components/EmptyState';
import FilterBar from '@presentation/components/FilterBar';
import SummaryStrip from '@presentation/components/SummaryStrip';
import TaskCard from '@presentation/components/TaskCard';
import { AppStackParamList } from '@presentation/navigation/types';
import { useAuthStore } from '@presentation/store/useAuthStore';
import { useTaskStore } from '@presentation/store/useTaskStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Dialog,
  FAB,
  IconButton,
  Portal,
  Snackbar,
  Text,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<AppStackParamList, 'TaskList'>;

export default function TaskListScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const tasks = useTaskStore((state) => state.tasks);
  const priorityFilter = useTaskStore((state) => state.priorityFilter);
  const statusFilter = useTaskStore((state) => state.statusFilter);
  const isLoading = useTaskStore((state) => state.isLoading);
  const isRefreshing = useTaskStore((state) => state.isRefreshing);
  const warning = useTaskStore((state) => state.warning);
  const snackbarMessage = useTaskStore((state) => state.snackbarMessage);

  const loadTasks = useTaskStore((state) => state.loadTasks);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const toggleTaskCompletion = useTaskStore((state) => state.toggleTaskCompletion);
  const setPriorityFilter = useTaskStore((state) => state.setPriorityFilter);
  const setStatusFilter = useTaskStore((state) => state.setStatusFilter);
  const resetFilters = useTaskStore((state) => state.resetFilters);
  const clearSnackbar = useTaskStore((state) => state.clearSnackbar);
  const resetStore = useTaskStore((state) => state.resetStore);

  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      void loadTasks(user.uid);
    }
  }, [user?.uid, loadTasks]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasksUseCase.execute(tasks, {
        priority: priorityFilter,
        status: statusFilter,
      }),
    [tasks, priorityFilter, statusFilter]
  );

  const summary = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.isCompleted).length;
    const pending = total - completed;
    const highPriorityPending = tasks.filter(
      (t) => !t.isCompleted && t.priority === 'high'
    ).length;
    return { total, pending, completed, highPriorityPending };
  }, [tasks]);

  const handleRefresh = useCallback(() => {
    if (user?.uid) {
      void loadTasks(user.uid, { isRefresh: true });
    }
  }, [user?.uid, loadTasks]);

  const handleConfirmDelete = async () => {
    if (user?.uid && taskToDelete) {
      await deleteTask(user.uid, taskToDelete.id);
    }
    setTaskToDelete(null);
  };

  const handleConfirmLogout = async () => {
    setShowLogoutDialog(false);
    resetStore();
    await logout();
  };

  const hasActiveFilters = priorityFilter !== 'all' || statusFilter !== 'all';

  const displayName = user?.email ? user.email.split('@')[0] : 'Worker';

  const renderHeader = () => (
    <View>
      <View style={styles.topBar}>
        <View style={styles.greetingContainer}>
          <Text variant="labelMedium" style={styles.greetingLabel}>
            GigTask Workspace
          </Text>
          <Text variant="headlineSmall" style={styles.greetingTitle} numberOfLines={1}>
            Hi, {displayName}
          </Text>
        </View>
        <IconButton
          icon="logout"
          mode="outlined"
          size={20}
          iconColor={palette.textSecondary}
          onPress={() => setShowLogoutDialog(true)}
          accessibilityLabel="Log out"
          style={styles.logoutButton}
        />
      </View>

      {warning ? (
        <View style={styles.warningBanner}>
          <MaterialCommunityIcons
            name="cloud-off-outline"
            size={18}
            color={palette.warning}
          />
          <Text variant="bodySmall" style={styles.warningText}>
            {warning}
          </Text>
        </View>
      ) : null}

      <SummaryStrip
        total={summary.total}
        pending={summary.pending}
        completed={summary.completed}
        highPriorityPending={summary.highPriorityPending}
      />

      <FilterBar
        priorityFilter={priorityFilter}
        statusFilter={statusFilter}
        onChangePriority={setPriorityFilter}
        onChangeStatus={setStatusFilter}
        onClearFilters={resetFilters}
      />

      <View style={styles.listHeaderRow}>
        <Text variant="titleSmall" style={styles.listTitle}>
          Tasks ({filteredTasks.length})
        </Text>
        <View style={styles.sortPill}>
          <MaterialCommunityIcons
            name="sort-calendar-ascending"
            size={14}
            color={palette.textSecondary}
          />
          <Text variant="labelSmall" style={styles.sortText}>
            Due date: earliest first
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {isLoading && tasks.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={palette.primary} />
          <Text variant="bodyMedium" style={styles.loaderText}>
            Loading your tasks...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[palette.primary]}
              tintColor={palette.primary}
            />
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
              onToggleComplete={() => {
                if (user?.uid) {
                  void toggleTaskCompletion(user.uid, item);
                }
              }}
              onEdit={() => navigation.navigate('TaskForm', { taskId: item.id })}
              onDelete={() => setTaskToDelete(item)}
            />
          )}
          ListEmptyComponent={
            hasActiveFilters ? (
              <EmptyState
                icon="filter-off-outline"
                title="No matching tasks"
                description="Try clearing or changing your priority and status filters."
                actionLabel="Clear Filters"
                onAction={resetFilters}
              />
            ) : (
              <EmptyState
                icon="clipboard-check-outline"
                title="No tasks yet"
                description="Add your first gig task with a due date and priority to stay organized."
                actionLabel="Add First Task"
                onAction={() => navigation.navigate('TaskForm', {})}
              />
            )
          }
        />
      )}

      <FAB
        icon="plus"
        label="New Task"
        onPress={() => navigation.navigate('TaskForm', {})}
        style={styles.fab}
        color="#FFFFFF"
      />

      <Portal>
        <Dialog visible={Boolean(taskToDelete)} onDismiss={() => setTaskToDelete(null)}>
          <Dialog.Title>Delete task?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to delete "{taskToDelete?.title}"? This action cannot be
              undone.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setTaskToDelete(null)}>Cancel</Button>
            <Button textColor={palette.danger} onPress={handleConfirmDelete}>
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={showLogoutDialog} onDismiss={() => setShowLogoutDialog(false)}>
          <Dialog.Title>Sign out?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              You are signed in as {user?.email}. Do you want to sign out?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowLogoutDialog(false)}>Cancel</Button>
            <Button textColor={palette.danger} onPress={handleConfirmLogout}>
              Sign Out
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <Snackbar
        visible={Boolean(snackbarMessage)}
        onDismiss={clearSnackbar}
        duration={2600}
        style={styles.snackbar}
      >
        {snackbarMessage ?? ''}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loaderText: {
    color: palette.textSecondary,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 100,
    flexGrow: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  greetingContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  greetingLabel: {
    color: palette.primary,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  greetingTitle: {
    color: palette.textPrimary,
    fontWeight: '800',
    marginTop: 2,
  },
  logoutButton: {
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: palette.warningBg,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: '#FFCC80',
  },
  warningText: {
    flex: 1,
    color: '#6D4C41',
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  listTitle: {
    color: palette.textPrimary,
    fontWeight: '700',
  },
  sortPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    backgroundColor: palette.surfaceVariant,
    borderRadius: radius.pill,
  },
  sortText: {
    color: palette.textSecondary,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    backgroundColor: palette.primary,
    borderRadius: radius.lg,
  },
  snackbar: {
    marginBottom: spacing.sm,
  },
});
