import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addComment } from '../../store/slices/taskSlice';
import { useToast } from '../../hooks/useToast';
import Avatar from '../ui/Avatar';
import Spinner from '../ui/Spinner';

const CommentForm = ({ taskId }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useSelector((s) => s.auth);
  const [body, setBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;

    setIsSubmitting(true);
    const result = await dispatch(addComment({ taskId, body: body.trim() }));
    if (result.meta?.requestStatus === 'fulfilled') {
      setBody('');
    } else {
      toast.error(result.payload || 'Failed to add comment');
    }
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-3">
      <Avatar user={user} size="sm" className="mt-1 flex-shrink-0" />
      <div className="flex-1">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="input resize-none text-sm"
          rows={2}
          placeholder="Write a comment..."
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              handleSubmit(e);
            }
          }}
        />
        <div className="flex justify-between items-center mt-1.5">
          <p className="text-xs text-gray-400">Ctrl+Enter to submit</p>
          <button
            type="submit"
            disabled={isSubmitting || !body.trim()}
            className="btn-primary text-xs px-3 py-1.5"
          >
            {isSubmitting ? <Spinner size="sm" /> : 'Comment'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default CommentForm;
