import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';

const COLUMN_STYLES = {
  todo: 'border-t-2 border-gray-400',
  in_progress: 'border-t-2 border-blue-400',
  done: 'border-t-2 border-green-400',
};

const COLUMN_LABELS = {
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
};

const KanbanColumn = ({ columnId, tasks, onAddTask }) => {
  return (
    <div className={`bg-gray-50 rounded-xl p-3 flex flex-col min-h-[500px] ${COLUMN_STYLES[columnId]}`} style={{ minWidth: 280 }}>
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-700">{COLUMN_LABELS[columnId]}</h3>
          <span className="bg-gray-200 text-gray-600 text-xs font-medium rounded-full px-2 py-0.5">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(columnId)}
          className="w-6 h-6 rounded-md text-gray-400 hover:text-primary-600 hover:bg-primary-50 flex items-center justify-center transition-colors"
          title={`Add task to ${COLUMN_LABELS[columnId]}`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Droppable area */}
      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 flex flex-col gap-2 rounded-lg transition-colors min-h-[100px] p-1 ${
              snapshot.isDraggingOver ? 'bg-primary-50 ring-2 ring-primary-200 ring-inset' : ''
            }`}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default KanbanColumn;
