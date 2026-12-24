import { Task, UpdateTaskParams } from '../../entities/Task';
import { TaskRepository } from '../../repositories/TaskRepository';

export class UpdateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string, taskId: string, params: UpdateTaskParams): Promise<Task> {
    const sanitized: UpdateTaskParams = {
      ...params,
      ...(params.title !== undefined ? { title: params.title.trim() } : {}),
      ...(params.description !== undefined ? { description: params.description.trim() } : {}),
    };
    return this.taskRepository.updateTask(userId, taskId, sanitized);
  }
}
