import { Task, TaskPriority } from '@domain/entities/Task';

export interface TaskDTO {
  id: string;
  userId: string;
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

const VALID_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

function normalizePriority(value: unknown): TaskPriority {
  if (typeof value === 'string' && VALID_PRIORITIES.includes(value as TaskPriority)) {
    return value as TaskPriority;
  }
  return 'medium';
}

function normalizeIsoDate(value: unknown): string {
  if (typeof value === 'string' && !Number.isNaN(new Date(value).getTime())) {
    return value;
  }
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const possible = (value as { toDate: () => Date }).toDate();
    if (possible instanceof Date && !Number.isNaN(possible.getTime())) {
      return possible.toISOString();
    }
  }
  return new Date().toISOString();
}

export const TaskMapper = {
  toDTO(task: Task): TaskDTO {
    return {
      id: task.id,
      userId: task.userId,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      priority: task.priority,
      isCompleted: Boolean(task.isCompleted),
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  },

  fromRemote(id: string, userId: string, raw: Record<string, unknown>): Task {
    return {
      id,
      userId: typeof raw.userId === 'string' ? raw.userId : userId,
      title: typeof raw.title === 'string' ? raw.title : 'Untitled Task',
      description: typeof raw.description === 'string' ? raw.description : '',
      dueDate: normalizeIsoDate(raw.dueDate),
      priority: normalizePriority(raw.priority),
      isCompleted: Boolean(raw.isCompleted),
      createdAt: normalizeIsoDate(raw.createdAt),
      updatedAt: normalizeIsoDate(raw.updatedAt),
      pendingSync: false,
    };
  },

  fromLocal(raw: Task): Task {
    return {
      ...raw,
      priority: normalizePriority(raw.priority),
      isCompleted: Boolean(raw.isCompleted),
    };
  },
};
