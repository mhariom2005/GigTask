import { AppError } from '@core/errors/AppError';
import { generateId } from '@core/utils/idGenerator';
import { CreateTaskParams, Task, TaskLoadResult, UpdateTaskParams } from '@domain/entities/Task';
import { TaskRepository } from '@domain/repositories/TaskRepository';

import { TaskLocalDataSource } from '../datasources/local/TaskLocalDataSource';
import { FirestoreTaskDataSource } from '../datasources/remote/FirestoreTaskDataSource';

export class TaskRepositoryImpl implements TaskRepository {
  constructor(
    private readonly remoteDataSource: FirestoreTaskDataSource,
    private readonly localDataSource: TaskLocalDataSource
  ) {}

  async getCachedTasks(userId: string): Promise<Task[]> {
    return this.localDataSource.getTasks(userId);
  }

  async getTasks(userId: string): Promise<TaskLoadResult> {
    const cachedTasks = await this.localDataSource.getTasks(userId);

    try {
      await this.flushPendingChanges(userId, cachedTasks);
      const remoteTasks = await this.remoteDataSource.getTasks(userId);
      await this.localDataSource.saveTasks(userId, remoteTasks);
      return {
        tasks: remoteTasks,
        source: 'remote',
      };
    } catch {
      return {
        tasks: cachedTasks,
        source: 'cache',
        warning: 'Showing offline cached tasks. Pull down to retry syncing.',
      };
    }
  }

  async createTask(userId: string, params: CreateTaskParams): Promise<Task> {
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId('task'),
      userId,
      title: params.title,
      description: params.description,
      dueDate: params.dueDate,
      priority: params.priority,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
      pendingSync: false,
    };

    try {
      await this.remoteDataSource.saveTask(userId, task);
      await this.localDataSource.upsertTask(userId, task);
      return task;
    } catch {
      const offlineTask: Task = { ...task, pendingSync: true };
      await this.localDataSource.upsertTask(userId, offlineTask);
      return offlineTask;
    }
  }

  async updateTask(userId: string, taskId: string, params: UpdateTaskParams): Promise<Task> {
    const cachedTasks = await this.localDataSource.getTasks(userId);
    const existing = cachedTasks.find((task) => task.id === taskId);

    if (!existing) {
      throw new AppError('Task not found.', 'NOT_FOUND');
    }

    const updated: Task = {
      ...existing,
      ...params,
      updatedAt: new Date().toISOString(),
      pendingSync: false,
    };

    try {
      await this.remoteDataSource.saveTask(userId, updated);
      await this.localDataSource.upsertTask(userId, updated);
      return updated;
    } catch {
      const offlineTask: Task = { ...updated, pendingSync: true };
      await this.localDataSource.upsertTask(userId, offlineTask);
      return offlineTask;
    }
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    await this.localDataSource.removeTask(userId, taskId);

    try {
      await this.remoteDataSource.deleteTask(userId, taskId);
    } catch {
      await this.localDataSource.addPendingDelete(userId, taskId);
    }
  }

  async toggleTaskCompletion(
    userId: string,
    taskId: string,
    isCompleted: boolean
  ): Promise<Task> {
    return this.updateTask(userId, taskId, { isCompleted });
  }

  async clearLocalCache(userId: string): Promise<void> {
    await this.localDataSource.clearUserCache(userId);
  }

  private async flushPendingChanges(userId: string, cachedTasks: Task[]): Promise<void> {
    const pendingDeletes = await this.localDataSource.getPendingDeletes(userId);
    if (pendingDeletes.length > 0) {
      for (const taskId of pendingDeletes) {
        await this.remoteDataSource.deleteTask(userId, taskId);
      }
      await this.localDataSource.clearPendingDeletes(userId);
    }

    const pendingUpserts = cachedTasks.filter(
      (task) => task.pendingSync && !pendingDeletes.includes(task.id)
    );
    for (const task of pendingUpserts) {
      await this.remoteDataSource.saveTask(userId, { ...task, pendingSync: false });
    }
  }
}
