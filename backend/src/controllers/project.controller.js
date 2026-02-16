const Project = require('../models/Project');
const User = require('../models/User');
const Board = require('../models/Board');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/paginate');

// GET /projects — list projects for current user
const getProjects = async (req, res, next) => {
  try {
    const { skip, limit, getPaginationMeta } = paginate(req.query);

    const filter = {
      'members.user': req.user._id,
      isArchived: false,
    };

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('createdBy', 'name email avatar')
        .populate('members.user', 'name email avatar')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);

    res.json(new ApiResponse(200, 'Projects fetched', projects, getPaginationMeta(total)));
  } catch (error) {
    next(error);
  }
};

// POST /projects
const createProject = async (req, res, next) => {
  try {
    const { name, description, coverColor } = req.body;

    const project = await Project.create({
      name,
      description,
      coverColor,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: 'owner' }],
    });

    await project.populate('createdBy', 'name email avatar');
    await project.populate('members.user', 'name email avatar');

    res.status(201).json(new ApiResponse(201, 'Project created', project));
  } catch (error) {
    next(error);
  }
};

// GET /projects/:projectId
const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate('createdBy', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (!project) return next(new ApiError(404, 'Project not found'));

    // Membership is already verified by requireRole
    res.json(new ApiResponse(200, 'Project fetched', project));
  } catch (error) {
    next(error);
  }
};

// PATCH /projects/:projectId
const updateProject = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'description', 'coverColor', 'isArchived'];
    const updates = {};
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const project = await Project.findByIdAndUpdate(
      req.params.projectId,
      updates,
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.json(new ApiResponse(200, 'Project updated', project));
  } catch (error) {
    next(error);
  }
};

// DELETE /projects/:projectId
const deleteProject = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Cascade delete boards and tasks
    const boards = await Board.find({ project: projectId }).select('_id');
    const boardIds = boards.map((b) => b._id);

    await Task.deleteMany({ board: { $in: boardIds } });
    await Board.deleteMany({ project: projectId });
    await Project.findByIdAndDelete(projectId);

    res.json(new ApiResponse(200, 'Project deleted successfully'));
  } catch (error) {
    next(error);
  }
};

// POST /projects/:projectId/invite
const inviteMember = async (req, res, next) => {
  try {
    const { email, role = 'member' } = req.body;
    const project = req.project; // set by requireRole middleware

    const userToInvite = await User.findOne({ email });
    if (!userToInvite) {
      return next(new ApiError(404, 'No user found with that email address'));
    }

    const alreadyMember = project.members.some(
      (m) => m.user.toString() === userToInvite._id.toString()
    );
    if (alreadyMember) {
      return next(new ApiError(409, 'User is already a member of this project'));
    }

    project.members.push({ user: userToInvite._id, role });
    await project.save();
    await project.populate('members.user', 'name email avatar');

    res.status(201).json(new ApiResponse(201, 'Member invited successfully', project));
  } catch (error) {
    next(error);
  }
};

// DELETE /projects/:projectId/members/:userId
const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const project = req.project;

    const memberIndex = project.members.findIndex(
      (m) => m.user.toString() === userId
    );
    if (memberIndex === -1) {
      return next(new ApiError(404, 'Member not found in this project'));
    }

    const targetMember = project.members[memberIndex];
    if (targetMember.role === 'owner') {
      return next(new ApiError(403, 'Cannot remove the project owner'));
    }

    project.members.splice(memberIndex, 1);
    await project.save();

    res.json(new ApiResponse(200, 'Member removed successfully'));
  } catch (error) {
    next(error);
  }
};

// PATCH /projects/:projectId/members/:userId/role
const updateMemberRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const project = req.project;

    const member = project.members.find(
      (m) => m.user.toString() === userId
    );
    if (!member) {
      return next(new ApiError(404, 'Member not found in this project'));
    }

    if (member.role === 'owner') {
      return next(new ApiError(403, 'Cannot change the owner\'s role'));
    }

    member.role = role;
    await project.save();
    await project.populate('members.user', 'name email avatar');

    res.json(new ApiResponse(200, 'Member role updated', project));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  inviteMember,
  removeMember,
  updateMemberRole,
};
