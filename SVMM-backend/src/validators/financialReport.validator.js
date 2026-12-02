import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Report ID must be a positive integer');

export const financialReportIdValidator = [idRule];

export const financialReportListValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 })
    .withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 })
    .withMessage('Search must be at most 100 characters'),
  query('report_type').optional().isIn(['audit', 'annual'])
    .withMessage('Report type must be audit or annual'),
];

export const createFinancialReportValidator = [
  body('report_type').isIn(['audit', 'annual'])
    .withMessage('Report type must be audit or annual'),
  body('title').isString().trim().isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body().custom((_, { req }) => {
    if (!req.file) throw new Error('A PDF file is required');
    return true;
  }),
];

export const updateFinancialReportValidator = [
  idRule,
  body('title').optional().isString().trim().isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body().custom((_, { req }) => {
    if (!Object.hasOwn(req.body, 'title') && !req.file) {
      throw new Error('Provide a title or a replacement PDF file');
    }
    return true;
  }),
];
