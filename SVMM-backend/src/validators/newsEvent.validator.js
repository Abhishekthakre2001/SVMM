import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('ID must be a positive integer');

const titleRule = () => body('title')
  .isString()
  .trim()
  .isLength({ min: 1, max: 255 })
  .withMessage('Title must be between 1 and 255 characters');

const descriptionRule = () => body('description')
  .isString()
  .trim()
  .isLength({ min: 1, max: 10000 })
  .withMessage('Description must be between 1 and 10000 characters');

const dateRule = () => body('date')
  .matches(/^\d{4}-\d{2}-\d{2}$/)
  .bail()
  .isISO8601({ strict: true, strictSeparator: true })
  .withMessage('Date must be a valid YYYY-MM-DD date');

export const newsEventIdValidator = [idRule];

export const newsEventListValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 })
    .withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 })
    .withMessage('Search must be at most 100 characters'),
];

export const createNewsEventValidator = [
  titleRule(),
  descriptionRule(),
  dateRule(),
  body().custom((_, { req }) => {
    if (!req.files?.length) throw new Error('At least one image is required');
    return true;
  }),
];

export const updateNewsEventValidator = [
  idRule,
  body('title').optional().isString().trim().isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body('description').optional().isString().trim().isLength({ min: 1, max: 10000 })
    .withMessage('Description must be between 1 and 10000 characters'),
  body('date').optional().matches(/^\d{4}-\d{2}-\d{2}$/).bail()
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage('Date must be a valid YYYY-MM-DD date'),
  body().custom((_, { req }) => {
    if (!['title', 'description', 'date'].some((field) => Object.hasOwn(req.body, field))
      && !req.files?.length) {
      throw new Error('Provide at least one field or replacement image to update');
    }
    return true;
  }),
];
