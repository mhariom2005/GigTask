import { CreateTaskParams, Task, TaskLoadResult, UpdateTaskParams } from '../entities/Task';

export interface TaskRepository {
  getTasks(userId: string): Promise<TaskLoadResult>;
  getCachedTasks(userId: string): Promise<Task[]>;
  createTask(userId: string, params: CreateTaskParams): Promise<Task>;
  updateTask(userId: string, taskId: string, params: UpdateTaskParams): Promise<Task>;
  deleteTask(userId: string, taskId: string): Promise<void>;
  toggleTaskCompletion(userId: string, taskId: string, isCompleted: boolean): Promise<Task>;
  clearLocalCache(userId: string): Promise<void>;
}
