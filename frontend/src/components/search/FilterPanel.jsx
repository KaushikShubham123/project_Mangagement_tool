import { useDispatch, useSelector } from 'react-redux';
import { setFilters, clearFilters } from '../../store/slices/taskSlice';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../../utils/constants';

const FilterPanel = ({ members = [] }) => {
  const dispatch = useDispatch();
  const filters = useSelector((s) => s.tasks.filters);

  const hasActiveFilters = Object.values(filters).some(Boolean);

  const handleChange = (key, value) => {
    dispatch(setFilters({ [key]: value }));
  };

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {/* Status */}
      <select
        value={filters.status}
        onChange={(e) => handleChange('status', e.target.value)}
        className="input w-auto text-sm py-1.5 cursor-pointer"
      >
        <option value="">All statuses</option>
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      {/* Priority */}
      <select
        value={filters.priority}
        onChange={(e) => handleChange('priority', e.target.value)}
        className="input w-auto text-sm py-1.5 cursor-pointer"
      >
        <option value="">All priorities</option>
        {PRIORITY_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      {/* Assignee */}
      {members.length > 0 && (
        <select
          value={filters.assignedTo}
          onChange={(e) => handleChange('assignedTo', e.target.value)}
          className="input w-auto text-sm py-1.5 cursor-pointer"
        >
          <option value="">All assignees</option>
          {members.map((m) => (
            <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
          ))}
        </select>
      )}

      {/* Due date range */}
      <input
        type="date"
        value={filters.dueAfter}
        onChange={(e) => handleChange('dueAfter', e.target.value)}
        className="input w-auto text-sm py-1.5 cursor-pointer"
        title="Due after"
      />
      <span className="text-gray-400 text-sm">→</span>
      <input
        type="date"
        value={filters.dueBefore}
        onChange={(e) => handleChange('dueBefore', e.target.value)}
        className="input w-auto text-sm py-1.5 cursor-pointer"
        title="Due before"
      />

      {/* Clear filters */}
      {hasActiveFilters && (
        <button onClick={() => dispatch(clearFilters())} className="btn-ghost text-red-500 hover:bg-red-50">
          ✕ Clear
        </button>
      )}
    </div>
  );
};

export default FilterPanel;
