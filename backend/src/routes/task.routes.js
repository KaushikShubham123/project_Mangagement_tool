const express = require('express');
const router = express.Router({ mergeParams: true });
const protect = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const {
  createTaskValidator,
  updateTaskValidator,
  moveTaskValidator,
  searchTaskValidator,
} = require('../validators/task.validator');
const {
  getTasks, createTask, getTask, updateTask, deleteTask, moveTask,
} = require('../controllers/task.controller');

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task management within boards
 */

/**
 * @swagger
 * /projects/{projectId}/boards/{boardId}/tasks:
 *   get:
 *     summary: List tasks (with optional filters and pagination)
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *       - in: path
 *         name: boardId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [todo, in_progress, done] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high, urgent] }
 *       - in: query
 *         name: assignedTo
 *         schema: { type: string }
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Full-text search query
 *       - in: query
 *         name: dueBefore
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: dueAfter
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Paginated task list
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string, enum: [todo, in_progress, done] }
 *               priority: { type: string, enum: [low, medium, high, urgent] }
 *               dueDate: { type: string, format: date }
 *               assignedTo: { type: string }
 *               tags:
 *                 type: array
 *                 items: { type: string }
 *     responses:
 *       201:
 *         description: Task created
 */
router.route('/')
  .get(protect, requireRole('owner', 'admin', 'member'), searchTaskValidator, validate, getTasks)
  .post(protect, requireRole('owner', 'admin', 'member'), createTaskValidator, validate, createTask);

/**
 * @swagger
 * /projects/{projectId}/boards/{boardId}/tasks/{taskId}:
 *   get:
 *     summary: Get a task with activity history and comments
 *     tags: [Tasks]
 *   patch:
 *     summary: Update a task (logs activity for tracked fields)
 *     tags: [Tasks]
 *   delete:
 *     summary: Delete a task (admin/owner only)
 *     tags: [Tasks]
 */
router.route('/:taskId')
  .get(protect, requireRole('owner', 'admin', 'member'), getTask)
  .patch(protect, requireRole('owner', 'admin', 'member'), updateTaskValidator, validate, updateTask)
  .delete(protect, requireRole('owner', 'admin'), deleteTask);

/**
 * @swagger
 * /projects/{projectId}/boards/{boardId}/tasks/{taskId}/move:
 *   patch:
 *     summary: Move a task to a different status column or reorder
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [todo, in_progress, done] }
 *               order: { type: integer }
 *     responses:
 *       200:
 *         description: Task moved
 */
router.patch('/:taskId/move', protect, requireRole('owner', 'admin', 'member'), moveTaskValidator, validate, moveTask);

module.exports = router;
