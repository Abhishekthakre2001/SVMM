import { body } from 'express-validator';

const emailRule = () => body('email')
  .trim()
  .isEmail().withMessage('Invalid email address')
  .toLowerCase()
  .isLength({ max: 254 }).withMessage('Email must be at most 254 characters');

const strongPasswordRule = (field = 'password') => body(field)
  .isString().withMessage('Password must be a string')
  .isLength({ min: 12, max: 72 }).withMessage('Password must be between 12 and 72 characters')
  .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
  .withMessage('Password must be at most 72 bytes')
  .matches(/[a-z]/).withMessage('Password must include a lowercase letter')
  .matches(/[A-Z]/).withMessage('Password must include an uppercase letter')
  .matches(/\d/).withMessage('Password must include a number')
  .matches(/[^A-Za-z0-9]/).withMessage('Password must include a special character');

export const registerValidator = [
  body('name').isString().trim().isLength({ min: 2, max: 120 })
    .withMessage('Name must be between 2 and 120 characters'),
  emailRule(),
  strongPasswordRule(),
  body('phone').optional({ nullable: true, checkFalsy: true })
    .isString().trim().matches(/^\+?[1-9]\d{6,14}$/)
    .withMessage('Phone must be a valid international phone number'),
];

export const loginValidator = [
  emailRule(),
  body('password').isString().notEmpty().isLength({ max: 72 })
    .withMessage('Password is required and must be at most 72 characters')
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Password must be at most 72 bytes'),
];

export const changePasswordValidator = [
  body('currentPassword').isString().isLength({ min: 1, max: 72 })
    .withMessage('Current password is required and must be at most 72 characters')
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('Current password must be at most 72 bytes'),
  strongPasswordRule(),
];
