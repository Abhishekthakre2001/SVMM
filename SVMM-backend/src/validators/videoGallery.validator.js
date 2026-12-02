import { body, param, query } from 'express-validator';
import { normalizeYoutubeEmbed } from '../utils/youtubeEmbed.js';

const idRule = (field = 'id') => param(field)
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('ID must be a positive integer');

const categoryIdRule = (field) => body(field)
  .matches(/^[1-9]\d{0,19}$/)
  .bail()
  .custom((value) => BigInt(value) <= 18446744073709551615n)
  .withMessage('Category ID must be a positive integer');

const titleRule = (field = 'title') => body(field)
  .isString()
  .trim()
  .isLength({ min: 1, max: 255 })
  .withMessage('Video title must be between 1 and 255 characters');

const descriptionRule = body('description')
  .optional({ nullable: true })
  .isString()
  .trim()
  .isLength({ max: 2000 })
  .withMessage('Description must be at most 2000 characters');

const embedCodeRule = body('embed_code')
  .isString()
  .trim()
  .isLength({ min: 1, max: 2000 })
  .bail()
  .custom((value) => {
    normalizeYoutubeEmbed(value);
    return true;
  });

export const videoIdValidator = [idRule()];

export const videoListValidator = [
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().isLength({ max: 100 }).withMessage('Search must be at most 100 characters'),
  query('category_id').optional().matches(/^[1-9]\d{0,19}$/).bail()
    .custom((value) => BigInt(value) <= 18446744073709551615n)
    .withMessage('Category ID must be a positive integer'),
];

export const createVideoValidator = [
  categoryIdRule('category_id'),
  titleRule(),
  descriptionRule,
  embedCodeRule,
];

export const updateVideoValidator = [
  idRule(),
  categoryIdRule('category_id').optional(),
  titleRule().optional(),
  descriptionRule,
  embedCodeRule.optional(),
  body().custom((_, { req }) => {
    if (!['category_id', 'title', 'description', 'embed_code'].some((field) =>
      Object.hasOwn(req.body, field))) {
      throw new Error('Provide at least one field to update');
    }
    return true;
  }),
];
