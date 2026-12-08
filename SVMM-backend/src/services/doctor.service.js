import { pool as databasePool } from '../config/database.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';
import { removeContentFile } from '../utils/contentFiles.js';
import { logger } from '../config/logger.js';

function paginationResult(rows, total, page, limit) {
  return {
    rows,
    meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
  };
}

async function removePreviousImage(imagePath) {
  if (!imagePath) return;
  try {
    await removeContentFile(imagePath, 'doctors');
  } catch (error) {
    logger.warn('Doctor profile image cleanup failed', { code: error.code });
  }
}

export function createDoctorService({
  pool: database = databasePool,
  model = models.doctors,
} = {}) {
  return {
    async create(fields, file) {
      const department = await model.findActiveDepartment(database, fields.department_id);
      if (!department) {
        throw new ApiError(422, 'Select an existing active department');
      }
      return model.create(database, {
        ...fields,
        profile_image: file ? `/uploads/doctors/${file.filename}` : null,
      });
    },

    async list(query, { publicOnly = false } = {}) {
      const { page, limit, offset } = parsePagination(query);
      const { rows, total } = await model.list(database, {
        limit,
        offset,
        search: query.search?.trim().slice(0, 100) || '',
        departmentId: query.department_id || undefined,
        isActive: publicOnly
          ? undefined
          : query.is_active === undefined ? undefined : Number(query.is_active),
        activeOnly: publicOnly,
      });
      return paginationResult(rows, total, page, limit);
    },

    async getById(id) {
      const doctor = await model.findById(database, id);
      if (!doctor) throw new ApiError(404, 'Doctor not found');
      return doctor;
    },

    async update(id, fields, file) {
      const current = await model.findById(database, id);
      if (!current) throw new ApiError(404, 'Doctor not found');
      if (fields.department_id !== undefined) {
        const department = await model.findActiveDepartment(database, fields.department_id);
        if (!department) {
          throw new ApiError(422, 'Select an existing active department');
        }
      }
      const updatedFields = { ...fields };
      if (file) updatedFields.profile_image = `/uploads/doctors/${file.filename}`;
      const updated = await model.update(database, id, updatedFields);
      if (current.profile_image && current.profile_image !== updated.profile_image) {
        await removePreviousImage(current.profile_image);
      }
      return updated;
    },

    async delete(id) {
      const current = await model.findById(database, id);
      if (!current) throw new ApiError(404, 'Doctor not found');
      await model.delete(database, id);
      await removePreviousImage(current.profile_image);
    },
  };
}

export const doctorService = createDoctorService();
