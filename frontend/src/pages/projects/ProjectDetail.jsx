import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProject } from '../../store/slices/projectSlice';
import { fetchBoards, createBoard } from '../../store/slices/boardSlice';
import { useToast } from '../../hooks/useToast';
import Navbar from '../../components/layout/Navbar';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import { useForm } from 'react-hook-form';
import Avatar from '../../components/ui/Avatar';
import InviteMemberModal from '../../components/projects/InviteMemberModal';

const ProjectDetail = () => {
  const { projectId } = useParams();
  const dispatch = useDispatch();
  const toast = useToast();
  const { currentProject, isLoading: projectLoading } = useSelector((s) => s.projects);
  const { list: boards, isLoading: boardsLoading } = useSelector((s) => s.boards);
  const { user } = useSelector((s) => s.auth);

  const [showBoardModal, setShowBoardModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const myRole = currentProject?.members?.find((m) => m.user._id === user?._id)?.role;

  useEffect(() => {
    dispatch(fetchProject(projectId));
    dispatch(fetchBoards(projectId));
  }, [dispatch, projectId]);

  const handleCreateBoard = async (data) => {
    const result = await dispatch(createBoard({ projectId, data }));
    if (result.meta?.requestStatus === 'fulfilled') {
      toast.success('Board created');
      setShowBoardModal(false);
      reset();
    } else {
      toast.error(result.payload || 'Failed to create board');
    }
  };

  if (projectLoading && !currentProject) {
    return <div className="min-h-screen bg-gray-50"><Navbar /><div className="flex justify-center py-20"><Spinner size="lg" /></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6">
          <Link to="/projects" className="hover:text-primary-600">Projects</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-900 font-medium">{currentProject?.name}</span>
        </nav>

        {/* Project header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl flex-shrink-0"
              style={{ backgroundColor: currentProject?.coverColor || '#6366f1' }}
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{currentProject?.name}</h1>
              {currentProject?.description && (
                <p className="text-gray-500 mt-1">{currentProject.description}</p>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            {['owner', 'admin'].includes(myRole) && (
              <button onClick={() => setShowInviteModal(true)} className="btn-secondary">
                + Invite
              </button>
            )}
            <button onClick={() => setShowBoardModal(true)} className="btn-primary">
              + New Board
            </button>
          </div>
        </div>

        {/* Members strip */}
        <div className="card p-4 mb-6 flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600">Team:</span>
          <div className="flex -space-x-2">
            {currentProject?.members?.map((m) => (
              <Avatar key={m.user._id} user={m.user} size="sm" className="ring-2 ring-white" />
            ))}
          </div>
          <span className="text-sm text-gray-500">{currentProject?.members?.length} members</span>
        </div>

        {/* Boards grid */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Boards</h2>
        {boardsLoading && boards.length === 0 ? (
          <div className="flex justify-center py-12"><Spinner /></div>
        ) : boards.length === 0 ? (
          <div className="text-center py-16 card">
            <p className="text-gray-500 mb-3">No boards yet.</p>
            <button onClick={() => setShowBoardModal(true)} className="btn-primary">
              Create first board
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {boards.map((board) => (
              <Link
                key={board._id}
                to={`/projects/${projectId}/boards/${board._id}`}
                className="card p-5 hover:shadow-md transition-all hover:-translate-y-0.5 group"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                    {board.name}
                  </h3>
                </div>
                {board.description && (
                  <p className="text-sm text-gray-500 line-clamp-2">{board.description}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* Create board modal */}
      <Modal isOpen={showBoardModal} onClose={() => { setShowBoardModal(false); reset(); }} title="Create Board">
        <form onSubmit={handleSubmit(handleCreateBoard)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Board name *</label>
            <input
              {...register('name', { required: 'Board name is required' })}
              className={`input ${errors.name ? 'input-error' : ''}`}
              placeholder="e.g. Sprint 1"
              autoFocus
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              {...register('description')}
              className="input resize-none"
              rows={2}
              placeholder="Optional"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setShowBoardModal(false); reset(); }} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
              {isSubmitting ? <Spinner size="sm" /> : 'Create Board'}
            </button>
          </div>
        </form>
      </Modal>

      <InviteMemberModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        projectId={projectId}
      />
    </div>
  );
};

export default ProjectDetail;
