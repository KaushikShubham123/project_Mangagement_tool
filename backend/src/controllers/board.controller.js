const Board = require('../models/Board');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// GET /projects/:projectId/boards
const getBoards = async (req, res, next) => {
  try {
    const boards = await Board.find({ project: req.params.projectId })
      .populate('createdBy', 'name email avatar')
      .sort({ order: 1, createdAt: 1 });

    res.json(new ApiResponse(200, 'Boards fetched', boards));
  } catch (error) {
    next(error);
  }
};

// POST /projects/:projectId/boards
const createBoard = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const { projectId } = req.params;

    // Set order to last position
    const lastBoard = await Board.findOne({ project: projectId }).sort({ order: -1 });
    const order = lastBoard ? lastBoard.order + 1 : 0;

    const board = await Board.create({
      name,
      description,
      project: projectId,
      order,
      createdBy: req.user._id,
    });

    await board.populate('createdBy', 'name email avatar');

    res.status(201).json(new ApiResponse(201, 'Board created', board));
  } catch (error) {
    next(error);
  }
};

// GET /projects/:projectId/boards/:boardId
const getBoard = async (req, res, next) => {
  try {
    const { boardId, projectId } = req.params;

    const board = await Board.findOne({ _id: boardId, project: projectId })
      .populate('createdBy', 'name email avatar');

    if (!board) return next(new ApiError(404, 'Board not found'));

    // Fetch tasks grouped by status
    const tasks = await Task.find({ board: boardId, project: projectId })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .sort({ order: 1, createdAt: 1 });

    const grouped = {
      todo: tasks.filter((t) => t.status === 'todo'),
      in_progress: tasks.filter((t) => t.status === 'in_progress'),
      done: tasks.filter((t) => t.status === 'done'),
    };

    res.json(new ApiResponse(200, 'Board fetched', { board, tasks: grouped }));
  } catch (error) {
    next(error);
  }
};

// PATCH /projects/:projectId/boards/:boardId
const updateBoard = async (req, res, next) => {
  try {
    const { boardId, projectId } = req.params;
    const allowedFields = ['name', 'description'];
    const updates = {};
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const board = await Board.findOneAndUpdate(
      { _id: boardId, project: projectId },
      updates,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email avatar');

    if (!board) return next(new ApiError(404, 'Board not found'));

    res.json(new ApiResponse(200, 'Board updated', board));
  } catch (error) {
    next(error);
  }
};

// DELETE /projects/:projectId/boards/:boardId
const deleteBoard = async (req, res, next) => {
  try {
    const { boardId, projectId } = req.params;

    const board = await Board.findOneAndDelete({ _id: boardId, project: projectId });
    if (!board) return next(new ApiError(404, 'Board not found'));

    // Cascade delete tasks
    await Task.deleteMany({ board: boardId });

    res.json(new ApiResponse(200, 'Board deleted successfully'));
  } catch (error) {
    next(error);
  }
};

module.exports = { getBoards, createBoard, getBoard, updateBoard, deleteBoard };
