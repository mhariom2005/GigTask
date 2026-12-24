import { Task, TaskFilterCriteria, TaskPriority } from '../../entities/Task';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function parseTimestamp(isoString: string): number {
  const time = new Date(isoString).getTime();
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
}

/**
 * Pure domain logic: filters tasks by priority and completion status,
 * then sorts strictly by due date (earliest to latest).
 * Tie-breakers: priority (high -> medium -> low), then title (A -> Z).
 */
export function filterAndSortTasks(tasks: Task[], criteria: TaskFilterCriteria): Task[] {
  const filtered = tasks.filter((task) => {
    const matchesPriority = criteria.priority === 'all' || task.priority === criteria.priority;
    const matchesStatus =
      criteria.status === 'all' ||
      (criteria.status === 'completed' ? task.isCompleted : !task.isCompleted);
    return matchesPriority && matchesStatus;
  });

  return [...filtered].sort((a, b) => {
    const dueDiff = parseTimestamp(a.dueDate) - parseTimestamp(b.dueDate);
    if (dueDiff !== 0) {
      return dueDiff;
    }

    const priorityDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }

    return a.title.localeCompare(b.title);
  });
}

export class FilterAndSortTasksUseCase {
  execute(tasks: Task[], criteria: TaskFilterCriteria): Task[] {
    return filterAndSortTasks(tasks, criteria);
  }
}
