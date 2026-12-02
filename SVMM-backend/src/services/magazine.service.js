import { pool as databasePool } from '../config/database.js';
import { magazineModel } from '../models/magazine.model.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';
import { removeMagazineFile } from '../utils/magazineFiles.js';

export function createMagazineService({
  pool: database = databasePool,
  model = magazineModel,
} = {}) {
  return {
    async create(fields, file) {
      if (!file) {
        throw new ApiError(422, 'Magazine PDF is required');
      }

      return model.create(database, {
        magazineName: fields.magazine_name,
        pdfFileUrl: `/uploads/magazines/${file.filename}`,
      });
    },

    async list(query) {
      const { page, limit, offset } = parsePagination(query);

      const search = query.search?.trim().slice(0, 100) || '';

      const { rows, total } = await model.list(database, {
        limit,
        offset,
        search,
      });

      return {
        magazines: rows,
        meta: {
          page,
          limit,
          totalRecords: total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },

    async getById(id) {
      const magazine = await model.findById(database, id);

      if (!magazine) {
        throw new ApiError(404, 'Magazine not found');
      }

      return magazine;
    },

    async update(id, fields, file) {
      const current = await this.getById(id);

      const updateFields = {};

      if (Object.hasOwn(fields, 'magazine_name')) {
        updateFields.magazineName = fields.magazine_name;
      }

      if (file) {
        updateFields.pdfFileUrl =
          `/uploads/magazines/${file.filename}`;
      }

      const updated = await model.update(
        database,
        id,
        updateFields,
      );

      if (file) {
        await removeMagazineFile(current.pdf_file_url);
      }

      return updated;
    },

    async delete(id) {
      const current = await this.getById(id);

      await model.delete(database, id);

      await removeMagazineFile(current.pdf_file_url);

      return true;
    },
  };
}

export const magazineService = createMagazineService();