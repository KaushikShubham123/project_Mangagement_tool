import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { inviteMember } from '../../store/slices/projectSlice';
import { useToast } from '../../hooks/useToast';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';

const InviteMemberModal = ({ isOpen, onClose, projectId }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { role: 'member' },
  });

  const handleClose = () => { reset(); onClose(); };

  const onSubmit = async (data) => {
    const result = await dispatch(inviteMember({ projectId, data }));
    if (result.meta?.requestStatus === 'fulfilled') {
      toast.success(`${data.email} invited successfully`);
      handleClose();
    } else {
      toast.error(result.payload || 'Failed to invite member');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Invite Team Member">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address *</label>
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
            })}
            type="email"
            className={`input ${errors.email ? 'input-error' : ''}`}
            placeholder="colleague@example.com"
            autoFocus
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Role</label>
          <select {...register('role')} className="input">
            <option value="member">Member — can view and edit tasks</option>
            <option value="admin">Admin — can manage boards and members</option>
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={handleClose} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
            {isSubmitting ? <Spinner size="sm" /> : 'Send Invite'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default InviteMemberModal;
