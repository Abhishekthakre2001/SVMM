import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) =>
    BigInt(value) <= 18446744073709551615n,
  )
  .withMessage('Magazine ID must be a positive integer');

export const createMagazineValidator = [
  body('magazine_name')
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 255 })
    .withMessage('Magazine name is required and must not exceed 255 characters'),
];

export const updateMagazineValidator = [
  idRule,

  body('magazine_name')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .isLength({ max: 255 })
    .withMessage('Magazine name must not exceed 255 characters'),

  body().custom((value, { req }) => {
    if (
      !Object.hasOwn(value, 'magazine_name') &&
      !req.file
    ) {
      throw new Error('Provide a magazine name or a new PDF file');
    }

    return true;
  }),
];

export const magazineIdValidator = [idRule];

export const magazineListValidator = [
  query('page')
    .optional()
    .isInt({ min: 1, max: 100000 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('search')
    .optional()
    .isString()
    .isLength({ max: 100 })
    .withMessage('Search must be at most 100 characters'),
];