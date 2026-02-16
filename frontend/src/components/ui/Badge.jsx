import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../../utils/constants';

export const StatusBadge = ({ status }) => {
  const option = STATUS_OPTIONS.find((o) => o.value === status);
  if (!option) return null;
  return <span className={`badge ${option.color}`}>{option.label}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const option = PRIORITY_OPTIONS.find((o) => o.value === priority);
  if (!option) return null;
  return <span className={`badge ${option.color}`}>{option.label}</span>;
};

const Badge = ({ children, color = 'bg-gray-100 text-gray-700', className = '' }) => (
  <span className={`badge ${color} ${className}`}>{children}</span>
);

export default Badge;
