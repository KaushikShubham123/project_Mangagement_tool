import { useForm } from 'react-hook-form';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import { useState } from 'react';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4'];

const CreateProjectModal = ({ isOpen, onClose, onSubmit }) => {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  const [selectedColor, setSelectedColor] = useState('#6366f1');

  const handleClose = () => {
    reset();
    setSelectedColor('#6366f1');
    onClose();
  };

  const handleFormSubmit = async (data) => {
    await onSubmit({ ...data, coverColor: selectedColor });
    reset();
    setSelectedColor('#6366f1');
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create Project">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Project name *</label>
          <input
            {...register('name', { required: 'Project name is required', maxLength: { value: 150, message: 'Max 150 characters' } })}
            className={`input ${errors.name ? 'input-error' : ''}`}
            placeholder="e.g. Marketing Website Redesign"
            autoFocus
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
          <textarea
            {...register('description', { maxLength: { value: 1000, message: 'Max 1000 characters' } })}
            className="input resize-none"
            rows={3}
            placeholder="What is this project about?"
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Cover color</label>
          <div className="flex gap-2 flex-wrap">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`w-7 h-7 rounded-full transition-transform ${selectedColor === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
            {isSubmitting ? <Spinner size="sm" /> : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateProjectModal;
