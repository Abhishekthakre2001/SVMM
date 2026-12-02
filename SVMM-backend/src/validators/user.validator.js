import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('User ID must be a positive integer');

export const listUsersValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
  query('sortBy').optional().isIn(['name', 'email', 'role', 'status', 'created_at'])
    .withMessage('Unsupported sort column'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
  query('role').optional().isIn(['user', 'admin']).withMessage('Role must be user or admin'),
  query('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
];

export const userIdValidator = [idRule];

export const updateUserValidator = [
  idRule,
  body('name').optional().isString().trim().isLength({ min: 2, max: 120 })
    .withMessage('Name must be between 2 and 120 characters'),
  body('email').optional().trim().isEmail().toLowerCase().isLength({ max: 254 })
    .withMessage('A valid email address is required'),
  body('phone').optional({ nullable: true }).isString().trim()
    .matches(/^\+?[1-9]\d{6,14}$/).withMessage('Phone must be a valid international phone number'),
  body('role').optional().isIn(['user', 'admin']).withMessage('Role must be user or admin'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
  body().custom((_, { req }) => {
    const allowed = ['name', 'email', 'phone', 'role', 'status'];
    if (!allowed.some((field) => Object.hasOwn(req.body, field))) {
      throw new Error('Provide at least one field to update');
    }
    return true;
  }),
];
