import { pool as defaultPool } from '../config/database.js';
import { logger } from '../config/logger.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';
import { removeContentFile } from '../utils/contentFiles.js';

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
      logger.error('News and events transaction rollback failed', { code: rollbackError.code });
    }
    throw error;
  } finally {
    connection.release();
  }
}

export function createNewsEventService({ pool: database = defaultPool, model, kind } = {}) {
  if (!model || !['news', 'events'].includes(kind)) {
    throw new TypeError('A news or events model and matching kind are required');
  }

  return {
    async list(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const { rows, total } = await model.list(database, { limit, offset, search });
      return {
        items: rows,
        meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
      };
    },

    async getById(id) {
      const item = await model.findById(database, id);
      if (!item) throw new ApiError(404, `${kind === 'news' ? 'News' : 'Event'} not found`);
      return item;
    },

    async create(fields) {
      if (!fields.images?.length) {
        throw new ApiError(422, 'At least one image is required');
      }
      return transaction(database, (connection) => model.create(connection, fields));
    },

    async update(id, fields) {
      const { updated, oldImages } = await transaction(database, async (connection) => {
        const current = await model.findById(connection, id, { forUpdate: true });
        if (!current) throw new ApiError(404, `${kind === 'news' ? 'News' : 'Event'} not found`);
        const updated = await model.update(connection, id, fields);
        return {
          updated,
          oldImages: Object.hasOwn(fields, 'images') ? current.images : [],
        };
      });
      await Promise.all(oldImages.map((image) => removeContentFile(image, kind)));
      return updated;
    },

    async delete(id) {
      const current = await transaction(database, async (connection) => {
        const item = await model.findById(connection, id, { forUpdate: true });
        if (!item) throw new ApiError(404, `${kind === 'news' ? 'News' : 'Event'} not found`);
        await model.delete(connection, id);
        return item;
      });
      await Promise.all(current.images.map((image) => removeContentFile(image, kind)));
    },
  };
}

import { newsModel, eventModel } from '../models/newsEvent.model.js';

export const newsService = createNewsEventService({ model: newsModel, kind: 'news' });
export const eventService = createNewsEventService({ model: eventModel, kind: 'events' });
