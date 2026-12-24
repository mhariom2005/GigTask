import { TaskRepository } from '../../repositories/TaskRepository';

export class DeleteTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string, taskId: string): Promise<void> {
    return this.taskRepository.deleteTask(userId, taskId);
  }
}
