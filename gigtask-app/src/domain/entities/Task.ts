export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskStatusFilter = 'all' | 'incomplete' | 'completed';

export type TaskPriorityFilter = 'all' | TaskPriority;

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  dueDate: string; // ISO-8601 date string
  priority: TaskPriority;
  isCompleted: boolean;
  createdAt: string; // ISO-8601 date string
  updatedAt: string; // ISO-8601 date string
  /** True when the change is saved locally and waiting to sync to Firestore. */
  pendingSync?: boolean;
}

export interface CreateTaskParams {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
}

export interface UpdateTaskParams {
  title?: string;
  description?: string;
  dueDate?: string;
  priority?: TaskPriority;
  isCompleted?: boolean;
}

export interface TaskFilterCriteria {
  priority: TaskPriorityFilter;
  status: TaskStatusFilter;
}

export interface TaskLoadResult {
  tasks: Task[];
  source: 'remote' | 'cache';
  warning?: string;
}
