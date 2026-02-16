const Comment = require('../models/Comment');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/paginate');

// GET /tasks/:taskId/comments
const getComments = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { skip, limit, getPaginationMeta } = paginate(req.query, 20);

    const filter = { task: taskId, isDeleted: false };

    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .populate('author', 'name email avatar')
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments(filter),
    ]);

    res.json(new ApiResponse(200, 'Comments fetched', comments, getPaginationMeta(total)));
  } catch (error) {
    next(error);
  }
};

// POST /tasks/:taskId/comments
const createComment = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) return next(new ApiError(404, 'Task not found'));

    const comment = await Comment.create({
      body: req.body.body,
      task: taskId,
      author: req.user._id,
    });

    await comment.populate('author', 'name email avatar');

    // Log activity on the task
    task.activity.push({
      action: `added a comment: "${req.body.body.substring(0, 60)}${req.body.body.length > 60 ? '...' : ''}"`,
      performedBy: req.user._id,
      meta: { commentId: comment._id },
    });
    await task.save();

    res.status(201).json(new ApiResponse(201, 'Comment added', comment));
  } catch (error) {
    next(error);
  }
};

// PATCH /tasks/:taskId/comments/:commentId
const updateComment = async (req, res, next) => {
  try {
    const { taskId, commentId } = req.params;

    const comment = await Comment.findOne({ _id: commentId, task: taskId, isDeleted: false });
    if (!comment) return next(new ApiError(404, 'Comment not found'));

    if (comment.author.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'You can only edit your own comments'));
    }

    comment.body = req.body.body;
    comment.editedAt = new Date();
    await comment.save();
    await comment.populate('author', 'name email avatar');

    res.json(new ApiResponse(200, 'Comment updated', comment));
  } catch (error) {
    next(error);
  }
};

// DELETE /tasks/:taskId/comments/:commentId
const deleteComment = async (req, res, next) => {
  try {
    const { taskId, commentId } = req.params;

    const comment = await Comment.findOne({ _id: commentId, task: taskId });
    if (!comment) return next(new ApiError(404, 'Comment not found'));

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isAdminOrOwner = ['owner', 'admin'].includes(req.memberRole);

    if (!isAuthor && !isAdminOrOwner) {
      return next(new ApiError(403, 'You do not have permission to delete this comment'));
    }

    comment.isDeleted = true;
    await comment.save();

    res.json(new ApiResponse(200, 'Comment deleted'));
  } catch (error) {
    next(error);
  }
};

module.exports = { getComments, createComment, updateComment, deleteComment };
