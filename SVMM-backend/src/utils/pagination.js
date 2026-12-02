import { ApiError } from './ApiError.js';

export function parsePagination(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  if (!Number.isInteger(page) || page < 1 || page > 100000) {
    throw new ApiError(422, 'Invalid pagination parameters', [
      { field: 'page', message: 'Page must be a positive integer no greater than 100000' },
    ]);
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new ApiError(422, 'Invalid pagination parameters', [
      { field: 'limit', message: 'Limit must be an integer between 1 and 100' },
    ]);
  }
  return { page, limit, offset: (page - 1) * limit };
}
