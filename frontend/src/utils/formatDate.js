import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(d)) return null;
  return format(d, 'MMM d, yyyy');
};

export const formatDatetime = (date) => {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(d)) return null;
  return format(d, 'MMM d, yyyy h:mm a');
};

export const timeAgo = (date) => {
  if (!date) return null;
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(d)) return null;
  return formatDistanceToNow(d, { addSuffix: true });
};

export const isOverdue = (dueDate) => {
  if (!dueDate) return false;
  const d = typeof dueDate === 'string' ? parseISO(dueDate) : dueDate;
  return isValid(d) && d < new Date();
};
