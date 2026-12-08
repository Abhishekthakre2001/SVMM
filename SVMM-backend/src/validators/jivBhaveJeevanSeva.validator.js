import { body, param, query } from 'express-validator';

export const createJivBhaveJeevanSevaValidator = [
  body('fullname')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ max: 120 })
    .withMessage('Full name cannot exceed 120 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email address')
    .isLength({ max: 254 }),

  body('contact')
    .trim()
    .notEmpty()
    .withMessage('Contact is required')
    .isLength({ max: 32 }),

  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required')
    .isLength({ max: 120 }),

  body('country')
    .trim()
    .notEmpty()
    .withMessage('Country is required')
    .isLength({ max: 120 }),

  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Comment is required'),
];

export const listJivBhaveJeevanSevaValidator = [
  query('status')
    .optional()
    .isIn(['open', 'resolved'])
    .withMessage('Status must be open or resolved'),
];

export const updateJivBhaveJeevanSevaValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid submission ID'),

  body('status')
    .optional()
    .isIn(['open', 'resolved'])
    .withMessage('Status must be open or resolved'),

  body('remark')
    .optional({ nullable: true })
    .isString()
    .withMessage('Remark must be a string'),
];