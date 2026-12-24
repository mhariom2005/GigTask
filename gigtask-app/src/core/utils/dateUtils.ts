const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'No due date';
  }
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${formatDate(isoString)}, ${hour12}:${minutes} ${period}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getDueDateStatus(
  isoString: string,
  isCompleted: boolean,
  referenceDate: Date = new Date()
): { label: string; isOverdue: boolean; isToday: boolean } {
  const due = new Date(isoString);
  if (Number.isNaN(due.getTime())) {
    return { label: 'No date', isOverdue: false, isToday: false };
  }

  const today = startOfDay(referenceDate).getTime();
  const dueDay = startOfDay(due).getTime();
  const diffDays = Math.round((dueDay - today) / (1000 * 60 * 60 * 24));

  if (isCompleted) {
    return { label: formatDate(isoString), isOverdue: false, isToday: diffDays === 0 };
  }

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: overdueDays === 1 ? 'Overdue (1d)' : `Overdue (${overdueDays}d)`,
      isOverdue: true,
      isToday: false,
    };
  }

  if (diffDays === 0) {
    return { label: 'Due Today', isOverdue: false, isToday: true };
  }

  if (diffDays === 1) {
    return { label: 'Due Tomorrow', isOverdue: false, isToday: false };
  }

  return { label: formatDate(isoString), isOverdue: false, isToday: false };
}

export function normalizeDateToEndOfDay(date: Date): string {
  const normalized = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 0);
  return normalized.toISOString();
}
