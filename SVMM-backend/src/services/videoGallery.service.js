import { pool as defaultPool } from '../config/database.js';
import { logger } from '../config/logger.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';
import { normalizeYoutubeEmbed } from '../utils/youtubeEmbed.js';

async function transaction(database, work) {
  const connection = await database.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      logger.error('Video gallery transaction rollback failed', { code: rollbackError.code });
    }
    throw error;
  } finally {
    connection.release();
  }
}

export function createVideoGalleryService({
  pool: database = defaultPool,
  categoryModel = models.galleryCategories,
  videoModel = models.videoGallery,
} = {}) {
  return {
    async list(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const categoryId = query.category_id || undefined;
      const { rows, total } = await videoModel.list(database, {
        limit,
        offset,
        search,
        categoryId,
      });
      return {
        videos: rows,
        meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
      };
    },

    async getById(id) {
      const video = await videoModel.findById(database, id);
      if (!video) throw new ApiError(404, 'Gallery video not found');
      return video;
    },

    async create({ categoryId, title, description = '', embedCode }) {
      const embedUrl = normalizeYoutubeEmbed(embedCode);
      return transaction(database, async (connection) => {
        const category = await categoryModel.findById(connection, categoryId, { forUpdate: true });
        if (!category) throw new ApiError(404, 'Gallery category not found');
        return videoModel.create(connection, {
          categoryId,
          title,
          description: description || null,
          embedUrl,
        });
      });
    },

    async update(id, fields) {
      const { embedCode, ...otherFields } = fields;
      if (embedCode !== undefined) otherFields.embedUrl = normalizeYoutubeEmbed(embedCode);
      return transaction(database, async (connection) => {
        const current = await videoModel.findById(connection, id, { forUpdate: true });
        if (!current) throw new ApiError(404, 'Gallery video not found');
        if (otherFields.categoryId) {
          const category = await categoryModel.findById(
            connection,
            otherFields.categoryId,
            { forUpdate: true },
          );
          if (!category) throw new ApiError(404, 'Gallery category not found');
        }
        return videoModel.update(connection, id, otherFields);
      });
    },

    async delete(id) {
      return transaction(database, async (connection) => {
        const current = await videoModel.findById(connection, id, { forUpdate: true });
        if (!current) throw new ApiError(404, 'Gallery video not found');
        await videoModel.delete(connection, id);
      });
    },
  };
}

export const videoGalleryService = createVideoGalleryService();
