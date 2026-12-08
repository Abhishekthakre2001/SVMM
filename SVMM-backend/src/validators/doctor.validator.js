import { body, param, query } from 'express-validator';

const idRule = param('id')
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Doctor ID must be a positive integer');

const departmentId = (field) => body(field)
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Department ID must be a positive integer');

export const createDoctorValidator = [
  departmentId('department_id'),
  body('doctorname').isString().trim().isLength({ min: 2, max: 150 })
    .withMessage('Doctor name must be between 2 and 150 characters'),
  body('degree').isString().trim().isLength({ min: 1, max: 150 })
    .withMessage('Degree is required and must be at most 150 characters'),
];

export const listDoctorsValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('search').optional().isString().isLength({ max: 100 }),
  query('department_id').optional().matches(/^[1-9]\d{0,19}$/)
    .withMessage('Department ID must be a positive integer'),
  query('is_active').optional().isIn(['0', '1']),
];

export const doctorIdValidator = [idRule];

export const updateDoctorValidator = [
  idRule,
  departmentId('department_id').optional(),
  body('doctorname').optional().isString().trim().isLength({ min: 2, max: 150 })
    .withMessage('Doctor name must be between 2 and 150 characters'),
  body('degree').optional().isString().trim().isLength({ min: 1, max: 150 })
    .withMessage('Degree is required and must be at most 150 characters'),
  body('is_active').optional().isBoolean({ strict: false }).toBoolean(),
  body('profile_image').optional({ nullable: true }).custom((value) => value === null)
    .withMessage('Profile images must be uploaded as a file'),
  body().custom((_, { req }) => {
    const fields = ['department_id', 'doctorname', 'degree', 'is_active', 'profile_image'];
    if (!fields.some((field) => Object.hasOwn(req.body, field)) && !req.file) {
      throw new Error('Provide at least one field or a profile image to update');
    }
    return true;
  }),
];

export const publicDoctorsValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];
