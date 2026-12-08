import { pool as databasePool } from '../config/database.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';

function isDuplicate(error) {
  return error.code === 'ER_DUP_ENTRY';
}

function paginationResult(rows, total, page, limit) {
  return {
    rows,
    meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
  };
}

export function createDepartmentService({
  pool: database = databasePool,
  model = models.departments,
} = {}) {
  return {
    async create(fields) {
      const department = fields.department.trim();
      if (await model.findByName(database, department)) {
        throw new ApiError(409, 'A department with this name already exists');
      }
      try {
        return await model.create(database, department);
      } catch (error) {
        if (isDuplicate(error)) throw new ApiError(409, 'A department with this name already exists');
        throw error;
      }
    },

    async list(query, { publicOnly = false } = {}) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const isActive = publicOnly
        ? undefined
        : query.is_active === undefined ? undefined : Number(query.is_active);
      const { rows, total } = publicOnly
        ? await model.listActive(database, { limit, offset })
        : await model.list(database, { limit, offset, search, isActive });
      return paginationResult(rows, total, page, limit);
    },

    async getById(id) {
      const department = await model.findById(database, id);
      if (!department) throw new ApiError(404, 'Department not found');
      return department;
    },

    async update(id, fields) {
      const current = await model.findById(database, id);
      if (!current) throw new ApiError(404, 'Department not found');
      if (fields.department !== undefined) {
        fields.department = fields.department.trim();
        const duplicate = await model.findByName(database, fields.department);
        if (duplicate && String(duplicate.id) !== String(id)) {
          throw new ApiError(409, 'A department with this name already exists');
        }
      }
      try {
        return await model.update(database, id, fields);
      } catch (error) {
        if (isDuplicate(error)) throw new ApiError(409, 'A department with this name already exists');
        throw error;
      }
    },

    async delete(id) {
      const current = await model.findById(database, id);
      if (!current) throw new ApiError(404, 'Department not found');
      try {
        await model.delete(database, id);
      } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED') {
          throw new ApiError(409, 'This department cannot be deleted while doctors are assigned to it');
        }
        throw error;
      }
    },
  };
}

export const departmentService = createDepartmentService();
