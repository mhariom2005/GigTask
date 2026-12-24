import { Task } from '@domain/entities/Task';
import { filterAndSortTasks } from '@domain/usecases/tasks/FilterAndSortTasksUseCase';

const BASE_TASKS: Task[] = [
  {
    id: '1',
    userId: 'u1',
    title: 'Late low task',
    description: '',
    dueDate: '2026-12-28T23:59:59.000Z',
    priority: 'low',
    isCompleted: false,
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: '2',
    userId: 'u1',
    title: 'Earliest medium task',
    description: '',
    dueDate: '2026-12-23T23:59:59.000Z',
    priority: 'medium',
    isCompleted: true,
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: '3',
    userId: 'u1',
    title: 'Mid high task',
    description: '',
    dueDate: '2026-12-25T23:59:59.000Z',
    priority: 'high',
    isCompleted: false,
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: '4',
    userId: 'u1',
    title: 'Earliest high task',
    description: '',
    dueDate: '2026-12-23T23:59:59.000Z',
    priority: 'high',
    isCompleted: false,
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
  },
];

describe('filterAndSortTasks', () => {
  it('sorts tasks by due date ascending, breaking ties by priority (high -> medium -> low)', () => {
    const result = filterAndSortTasks(BASE_TASKS, { priority: 'all', status: 'all' });
    expect(result.map((t) => t.id)).toEqual(['4', '2', '3', '1']);
  });

  it('filters by priority correctly', () => {
    const result = filterAndSortTasks(BASE_TASKS, { priority: 'high', status: 'all' });
    expect(result.map((t) => t.id)).toEqual(['4', '3']);
  });

  it('filters by completion status correctly', () => {
    const completed = filterAndSortTasks(BASE_TASKS, { priority: 'all', status: 'completed' });
    expect(completed.map((t) => t.id)).toEqual(['2']);

    const incomplete = filterAndSortTasks(BASE_TASKS, { priority: 'all', status: 'incomplete' });
    expect(incomplete.map((t) => t.id)).toEqual(['4', '3', '1']);
  });

  it('combines priority and status filters', () => {
    const result = filterAndSortTasks(BASE_TASKS, { priority: 'medium', status: 'incomplete' });
    expect(result).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const copy = [...BASE_TASKS];
    filterAndSortTasks(BASE_TASKS, { priority: 'all', status: 'all' });
    expect(BASE_TASKS).toEqual(copy);
  });
});
