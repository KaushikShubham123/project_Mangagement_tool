import { Draggable } from '@hello-pangea/dnd';
import { useDispatch } from 'react-redux';
import { openModal } from '../../store/slices/uiSlice';
import { PriorityBadge } from '../ui/Badge';
import Avatar from '../ui/Avatar';
import { formatDate, isOverdue } from '../../utils/formatDate';

const TaskCard = ({ task, index }) => {
  const dispatch = useDispatch();

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => dispatch(openModal({ modal: 'taskDetail', data: task }))}
          className={`card p-3 cursor-pointer hover:shadow-md transition-all duration-150 select-none ${
            snapshot.isDragging ? 'shadow-lg rotate-1 ring-2 ring-primary-300' : ''
          }`}
        >
          {/* Priority + Tags */}
          <div className="flex items-center gap-1.5 mb-2 flex-wrap">
            <PriorityBadge priority={task.priority} />
            {task.tags?.slice(0, 2).map((tag) => (
              <span key={tag} className="badge bg-gray-100 text-gray-600">{tag}</span>
            ))}
          </div>

          {/* Title */}
          <p className="text-sm font-medium text-gray-900 line-clamp-2 mb-3">{task.title}</p>

          {/* Footer */}
          <div className="flex items-center justify-between">
            {/* Due date */}
            {task.dueDate ? (
              <span className={`text-xs ${isOverdue(task.dueDate) && task.status !== 'done' ? 'text-red-600 font-medium' : 'text-gray-400'}`}>
                {isOverdue(task.dueDate) && task.status !== 'done' ? '⚠ ' : ''}
                {formatDate(task.dueDate)}
              </span>
            ) : (
              <span />
            )}

            {/* Assignee */}
            {task.assignedTo && (
              <Avatar user={task.assignedTo} size="sm" />
            )}
          </div>

          {/* Comment count indicator */}
          {task._commentCount > 0 && (
            <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
