const express = require('express');
const router = express.Router({ mergeParams: true });
const protect = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { searchTaskValidator } = require('../validators/task.validator');
const { searchTasks } = require('../controllers/task.controller');

/**
 * @swagger
 * /projects/{projectId}/tasks/search:
 *   get:
 *     summary: Search and filter tasks across all boards in a project
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Full-text search query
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
 *         name: dueBefore
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: dueAfter
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [dueDate, priority, createdAt] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Paginated search results across all boards
 */
router.get('/', protect, requireRole('owner', 'admin', 'member'), searchTaskValidator, validate, searchTasks);

module.exports = router;
