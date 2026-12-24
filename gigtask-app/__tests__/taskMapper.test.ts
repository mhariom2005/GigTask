import { TaskMapper } from '@data/models/TaskModel';
import { Task } from '@domain/entities/Task';

describe('TaskMapper', () => {
  it('strips UI-only pendingSync field when converting to Firestore DTO', () => {
    const task: Task = {
      id: 'task_1',
      userId: 'user_1',
      title: 'Pick up parcel',
      description: 'Main hub counter 2',
      dueDate: '2026-12-24T23:59:59.000Z',
      priority: 'high',
      isCompleted: false,
      createdAt: '2026-12-22T12:00:00.000Z',
      updatedAt: '2026-12-22T12:00:00.000Z',
      pendingSync: true,
    };

    const dto = TaskMapper.toDTO(task);
    expect('pendingSync' in dto).toBe(false);
    expect(dto.title).toBe('Pick up parcel');
    expect(dto.priority).toBe('high');
  });

  it('normalizes invalid remote fields safely', () => {
    const task = TaskMapper.fromRemote('remote_1', 'user_2', {
      title: 'Check shift schedule',
      priority: 'urgent', // invalid value
      isCompleted: 1,
    });

    expect(task.id).toBe('remote_1');
    expect(task.userId).toBe('user_2');
    expect(task.priority).toBe('medium');
    expect(task.isCompleted).toBe(true);
    expect(task.pendingSync).toBe(false);
  });
});
