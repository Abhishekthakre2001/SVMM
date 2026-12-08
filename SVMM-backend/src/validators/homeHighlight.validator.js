import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Highlight ID must be a positive integer');

export const createHomeHighlightValidator = [
  body().custom((_, { req }) => {
    if (!req.file) throw new Error('A homepage highlight image is required');
    return true;
  }),
  body('title').isString().trim().isLength({ min: 2, max: 180 })
    .withMessage('Title must be between 2 and 180 characters'),
  body('description').isString().trim().isLength({ min: 2, max: 500 })
    .withMessage('Short description must be between 2 and 500 characters'),
];

export const listHomeHighlightsValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isString().isLength({ max: 100 }),
];

export const homeHighlightIdValidator = [idRule];

export const updateHomeHighlightValidator = [
  idRule,
  body('title').optional().isString().trim().isLength({ min: 2, max: 180 })
    .withMessage('Title must be between 2 and 180 characters'),
  body('description').optional().isString().trim().isLength({ min: 2, max: 500 })
    .withMessage('Short description must be between 2 and 500 characters'),
  body().custom((_, { req }) => {
    if (!req.file
      && !Object.hasOwn(req.body, 'title')
      && !Object.hasOwn(req.body, 'description')) {
      throw new Error('Provide a title, short description, or image to update');
    }
    return true;
  }),
];
