import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '@domain/entities/Task';

import { TaskMapper } from '../../models/TaskModel';

const TASKS_CACHE_PREFIX = '@gigtask/tasks_v1/';
const PENDING_DELETES_PREFIX = '@gigtask/pending_deletes_v1/';

export class TaskLocalDataSource {
  private getTasksKey(userId: string): string {
    return `${TASKS_CACHE_PREFIX}${userId}`;
  }

  private getPendingDeletesKey(userId: string): string {
    return `${PENDING_DELETES_PREFIX}${userId}`;
  }

  async getTasks(userId: string): Promise<Task[]> {
    try {
      const raw = await AsyncStorage.getItem(this.getTasksKey(userId));
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.map((item) => TaskMapper.fromLocal(item as Task));
    } catch {
      return [];
    }
  }

  async saveTasks(userId: string, tasks: Task[]): Promise<void> {
    await AsyncStorage.setItem(this.getTasksKey(userId), JSON.stringify(tasks));
  }

  async upsertTask(userId: string, task: Task): Promise<Task[]> {
    const current = await this.getTasks(userId);
    const index = current.findIndex((item) => item.id === task.id);
    const next =
      index >= 0
        ? current.map((item) => (item.id === task.id ? task : item))
        : [...current, task];
    await this.saveTasks(userId, next);
    return next;
  }

  async removeTask(userId: string, taskId: string): Promise<Task[]> {
    const current = await this.getTasks(userId);
    const next = current.filter((item) => item.id !== taskId);
    await this.saveTasks(userId, next);
    return next;
  }

  async getPendingDeletes(userId: string): Promise<string[]> {
    try {
      const raw = await AsyncStorage.getItem(this.getPendingDeletesKey(userId));
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  }

  async addPendingDelete(userId: string, taskId: string): Promise<void> {
    const current = await this.getPendingDeletes(userId);
    if (!current.includes(taskId)) {
      await AsyncStorage.setItem(
        this.getPendingDeletesKey(userId),
        JSON.stringify([...current, taskId])
      );
    }
  }

  async clearPendingDeletes(userId: string): Promise<void> {
    await AsyncStorage.removeItem(this.getPendingDeletesKey(userId));
  }

  async clearUserCache(userId: string): Promise<void> {
    await AsyncStorage.multiRemove([
      this.getTasksKey(userId),
      this.getPendingDeletesKey(userId),
    ]);
  }
}
