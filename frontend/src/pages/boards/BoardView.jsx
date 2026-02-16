import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext } from '@hello-pangea/dnd';
import { fetchBoard, moveTaskOptimistic, revertMoveTask } from '../../store/slices/boardSlice';
import { fetchProject } from '../../store/slices/projectSlice';
import { taskApi } from '../../api/task.api';
import { useToast } from '../../hooks/useToast';
import Navbar from '../../components/layout/Navbar';
import KanbanColumn from '../../components/boards/KanbanColumn';
import AddTaskForm from '../../components/boards/AddTaskForm';
import TaskDetailModal from '../../components/tasks/TaskDetailModal';
import SearchBar from '../../components/search/SearchBar';
import FilterPanel from '../../components/search/FilterPanel';
import Spinner from '../../components/ui/Spinner';
import { useSelector as useReduxSelector } from 'react-redux';

const COLUMN_IDS = ['todo', 'in_progress', 'done'];

const BoardView = () => {
  const { projectId, boardId } = useParams();
  const dispatch = useDispatch();
  const toast = useToast();

  const { currentBoard, isLoading } = useSelector((s) => s.boards);
  const { currentProject } = useSelector((s) => s.projects);
  const { activeModal, modalData } = useSelector((s) => s.ui);
  const filters = useSelector((s) => s.tasks.filters);

  const [addingToColumn, setAddingToColumn] = useState(null);

  useEffect(() => {
    dispatch(fetchBoard({ projectId, boardId }));
    if (!currentProject) dispatch(fetchProject(projectId));
  }, [dispatch, projectId, boardId]);

  // Refetch when filters change
  useEffect(() => {
    const hasFilters = Object.values(filters).some(Boolean);
    if (hasFilters) {
      // With filters, fetch filtered tasks via search
      // For simplicity: refetch board (filter on display)
    }
  }, [filters]);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const fromStatus = source.droppableId;
    const toStatus = destination.droppableId;
    const toIndex = destination.index;
    const originalIndex = source.index;

    // Optimistic update
    dispatch(moveTaskOptimistic({ taskId: draggableId, fromStatus, toStatus, toIndex }));

    try {
      await taskApi.moveTask(projectId, boardId, draggableId, {
        status: toStatus,
        order: toIndex,
      });
    } catch {
      // Revert on failure
      dispatch(revertMoveTask({ taskId: draggableId, fromStatus: toStatus, toStatus: fromStatus, originalIndex }));
      toast.error('Failed to move task');
    }
  };

  const filterTasks = (tasks) => {
    return tasks.filter((task) => {
      if (filters.priority && task.priority !== filters.priority) return false;
      if (filters.assignedTo && task.assignedTo?._id !== filters.assignedTo) return false;
      if (filters.q) {
        const q = filters.q.toLowerCase();
        if (!task.title.toLowerCase().includes(q) && !task.description?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  };

  if (isLoading && !currentBoard) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      </div>
    );
  }

  const board = currentBoard?.board;
  const tasks = currentBoard?.tasks || { todo: [], in_progress: [], done: [] };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <nav className="text-sm text-gray-500 mb-2">
            <Link to="/projects" className="hover:text-primary-600">Projects</Link>
            <span className="mx-2">/</span>
            <Link to={`/projects/${projectId}`} className="hover:text-primary-600">
              {currentProject?.name || '...'}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-gray-900 font-medium">{board?.name}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <h1 className="text-xl font-bold text-gray-900 flex-1">{board?.name}</h1>
            <div className="flex items-center gap-2 flex-wrap">
              <SearchBar />
              <FilterPanel members={currentProject?.members || []} />
            </div>
          </div>
        </div>

        {/* Kanban board */}
        <div className="flex-1 overflow-x-auto p-6">
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-4" style={{ minHeight: 600 }}>
              {COLUMN_IDS.map((colId) => (
                <div key={colId} className="flex flex-col" style={{ width: 300, flexShrink: 0 }}>
                  <KanbanColumn
                    columnId={colId}
                    tasks={filterTasks(tasks[colId] || [])}
                    onAddTask={(col) => setAddingToColumn(col)}
                  />
                  {addingToColumn === colId && (
                    <AddTaskForm
                      defaultStatus={colId}
                      onClose={() => setAddingToColumn(null)}
                    />
                  )}
                </div>
              ))}
            </div>
          </DragDropContext>
        </div>
      </div>

      {/* Task Detail Modal */}
      {activeModal === 'taskDetail' && (
        <TaskDetailModal
          task={modalData}
          projectId={projectId}
          boardId={boardId}
          onClose={() => {
            // close is handled via uiSlice closeModal in the modal itself
            dispatch(fetchBoard({ projectId, boardId }));
          }}
        />
      )}
    </div>
  );
};

export default BoardView;
