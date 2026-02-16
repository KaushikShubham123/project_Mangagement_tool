export const STATUS_OPTIONS = [
  { value: 'todo', label: 'Todo', color: 'bg-gray-100 text-gray-700' },
  { value: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
  { value: 'done', label: 'Done', color: 'bg-green-100 text-green-700' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', color: 'bg-gray-100 text-gray-600' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-700' },
];

export const ROLE_OPTIONS = [
  { value: 'member', label: 'Member' },
  { value: 'admin', label: 'Admin' },
];

export const KANBAN_COLUMNS = [
  { id: 'todo', title: 'Todo', color: 'bg-gray-100 border-gray-300' },
  { id: 'in_progress', title: 'In Progress', color: 'bg-blue-50 border-blue-300' },
  { id: 'done', title: 'Done', color: 'bg-green-50 border-green-300' },
];
