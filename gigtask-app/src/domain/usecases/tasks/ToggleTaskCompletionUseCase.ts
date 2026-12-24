import { Task } from '../../entities/Task';
import { TaskRepository } from '../../repositories/TaskRepository';

export class ToggleTaskCompletionUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string, taskId: string, isCompleted: boolean): Promise<Task> {
    return this.taskRepository.toggleTaskCompletion(userId, taskId, isCompleted);
  }
}
