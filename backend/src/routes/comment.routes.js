const express = require('express');
const router = express.Router({ mergeParams: true });
const protect = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createCommentValidator, updateCommentValidator } = require('../validators/comment.validator');
const { getComments, createComment, updateComment, deleteComment } = require('../controllers/comment.controller');

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: Task comments
 */

/**
 * @swagger
 * /tasks/{taskId}/comments:
 *   get:
 *     summary: List comments for a task
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: taskId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Paginated comment list
 *   post:
 *     summary: Add a comment to a task
 *     tags: [Comments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [body]
 *             properties:
 *               body: { type: string, maxLength: 2000 }
 *     responses:
 *       201:
 *         description: Comment created
 */
router.route('/')
  .get(protect, getComments)
  .post(protect, createCommentValidator, validate, createComment);

/**
 * @swagger
 * /tasks/{taskId}/comments/{commentId}:
 *   patch:
 *     summary: Edit own comment
 *     tags: [Comments]
 *   delete:
 *     summary: Soft-delete a comment (own comment or admin/owner)
 *     tags: [Comments]
 */
router.route('/:commentId')
  .patch(protect, updateCommentValidator, validate, updateComment)
  .delete(protect, deleteComment);

module.exports = router;
