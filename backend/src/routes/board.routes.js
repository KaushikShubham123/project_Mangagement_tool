const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams for :projectId
const protect = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const { createBoardValidator, updateBoardValidator } = require('../validators/board.validator');
const { getBoards, createBoard, getBoard, updateBoard, deleteBoard } = require('../controllers/board.controller');

/**
 * @swagger
 * tags:
 *   name: Boards
 *   description: Boards within a project
 */

/**
 * @swagger
 * /projects/{projectId}/boards:
 *   get:
 *     summary: List all boards in a project
 *     tags: [Boards]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of boards
 *   post:
 *     summary: Create a board in a project
 *     tags: [Boards]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Board created
 */
router.route('/')
  .get(protect, requireRole('owner', 'admin', 'member'), getBoards)
  .post(protect, requireRole('owner', 'admin', 'member'), createBoardValidator, validate, createBoard);

/**
 * @swagger
 * /projects/{projectId}/boards/{boardId}:
 *   get:
 *     summary: Get a board with tasks grouped by status
 *     tags: [Boards]
 *   patch:
 *     summary: Update a board (admin/owner)
 *     tags: [Boards]
 *   delete:
 *     summary: Delete a board and its tasks (admin/owner)
 *     tags: [Boards]
 */
router.route('/:boardId')
  .get(protect, requireRole('owner', 'admin', 'member'), getBoard)
  .patch(protect, requireRole('owner', 'admin'), updateBoardValidator, validate, updateBoard)
  .delete(protect, requireRole('owner', 'admin'), deleteBoard);

module.exports = router;
