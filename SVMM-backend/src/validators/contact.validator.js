import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Contact ID must be a positive integer');

export const createContactValidator = [
  body('name').isString().trim().isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters'),
  body('email').isString().trim().isEmail().toLowerCase().isLength({ max: 254 })
    .withMessage('A valid email address is required'),
  body('phone').isString().trim().matches(/^(?:\+?[1-9]\d{6,14}|[6-9]\d{9})$/)
    .withMessage('Mobile number must be a valid phone number'),
  body('message').isString().trim().isLength({ min: 10, max: 5000 })
    .withMessage('Message must be between 10 and 5000 characters'),
];

export const listContactsValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
  query('status').optional().isIn(['open', 'resolved']).withMessage('Status must be open or resolved'),
];

export const updateContactValidator = [
  idRule,
  body('status').optional().isIn(['open', 'resolved']).withMessage('Status must be open or resolved'),
  body('remark').optional({ nullable: true }).isString().trim().isLength({ max: 2000 })
    .withMessage('Remark must be at most 2000 characters'),
  body().custom((_, { req }) => {
    if (!Object.hasOwn(req.body, 'status') && !Object.hasOwn(req.body, 'remark')) {
      throw new Error('Provide a status or remark to update');
    }
    return true;
  }),
];
