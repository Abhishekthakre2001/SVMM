import { pool as databasePool } from '../config/database.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { removeContentFile } from '../utils/contentFiles.js';
import { logger } from '../config/logger.js';
import { parsePagination } from '../utils/pagination.js';

async function removePreviousImage(imageUrl) {
  if (!imageUrl) return;
  try {
    await removeContentFile(imageUrl, 'home-highlights');
  } catch (error) {
    logger.warn('Homepage highlight image cleanup failed', { code: error.code });
  }
}

export function createHomeHighlightService({
  pool: database = databasePool,
  model = models.homeHighlights,
} = {}) {
  return {
    async create(fields, file) {
      if (!file) throw new ApiError(422, 'A homepage highlight image is required');
      return model.create(database, {
        ...fields,
        image_url: `/uploads/home-highlights/${file.filename}`,
      });
    },

    async list(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const { rows, total } = await model.list(database, { limit, offset, search });
      return {
        highlights: rows,
        meta: {
          page,
          limit,
          totalRecords: total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },

    async getById(id) {
      const highlight = await model.findById(database, id);
      if (!highlight) throw new ApiError(404, 'Homepage highlight not found');
      return highlight;
    },

    async update(id, fields, file) {
      const current = await model.findById(database, id);
      if (!current) throw new ApiError(404, 'Homepage highlight not found');
      const updatedFields = { ...fields };
      if (file) updatedFields.image_url = `/uploads/home-highlights/${file.filename}`;
      const updated = await model.update(database, id, updatedFields);
      if (file && current.image_url && current.image_url !== updated.image_url) {
        await removePreviousImage(current.image_url);
      }
      return updated;
    },

    async delete(id) {
      const current = await model.findById(database, id);
      if (!current) throw new ApiError(404, 'Homepage highlight not found');
      const deleted = await model.delete(database, id);
      if (!deleted) throw new ApiError(404, 'Homepage highlight not found');
      await removePreviousImage(current.image_url);
    },
  };
}

export const homeHighlightService = createHomeHighlightService();
