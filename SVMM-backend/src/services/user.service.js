import { pool as databasePool } from '../config/database.js';
import { models, withTransaction } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';

export function createUserService({
  pool: database = databasePool,
  repository = models,
  transaction = withTransaction,
} = {}) {
  const { users } = repository;

  return {
    async list(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const role = query.role || undefined;
      const status = query.status || undefined;
      if (role && !['user', 'admin'].includes(role)) {
        throw new ApiError(422, 'Invalid role filter', [{ field: 'role', message: 'Role must be user or admin' }]);
      }
      if (status && !['active', 'inactive'].includes(status)) {
        throw new ApiError(422, 'Invalid status filter', [{ field: 'status', message: 'Status must be active or inactive' }]);
      }
      const sortOrder = query.sortOrder?.toLowerCase() ?? 'desc';
      if (!['asc', 'desc'].includes(sortOrder)) {
        throw new ApiError(422, 'Invalid sort order', [{ field: 'sortOrder', message: 'Sort order must be asc or desc' }]);
      }
      const { rows, total } = await users.list(database, {
        page,
        limit,
        offset,
        search,
        role,
        status,
        sortBy: query.sortBy ?? 'created_at',
        sortOrder,
      });
      return {
        users: rows,
        meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
      };
    },

    async getById(id) {
      const user = await users.findById(database, id);
      if (!user) throw new ApiError(404, 'User not found');
      return user;
    },

    async update(id, fields, actorId) {
      const userId = String(id);
      const actor = String(actorId);
      if (userId === actor && (fields.role === 'user' || fields.status === 'inactive')) {
        throw new ApiError(409, 'You cannot remove your own administrator access or deactivate your account');
      }
      const updated = await transaction(async (connection) => {
        const current = await users.findById(connection, id);
        if (!current) throw new ApiError(404, 'User not found');
        const removingAdmin = current.role === 'admin'
          && current.status === 'active'
          && (fields.role === 'user' || fields.status === 'inactive');
        if (removingAdmin) {
          const [rows] = await connection.execute(
            "SELECT id FROM users WHERE role = 'admin' AND status = 'active' FOR UPDATE",
          );
          if (rows.length <= 1) {
            throw new ApiError(409, 'The last active administrator cannot be removed');
          }
        }
        return users.update(connection, id, fields);
      });
      return updated;
    },

    async deactivate(id, actorId) {
      if (String(id) === String(actorId)) {
        throw new ApiError(409, 'You cannot deactivate your own account');
      }
      await transaction(async (connection) => {
        const current = await users.findById(connection, id);
        if (!current) throw new ApiError(404, 'User not found');
        if (current.role === 'admin' && current.status === 'active') {
          const [rows] = await connection.execute(
            "SELECT id FROM users WHERE role = 'admin' AND status = 'active' FOR UPDATE",
          );
          if (rows.length <= 1) {
            throw new ApiError(409, 'The last active administrator cannot be deactivated');
          }
        }
        await users.deactivate(connection, id);
      });
    },
  };
}

export const userService = createUserService({});
