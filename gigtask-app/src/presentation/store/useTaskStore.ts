import {
  createTaskUseCase,
  deleteTaskUseCase,
  filterAndSortTasksUseCase,
  getTasksUseCase,
  toggleTaskCompletionUseCase,
  updateTaskUseCase,
} from '@core/di/container';
import { toAppError } from '@core/errors/AppError';
import {
  CreateTaskParams,
  Task,
  TaskPriorityFilter,
  TaskStatusFilter,
  UpdateTaskParams,
} from '@domain/entities/Task';
import { create } from 'zustand';

interface TaskState {
  tasks: Task[];
  priorityFilter: TaskPriorityFilter;
  statusFilter: TaskStatusFilter;
  isLoading: boolean;
  isRefreshing: boolean;
  isSaving: boolean;
  dataSource: 'remote' | 'cache' | null;
  warning: string | null;
  error: string | null;
  snackbarMessage: string | null;

  loadTasks: (userId: string, options?: { isRefresh?: boolean }) => Promise<void>;
  createTask: (userId: string, params: CreateTaskParams) => Promise<boolean>;
  updateTask: (userId: string, taskId: string, params: UpdateTaskParams) => Promise<boolean>;
  deleteTask: (userId: string, taskId: string) => Promise<boolean>;
  toggleTaskCompletion: (userId: string, task: Task) => Promise<void>;

  setPriorityFilter: (priority: TaskPriorityFilter) => void;
  setStatusFilter: (status: TaskStatusFilter) => void;
  resetFilters: () => void;

  clearSnackbar: () => void;
  clearError: () => void;
  resetStore: () => void;

  getFilteredTasks: () => Task[];
  getTaskById: (taskId: string) => Task | undefined;
}

const INITIAL_FILTERS = {
  priorityFilter: 'all' as TaskPriorityFilter,
  statusFilter: 'all' as TaskStatusFilter,
};

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  ...INITIAL_FILTERS,
  isLoading: false,
  isRefreshing: false,
  isSaving: false,
  dataSource: null,
  warning: null,
  error: null,
  snackbarMessage: null,

  loadTasks: async (userId, options) => {
    const isRefresh = options?.isRefresh ?? false;

    if (isRefresh) {
      set({ isRefreshing: true, error: null });
    } else {
      set({ isLoading: true, error: null });
      // Instant startup UX: hydrate from AsyncStorage cache before network completes.
      const cached = await getTasksUseCase.getCached(userId);
      if (cached.length > 0 && get().tasks.length === 0) {
        set({ tasks: cached, dataSource: 'cache' });
      }
    }

    try {
      const result = await getTasksUseCase.execute(userId);
      set({
        tasks: result.tasks,
        dataSource: result.source,
        warning: result.warning ?? null,
        isLoading: false,
        isRefreshing: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        isRefreshing: false,
        error: toAppError(error, 'Failed to load tasks.').message,
      });
    }
  },

  createTask: async (userId, params) => {
    set({ isSaving: true, error: null });
    try {
      const created = await createTaskUseCase.execute(userId, params);
      set((state) => ({
        tasks: [...state.tasks, created],
        isSaving: false,
        snackbarMessage: created.pendingSync
          ? 'Task saved offline. It will sync when online.'
          : 'Task created successfully.',
      }));
      return true;
    } catch (error) {
      set({
        isSaving: false,
        error: toAppError(error, 'Failed to create task.').message,
      });
      return false;
    }
  },

  updateTask: async (userId, taskId, params) => {
    set({ isSaving: true, error: null });
    try {
      const updated = await updateTaskUseCase.execute(userId, taskId, params);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === taskId ? updated : task)),
        isSaving: false,
        snackbarMessage: updated.pendingSync
          ? 'Changes saved offline. Will sync when online.'
          : 'Task updated successfully.',
      }));
      return true;
    } catch (error) {
      set({
        isSaving: false,
        error: toAppError(error, 'Failed to update task.').message,
      });
      return false;
    }
  },

  deleteTask: async (userId, taskId) => {
    set({ isSaving: true, error: null });
    try {
      await deleteTaskUseCase.execute(userId, taskId);
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== taskId),
        isSaving: false,
        snackbarMessage: 'Task deleted.',
      }));
      return true;
    } catch (error) {
      set({
        isSaving: false,
        error: toAppError(error, 'Failed to delete task.').message,
      });
      return false;
    }
  },

  toggleTaskCompletion: async (userId, task) => {
    const nextCompleted = !task.isCompleted;
    // Optimistic UI update for snappy feedback.
    set((state) => ({
      tasks: state.tasks.map((item) =>
        item.id === task.id ? { ...item, isCompleted: nextCompleted } : item
      ),
    }));

    try {
      const updated = await toggleTaskCompletionUseCase.execute(userId, task.id, nextCompleted);
      set((state) => ({
        tasks: state.tasks.map((item) => (item.id === task.id ? updated : item)),
        snackbarMessage: nextCompleted ? 'Marked as completed.' : 'Marked as incomplete.',
      }));
    } catch (error) {
      // Revert on unexpected failure.
      set((state) => ({
        tasks: state.tasks.map((item) => (item.id === task.id ? task : item)),
        error: toAppError(error, 'Failed to update task status.').message,
      }));
    }
  },

  setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  resetFilters: () => set({ ...INITIAL_FILTERS }),

  clearSnackbar: () => set({ snackbarMessage: null }),
  clearError: () => set({ error: null }),
  resetStore: () =>
    set({
      tasks: [],
      ...INITIAL_FILTERS,
      isLoading: false,
      isRefreshing: false,
      isSaving: false,
      dataSource: null,
      warning: null,
      error: null,
      snackbarMessage: null,
    }),

  getFilteredTasks: () => {
    const { tasks, priorityFilter, statusFilter } = get();
    return filterAndSortTasksUseCase.execute(tasks, {
      priority: priorityFilter,
      status: statusFilter,
    });
  },

  getTaskById: (taskId) => get().tasks.find((task) => task.id === taskId),
}));
