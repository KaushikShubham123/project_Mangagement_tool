import { Link } from 'react-router-dom';
import Avatar from '../ui/Avatar';

const ProjectCard = ({ project }) => {
  return (
    <Link
      to={`/projects/${project._id}`}
      className="card p-5 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group block"
    >
      {/* Color band */}
      <div
        className="h-1.5 rounded-full mb-4"
        style={{ backgroundColor: project.coverColor || '#6366f1' }}
      />

      <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1 mb-1">
        {project.name}
      </h3>

      {project.description && (
        <p className="text-sm text-gray-500 line-clamp-2 mb-4">{project.description}</p>
      )}

      <div className="flex items-center justify-between mt-auto">
        {/* Member avatars */}
        <div className="flex -space-x-2">
          {project.members?.slice(0, 4).map((m) => (
            <Avatar key={m.user._id || m.user} user={m.user} size="sm" className="ring-2 ring-white" />
          ))}
          {project.members?.length > 4 && (
            <div className="w-6 h-6 rounded-full bg-gray-200 ring-2 ring-white flex items-center justify-center text-xs text-gray-600 font-medium">
              +{project.members.length - 4}
            </div>
          )}
        </div>
        <span className="text-xs text-gray-400">
          {project.members?.length} member{project.members?.length !== 1 ? 's' : ''}
        </span>
      </div>
    </Link>
  );
};

export default ProjectCard;
