import { body, param, query } from 'express-validator';

const idRule = (name = 'id') => param(name)
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Department ID must be a positive integer');

export const createDepartmentValidator = [
  body('department').isString().trim().isLength({ min: 2, max: 150 })
    .withMessage('Department name must be between 2 and 150 characters'),
];

export const listDepartmentsValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isString().isLength({ max: 100 }),
  query('is_active').optional().isIn(['0', '1']),
];

export const departmentIdValidator = [idRule()];

export const updateDepartmentValidator = [
  idRule(),
  body('department').optional().isString().trim().isLength({ min: 2, max: 150 })
    .withMessage('Department name must be between 2 and 150 characters'),
  body('is_active').optional().isBoolean({ strict: false }).toBoolean(),
  body().custom((_, { req }) => {
    if (!Object.hasOwn(req.body, 'department') && !Object.hasOwn(req.body, 'is_active')) {
      throw new Error('Provide a department name or active status to update');
    }
    return true;
  }),
];

export const publicDepartmentsValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

export const deleteDepartmentValidator = departmentIdValidator;
