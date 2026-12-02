import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Bulletin ID must be a positive integer');

export const bulletinIdValidator = [idRule];

export const bulletinListValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 })
    .withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 })
    .withMessage('Search must be at most 100 characters'),
];

export const createBulletinValidator = [
  body('title').isString().trim().isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body('description').isString().trim().isLength({ min: 1, max: 10000 })
    .withMessage('Description must be between 1 and 10000 characters'),
  body().custom((_, { req }) => {
    if (!req.file) throw new Error('A bulletin PDF is required');
    return true;
  }),
];

export const updateBulletinValidator = [
  idRule,
  body('title').optional().isString().trim().isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body('description').optional().isString().trim().isLength({ min: 1, max: 10000 })
    .withMessage('Description must be between 1 and 10000 characters'),
  body().custom((_, { req }) => {
    if (!Object.hasOwn(req.body, 'title')
      && !Object.hasOwn(req.body, 'description')
      && !req.file) {
      throw new Error('Provide a title, description, or replacement PDF to update');
    }
    return true;
  }),
];
