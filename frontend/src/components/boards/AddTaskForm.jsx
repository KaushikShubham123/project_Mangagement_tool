import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { createTask } from '../../store/slices/taskSlice';
import { fetchBoard } from '../../store/slices/boardSlice';
import { useToast } from '../../hooks/useToast';
import Spinner from '../ui/Spinner';

const AddTaskForm = ({ defaultStatus, onClose }) => {
  const { projectId, boardId } = useParams();
  const dispatch = useDispatch();
  const toast = useToast();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: { status: defaultStatus || 'todo' },
  });

  const onSubmit = async (data) => {
    const result = await dispatch(createTask({ projectId, boardId, taskData: data }));
    if (result.meta?.requestStatus === 'fulfilled') {
      toast.success('Task created');
      reset();
      // Refresh board to show new task
      dispatch(fetchBoard({ projectId, boardId }));
      onClose();
    } else {
      toast.error(result.payload || 'Failed to create task');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card p-3 space-y-2 mt-2">
      <input
        {...register('title', { required: true })}
        className="input text-sm py-1.5"
        placeholder="Task title..."
        autoFocus
      />
      <input type="hidden" {...register('status')} />
      <div className="flex gap-2">
        <button type="submit" disabled={isSubmitting} className="btn-primary text-xs px-3 py-1.5">
          {isSubmitting ? <Spinner size="sm" /> : 'Add Task'}
        </button>
        <button type="button" onClick={onClose} className="btn-ghost text-xs px-3 py-1.5">
          Cancel
        </button>
      </div>
    </form>
  );
};

export default AddTaskForm;
