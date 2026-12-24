import { Task } from '@domain/entities/Task';
import { TaskRepository } from '@domain/repositories/TaskRepository';
import { CreateTaskUseCase } from '@domain/usecases/tasks/CreateTaskUseCase';
import { DeleteTaskUseCase } from '@domain/usecases/tasks/DeleteTaskUseCase';
import { ToggleTaskCompletionUseCase } from '@domain/usecases/tasks/ToggleTaskCompletionUseCase';
import { UpdateTaskUseCase } from '@domain/usecases/tasks/UpdateTaskUseCase';

function createMockTaskRepository(): jest.Mocked<TaskRepository> {
  return {
    getTasks: jest.fn(),
    getCachedTasks: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
    toggleTaskCompletion: jest.fn(),
    clearLocalCache: jest.fn(),
  };
}

const SAMPLE_TASK: Task = {
  id: 'task_1',
  userId: 'user_1',
  title: 'Deliver package',
  description: 'Ring bell twice',
  dueDate: '2026-12-24T23:59:59.000Z',
  priority: 'high',
  isCompleted: false,
  createdAt: '2026-12-22T10:00:00.000Z',
  updatedAt: '2026-12-22T10:00:00.000Z',
};

describe('Task Use Cases', () => {
  it('trims title and description before creating a task', async () => {
    const repo = createMockTaskRepository();
    repo.createTask.mockResolvedValue(SAMPLE_TASK);

    const useCase = new CreateTaskUseCase(repo);
    await useCase.execute('user_1', {
      title: '  Deliver package  ',
      description: '  Ring bell twice  ',
      dueDate: SAMPLE_TASK.dueDate,
      priority: 'high',
    });

    expect(repo.createTask).toHaveBeenCalledWith('user_1', {
      title: 'Deliver package',
      description: 'Ring bell twice',
      dueDate: SAMPLE_TASK.dueDate,
      priority: 'high',
    });
  });

  it('trims updated fields when updating a task', async () => {
    const repo = createMockTaskRepository();
    repo.updateTask.mockResolvedValue({ ...SAMPLE_TASK, title: 'Updated title' });

    const useCase = new UpdateTaskUseCase(repo);
    await useCase.execute('user_1', 'task_1', { title: '  Updated title  ' });

    expect(repo.updateTask).toHaveBeenCalledWith('user_1', 'task_1', {
      title: 'Updated title',
    });
  });

  it('delegates completion toggling to repository', async () => {
    const repo = createMockTaskRepository();
    repo.toggleTaskCompletion.mockResolvedValue({ ...SAMPLE_TASK, isCompleted: true });

    const useCase = new ToggleTaskCompletionUseCase(repo);
    const result = await useCase.execute('user_1', 'task_1', true);

    expect(repo.toggleTaskCompletion).toHaveBeenCalledWith('user_1', 'task_1', true);
    expect(result.isCompleted).toBe(true);
  });

  it('delegates deletion to repository', async () => {
    const repo = createMockTaskRepository();
    repo.deleteTask.mockResolvedValue(undefined);

    const useCase = new DeleteTaskUseCase(repo);
    await useCase.execute('user_1', 'task_1');

    expect(repo.deleteTask).toHaveBeenCalledWith('user_1', 'task_1');
  });
});
