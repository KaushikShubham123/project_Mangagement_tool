const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const projectRoutes = require('./project.routes');
const boardRoutes = require('./board.routes');
const taskRoutes = require('./task.routes');
const commentRoutes = require('./comment.routes');
const searchRoutes = require('./search.routes');

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);

// Nested: /projects/:projectId/boards
router.use('/projects/:projectId/boards', boardRoutes);

// Nested: /projects/:projectId/boards/:boardId/tasks
router.use('/projects/:projectId/boards/:boardId/tasks', taskRoutes);

// Cross-board search: /projects/:projectId/tasks/search
router.use('/projects/:projectId/tasks/search', searchRoutes);

// Comments: /tasks/:taskId/comments
router.use('/tasks/:taskId/comments', commentRoutes);

module.exports = router;
