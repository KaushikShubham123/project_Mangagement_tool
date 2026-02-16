const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');

/**
 * Middleware factory that checks the current user's role within the project.
 * Roles hierarchy: owner > admin > member
 * Resolves projectId from req.params.projectId.
 *
 * @param {...string} roles - Allowed roles e.g. requireRole('owner', 'admin')
 */
const requireRole = (...roles) =>
  async (req, res, next) => {
    try {
      const { projectId } = req.params;
      if (!projectId) return next(new ApiError(400, 'Project ID is required'));

      const project = await Project.findById(projectId);
      if (!project) return next(new ApiError(404, 'Project not found'));

      const member = project.members.find(
        (m) => m.user.toString() === req.user._id.toString()
      );

      if (!member) {
        return next(new ApiError(403, 'You are not a member of this project'));
      }

      if (!roles.includes(member.role)) {
        return next(
          new ApiError(403, `This action requires one of these roles: ${roles.join(', ')}`)
        );
      }

      // Attach member role to request for downstream use
      req.memberRole = member.role;
      req.project = project;
      next();
    } catch (error) {
      next(error);
    }
  };

module.exports = requireRole;
