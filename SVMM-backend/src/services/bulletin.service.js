import { pool as defaultPool } from '../config/database.js';
import { logger } from '../config/logger.js';
import { bulletinModel } from '../models/bulletin.model.js';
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
      logger.error('Bulletin transaction rollback failed', { code: rollbackError.code });
    }
    throw error;
  } finally {
    connection.release();
  }
}

export function createBulletinService({
  pool: database = defaultPool,
  model = bulletinModel,
} = {}) {
  return {
    async list(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const { rows, total } = await model.list(database, { limit, offset, search });
      return {
        bulletins: rows,
        meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
      };
    },

    async getById(id) {
      const bulletin = await model.findById(database, id);
      if (!bulletin) throw new ApiError(404, 'Bulletin not found');
      return bulletin;
    },

    async create(fields) {
      if (!fields.pdfFileUrl) throw new ApiError(422, 'Bulletin PDF is required');
      return transaction(database, (connection) => model.create(connection, fields));
    },

    async update(id, fields) {
      const { updated, oldPdf } = await transaction(database, async (connection) => {
        const current = await model.findById(connection, id, { forUpdate: true });
        if (!current) throw new ApiError(404, 'Bulletin not found');
        const updated = await model.update(connection, id, fields);
        return {
          updated,
          oldPdf: fields.pdfFileUrl ? current.pdf_file_url : null,
        };
      });
      if (oldPdf) await removeContentFile(oldPdf, 'bulletins');
      return updated;
    },

    async delete(id) {
      const current = await transaction(database, async (connection) => {
        const bulletin = await model.findById(connection, id, { forUpdate: true });
        if (!bulletin) throw new ApiError(404, 'Bulletin not found');
        await model.delete(connection, id);
        return bulletin;
      });
      await removeContentFile(current.pdf_file_url, 'bulletins');
    },
  };
}

export const bulletinService = createBulletinService();
