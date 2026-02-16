import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTask, updateTask, deleteTask } from '../../store/slices/taskSlice';
import { closeModal } from '../../store/slices/uiSlice';
import { useToast } from '../../hooks/useToast';
import { useForm } from 'react-hook-form';
import ActivityFeed from './ActivityFeed';
import CommentList from './CommentList';
import CommentForm from './CommentForm';
import { StatusBadge, PriorityBadge } from '../ui/Badge';
import Avatar from '../ui/Avatar';
import Spinner from '../ui/Spinner';
import { formatDate, isOverdue } from '../../utils/formatDate';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../../utils/constants';

const TaskDetailModal = ({ task: initialTask, projectId, boardId, onClose }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { currentTask, isLoading, isSaving } = useSelector((s) => s.tasks);
  const { currentProject } = useSelector((s) => s.projects);
  const { user } = useSelector((s) => s.auth);

  const task = currentTask?.task || initialTask;
  const comments = currentTask?.comments || [];

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm();

  useEffect(() => {
    if (initialTask?._id) {
      dispatch(fetchTask({ projectId, boardId, taskId: initialTask._id }));
    }
  }, [initialTask?._id, projectId, boardId, dispatch]);

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
        assignedTo: task.assignedTo?._id || '',
      });
    }
  }, [task, reset]);

  const handleSave = async (data) => {
    if (!isDirty) return;
    const updates = { ...data };
    if (!updates.dueDate) updates.dueDate = null;
    if (!updates.assignedTo) updates.assignedTo = null;

    const result = await dispatch(updateTask({ projectId, boardId, taskId: task._id, updates }));
    if (result.meta?.requestStatus === 'fulfilled') {
      toast.success('Task updated');
      // Re-fetch to get fresh activity log
      dispatch(fetchTask({ projectId, boardId, taskId: task._id }));
    } else {
      toast.error(result.payload || 'Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    const result = await dispatch(deleteTask({ projectId, boardId, taskId: task._id }));
    if (result.meta?.requestStatus === 'fulfilled') {
      toast.success('Task deleted');
      dispatch(closeModal());
      onClose();
    }
  };

  const handleClose = () => {
    dispatch(closeModal());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-12 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl mb-8">
        {isLoading && !task ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : task ? (
          <form onSubmit={handleSubmit(handleSave)}>
            {/* Header */}
            <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                {isOverdue(task.dueDate) && task.status !== 'done' && (
                  <span className="badge bg-red-100 text-red-700">Overdue</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {isDirty && (
                  <button type="submit" disabled={isSaving} className="btn-primary text-xs px-3 py-1.5">
                    {isSaving ? <Spinner size="sm" /> : 'Save changes'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="px-6 py-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main content */}
              <div className="lg:col-span-2 space-y-5">
                {/* Title */}
                <input
                  {...register('title', { required: true })}
                  className="text-lg font-bold text-gray-900 border-0 border-b-2 border-transparent focus:border-primary-500 focus:outline-none w-full pb-1 transition-colors"
                />

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Description</label>
                  <textarea
                    {...register('description')}
                    className="input resize-none text-sm"
                    rows={4}
                    placeholder="Add a description..."
                  />
                </div>

                {/* Comments */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Comments ({comments.length})
                  </h4>
                  <CommentList comments={comments} taskId={task._id} />
                  <div className="mt-4">
                    <CommentForm taskId={task._id} />
                  </div>
                </div>

                {/* Activity */}
                <ActivityFeed activity={task.activity || []} />
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                {/* Status */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Status</label>
                  <select {...register('status')} className="input text-sm">
                    {STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Priority</label>
                  <select {...register('priority')} className="input text-sm">
                    {PRIORITY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                {/* Assignee */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Assignee</label>
                  <select {...register('assignedTo')} className="input text-sm">
                    <option value="">Unassigned</option>
                    {currentProject?.members?.map((m) => (
                      <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
                    ))}
                  </select>
                </div>

                {/* Due date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Due date</label>
                  <input {...register('dueDate')} type="date" className="input text-sm" />
                </div>

                {/* Created by */}
                {task.createdBy && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Created by</label>
                    <div className="flex items-center gap-2">
                      <Avatar user={task.createdBy} size="sm" />
                      <span className="text-sm text-gray-700">{task.createdBy.name}</span>
                    </div>
                  </div>
                )}

                {/* Tags */}
                {task.tags?.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Tags</label>
                    <div className="flex flex-wrap gap-1">
                      {task.tags.map((tag) => (
                        <span key={tag} className="badge bg-gray-100 text-gray-600">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Delete */}
                <button
                  type="button"
                  onClick={handleDelete}
                  className="w-full btn-danger text-xs mt-4"
                >
                  Delete Task
                </button>
              </div>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
};

export default TaskDetailModal;
