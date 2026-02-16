const Task = require('../models/Task');
const Board = require('../models/Board');
const Comment = require('../models/Comment');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/paginate');
const logActivity = require('../utils/activityLogger');

const POPULATE_TASK = [
  { path: 'assignedTo', select: 'name email avatar' },
  { path: 'createdBy', select: 'name email avatar' },
  { path: 'activity.performedBy', select: 'name email avatar' },
];

// GET /projects/:projectId/boards/:boardId/tasks
const getTasks = async (req, res, next) => {
  try {
    const { boardId, projectId } = req.params;
    const { status, priority, assignedTo, dueBefore, dueAfter, q, sort } = req.query;
    const { skip, limit, getPaginationMeta } = paginate(req.query);

    const filter = { board: boardId, project: projectId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (dueBefore || dueAfter) {
      filter.dueDate = {};
      if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
      if (dueAfter) filter.dueDate.$gte = new Date(dueAfter);
    }
    if (q) {
      filter.$text = { $search: q };
    }

    const sortOption = q
      ? { score: { $meta: 'textScore' } }
      : sort === 'dueDate' ? { dueDate: 1 }
      : sort === 'priority' ? { priority: -1 }
      : { order: 1, createdAt: -1 };

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate(POPULATE_TASK)
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    res.json(new ApiResponse(200, 'Tasks fetched', tasks, getPaginationMeta(total)));
  } catch (error) {
    next(error);
  }
};

// POST /projects/:projectId/boards/:boardId/tasks
const createTask = async (req, res, next) => {
  try {
    const { boardId, projectId } = req.params;

    // Verify board belongs to project
    const board = await Board.findOne({ _id: boardId, project: projectId });
    if (!board) return next(new ApiError(404, 'Board not found'));

    // Set order to last position in the target status column
    const lastTask = await Task.findOne({
      board: boardId,
      status: req.body.status || 'todo',
    }).sort({ order: -1 });
    const order = lastTask ? lastTask.order + 1 : 0;

    const task = await Task.create({
      ...req.body,
      board: boardId,
      project: projectId,
      order,
      createdBy: req.user._id,
      activity: [{
        action: 'created this task',
        performedBy: req.user._id,
      }],
    });

    await task.populate(POPULATE_TASK);

    res.status(201).json(new ApiResponse(201, 'Task created', task));
  } catch (error) {
    next(error);
  }
};

// GET /projects/:projectId/boards/:boardId/tasks/:taskId
const getTask = async (req, res, next) => {
  try {
    const { taskId, boardId, projectId } = req.params;

    const task = await Task.findOne({ _id: taskId, board: boardId, project: projectId })
      .populate(POPULATE_TASK);

    if (!task) return next(new ApiError(404, 'Task not found'));

    // Fetch comments separately (paginated)
    const comments = await Comment.find({ task: taskId, isDeleted: false })
      .populate('author', 'name email avatar')
      .sort({ createdAt: 1 });

    res.json(new ApiResponse(200, 'Task fetched', { task, comments }));
  } catch (error) {
    next(error);
  }
};

// PATCH /projects/:projectId/boards/:boardId/tasks/:taskId
const updateTask = async (req, res, next) => {
  try {
    const { taskId, boardId, projectId } = req.params;

    const task = await Task.findOne({ _id: taskId, board: boardId, project: projectId });
    if (!task) return next(new ApiError(404, 'Task not found'));

    const trackableFields = ['status', 'priority', 'assignedTo', 'dueDate', 'title'];
    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignedTo', 'tags'];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (trackableFields.includes(field) && String(task[field]) !== String(req.body[field])) {
          const oldVal = task[field] ?? 'none';
          const newVal = req.body[field] ?? 'none';
          task.activity.push({
            action: `changed ${field} from "${oldVal}" to "${newVal}"`,
            performedBy: req.user._id,
            meta: { field, oldValue: oldVal, newValue: newVal },
          });
        }
        task[field] = req.body[field];
      }
    }

    await task.save();
    await task.populate(POPULATE_TASK);

    res.json(new ApiResponse(200, 'Task updated', task));
  } catch (error) {
    next(error);
  }
};

// DELETE /projects/:projectId/boards/:boardId/tasks/:taskId
const deleteTask = async (req, res, next) => {
  try {
    const { taskId, boardId, projectId } = req.params;

    const task = await Task.findOneAndDelete({ _id: taskId, board: boardId, project: projectId });
    if (!task) return next(new ApiError(404, 'Task not found'));

    // Clean up comments
    await Comment.deleteMany({ task: taskId });

    res.json(new ApiResponse(200, 'Task deleted successfully'));
  } catch (error) {
    next(error);
  }
};

// PATCH /projects/:projectId/boards/:boardId/tasks/:taskId/move
const moveTask = async (req, res, next) => {
  try {
    const { taskId, boardId, projectId } = req.params;
    const { status, order } = req.body;

    const task = await Task.findOne({ _id: taskId, board: boardId, project: projectId });
    if (!task) return next(new ApiError(404, 'Task not found'));

    const oldStatus = task.status;

    if (status && status !== oldStatus) {
      task.activity.push({
        action: `moved from "${oldStatus}" to "${status}"`,
        performedBy: req.user._id,
        meta: { oldStatus, newStatus: status },
      });
      task.status = status;
    }

    if (order !== undefined) {
      task.order = order;
    }

    await task.save();
    await task.populate(POPULATE_TASK);

    res.json(new ApiResponse(200, 'Task moved', task));
  } catch (error) {
    next(error);
  }
};

// GET /projects/:projectId/tasks/search
const searchTasks = async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { q, status, priority, assignedTo, dueBefore, dueAfter, sort } = req.query;
    const { skip, limit, getPaginationMeta } = paginate(req.query);

    const filter = { project: projectId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (dueBefore || dueAfter) {
      filter.dueDate = {};
      if (dueBefore) filter.dueDate.$lte = new Date(dueBefore);
      if (dueAfter) filter.dueDate.$gte = new Date(dueAfter);
    }

    if (q) {
      // Use text search if available, fallback to regex
      filter.$text = { $search: q };
    }

    const sortOption = q
      ? { score: { $meta: 'textScore' } }
      : sort === 'dueDate' ? { dueDate: 1 }
      : sort === 'priority' ? { priority: -1 }
      : sort === 'createdAt' ? { createdAt: -1 }
      : { updatedAt: -1 };

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email avatar')
        .populate('board', 'name')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    res.json(new ApiResponse(200, 'Search results', tasks, getPaginationMeta(total)));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  moveTask,
  searchTasks,
};
