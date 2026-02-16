const { body } = require('express-validator');

const createBoardValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Board name is required')
    .isLength({ max: 100 }).withMessage('Board name cannot exceed 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
];

const updateBoardValidator = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Name cannot be empty')
    .isLength({ max: 100 }).withMessage('Board name cannot exceed 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),
];

module.exports = { createBoardValidator, updateBoardValidator };
