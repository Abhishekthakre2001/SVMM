import { body, param, query } from 'express-validator';

const idRule = (field = 'id') => param(field)
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('ID must be a positive integer');

export const galleryIdValidator = [idRule()];

export const galleryListValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
  query('category_id').optional().matches(/^[1-9]\d{0,19}$/).bail()
    .custom((value) => BigInt(value) <= 18446744073709551615n)
    .withMessage('Category ID must be a positive integer'),
];

export const galleryCategoryListValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
];

export const createGalleryCategoryValidator = [
  body('name').isString().trim().isLength({ min: 1, max: 100 })
    .withMessage('Category name must be between 1 and 100 characters'),
];

export const updateGalleryCategoryValidator = [
  idRule(),
  body('name').isString().trim().isLength({ min: 1, max: 100 })
    .withMessage('Category name must be between 1 and 100 characters'),
];

export const createGalleryImageValidator = [
  body('category_id').matches(/^[1-9]\d{0,19}$/).bail()
    .custom((value) => BigInt(value) <= 18446744073709551615n)
    .withMessage('Category ID must be a positive integer'),
  body('ititle').isString().trim().isLength({ min: 1, max: 255 })
    .withMessage('Image title must be between 1 and 255 characters'),
  body().custom((_, { req }) => {
    if (!req.file) throw new Error('An image file is required');
    return true;
  }),
];

export const updateGalleryImageValidator = [
  idRule(),
  body('category_id').optional().matches(/^[1-9]\d{0,19}$/).bail()
    .custom((value) => BigInt(value) <= 18446744073709551615n)
    .withMessage('Category ID must be a positive integer'),
  body('ititle').optional().isString().trim().isLength({ min: 1, max: 255 })
    .withMessage('Image title must be between 1 and 255 characters'),
  body().custom((_, { req }) => {
    if (!req.file && !Object.hasOwn(req.body, 'category_id') && !Object.hasOwn(req.body, 'ititle')) {
      throw new Error('Provide an image, category_id, or ititle to update');
    }
    return true;
  }),
];
