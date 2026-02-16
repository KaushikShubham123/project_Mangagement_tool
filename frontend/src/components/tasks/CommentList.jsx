import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteComment } from '../../store/slices/taskSlice';
import { useToast } from '../../hooks/useToast';
import Avatar from '../ui/Avatar';
import { timeAgo } from '../../utils/formatDate';

const CommentList = ({ comments = [], taskId }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { user } = useSelector((s) => s.auth);
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (commentId) => {
    setDeletingId(commentId);
    const result = await dispatch(deleteComment({ taskId, commentId }));
    if (result.meta?.requestStatus === 'rejected') {
      toast.error(result.payload || 'Failed to delete comment');
    }
    setDeletingId(null);
  };

  if (!comments.length) {
    return <p className="text-sm text-gray-400 py-2">No comments yet. Be the first to comment.</p>;
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div key={comment._id} className="flex items-start gap-3">
          <Avatar user={comment.author} size="sm" className="mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-sm font-medium text-gray-900">{comment.author?.name}</span>
              <span className="text-xs text-gray-400">{timeAgo(comment.createdAt)}</span>
              {comment.editedAt && <span className="text-xs text-gray-400">(edited)</span>}
            </div>
            <p className="text-sm text-gray-700 whitespace-pre-wrap break-words">{comment.body}</p>
          </div>
          {comment.author?._id === user?._id && (
            <button
              onClick={() => handleDelete(comment._id)}
              disabled={deletingId === comment._id}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors flex-shrink-0 disabled:opacity-50"
              title="Delete comment"
            >
              {deletingId === comment._id ? '...' : '✕'}
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default CommentList;
