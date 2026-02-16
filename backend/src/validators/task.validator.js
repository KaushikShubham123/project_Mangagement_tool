const { body, query } = require('express-validator');

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('Invalid date format'),

  body('assignedTo')
    .optional()
    .isMongoId().withMessage('Invalid user ID'),

  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),

  body('dueDate')
    .optional({ nullable: true })
    .isISO8601().withMessage('Invalid date format'),

  body('assignedTo')
    .optional({ nullable: true })
    .custom((v) => v === null || /^[a-f\d]{24}$/i.test(v))
    .withMessage('Invalid user ID'),
];

const moveTaskValidator = [
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status'),

  body('order')
    .optional()
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer'),
];

const searchTaskValidator = [
  query('status')
    .optional()
    .isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status'),

  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),

  query('assignedTo')
    .optional()
    .isMongoId().withMessage('Invalid user ID'),

  query('dueBefore')
    .optional()
    .isISO8601().withMessage('dueBefore must be a valid date'),

  query('dueAfter')
    .optional()
    .isISO8601().withMessage('dueAfter must be a valid date'),

  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
];

module.exports = {
  createTaskValidator,
  updateTaskValidator,
  moveTaskValidator,
  searchTaskValidator,
};
