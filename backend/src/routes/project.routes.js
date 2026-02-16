const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const {
  createProjectValidator,
  updateProjectValidator,
  inviteMemberValidator,
  updateMemberRoleValidator,
} = require('../validators/project.validator');
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  inviteMember,
  removeMember,
  updateMemberRole,
} = require('../controllers/project.controller');

/**
 * @swagger
 * tags:
 *   name: Projects
 *   description: Project management
 */

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: List all projects for the current user
 *     tags: [Projects]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Paginated list of projects
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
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
 *               coverColor: { type: string }
 *     responses:
 *       201:
 *         description: Project created
 */
router.route('/')
  .get(protect, getProjects)
  .post(protect, createProjectValidator, validate, createProject);

/**
 * @swagger
 * /projects/{projectId}:
 *   get:
 *     summary: Get a single project by ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Project details
 *       403:
 *         description: Not a member
 *   patch:
 *     summary: Update project (owner/admin only)
 *     tags: [Projects]
 *   delete:
 *     summary: Delete project (owner only)
 *     tags: [Projects]
 */
router.route('/:projectId')
  .get(protect, requireRole('owner', 'admin', 'member'), getProject)
  .patch(protect, requireRole('owner', 'admin'), updateProjectValidator, validate, updateProject)
  .delete(protect, requireRole('owner'), deleteProject);

/**
 * @swagger
 * /projects/{projectId}/invite:
 *   post:
 *     summary: Invite a user to the project by email
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email }
 *               role:
 *                 type: string
 *                 enum: [admin, member]
 *                 default: member
 *     responses:
 *       201:
 *         description: Member invited
 *       404:
 *         description: User not found
 *       409:
 *         description: Already a member
 */
router.post(
  '/:projectId/invite',
  protect,
  requireRole('owner', 'admin'),
  inviteMemberValidator,
  validate,
  inviteMember
);

/**
 * @swagger
 * /projects/{projectId}/members/{userId}:
 *   delete:
 *     summary: Remove a member from the project
 *     tags: [Projects]
 * /projects/{projectId}/members/{userId}/role:
 *   patch:
 *     summary: Update a member's role (owner only)
 *     tags: [Projects]
 */
router.delete(
  '/:projectId/members/:userId',
  protect,
  requireRole('owner', 'admin'),
  removeMember
);

router.patch(
  '/:projectId/members/:userId/role',
  protect,
  requireRole('owner'),
  updateMemberRoleValidator,
  validate,
  updateMemberRole
);

module.exports = router;
