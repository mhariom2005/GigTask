import { CreateTaskParams, Task } from '../../entities/Task';
import { TaskRepository } from '../../repositories/TaskRepository';

export class CreateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string, params: CreateTaskParams): Promise<Task> {
    return this.taskRepository.createTask(userId, {
      title: params.title.trim(),
      description: params.description.trim(),
      dueDate: params.dueDate,
      priority: params.priority,
    });
  }
}
