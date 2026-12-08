import { pool as databasePool } from '../config/database.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';

export function createJivBhaveJeevanSevaService({
  pool: database = databasePool,
  model = models.jivBhaveJeevanSeva,
} = {}) {
  return {
    async create(fields) {
      return model.create(database, fields);
    },

    async list(query) {
      const { page, limit, offset } = parsePagination(query);

      const search = query.search?.trim().slice(0, 100) || '';
      const status = query.status || undefined;

      if (status && !['open', 'resolved'].includes(status)) {
        throw new ApiError(422, 'Invalid status filter', [
          {
            field: 'status',
            message: 'Status must be open or resolved',
          },
        ]);
      }

      const { rows, total } = await model.list(database, {
        limit,
        offset,
        search,
        status,
      });

      return {
        submissions: rows,
        meta: {
          page,
          limit,
          totalRecords: total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },

    async update(id, fields) {
      const current = await model.findById(database, id);

      if (!current) {
        throw new ApiError(404, 'Jiv Bhave Jeevan Seva submission not found');
      }

      return model.update(database, id, fields);
    },
  };
}

export const jivBhaveJeevanSevaService =
  createJivBhaveJeevanSevaService();