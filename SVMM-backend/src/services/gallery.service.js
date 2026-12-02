import { pool as defaultPool } from '../config/database.js';
import { logger } from '../config/logger.js';
import { models } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { deleteGalleryImageFile } from '../utils/galleryFiles.js';
import { parsePagination } from '../utils/pagination.js';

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
      logger.error('Gallery transaction rollback failed', { code: rollbackError.code });
    }
    throw error;
  } finally {
    connection.release();
  }
}

function isForeignKeyRestriction(error) {
  return error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_ROW_IS_REFERENCED';
}

export function createGalleryService({
  pool: database = defaultPool,
  categoryModel = models.galleryCategories,
  imageModel = models.gallery,
} = {}) {
  return {
    async listCategories(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const { rows, total } = await categoryModel.list(database, { limit, offset, search });
      return {
        categories: rows,
        meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
      };
    },

    async getCategory(id) {
      const category = await categoryModel.findById(database, id);
      if (!category) throw new ApiError(404, 'Gallery category not found');
      return category;
    },

    async createCategory(name) {
      try {
        return await categoryModel.create(database, name);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          throw new ApiError(409, 'A gallery category with this name already exists');
        }
        throw error;
      }
    },

    async updateCategory(id, name) {
      try {
        return await transaction(database, async (connection) => {
          const category = await categoryModel.findById(connection, id, { forUpdate: true });
          if (!category) throw new ApiError(404, 'Gallery category not found');
          return categoryModel.update(connection, id, name);
        });
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          throw new ApiError(409, 'A gallery category with this name already exists');
        }
        throw error;
      }
    },

    async deleteCategory(id) {
      try {
        return await transaction(database, async (connection) => {
          const category = await categoryModel.findById(connection, id, { forUpdate: true });
          if (!category) throw new ApiError(404, 'Gallery category not found');
          if (await categoryModel.hasImages(connection, id)) {
            throw new ApiError(409, 'Cannot delete a category that contains gallery media');
          }
          await categoryModel.delete(connection, id);
        });
      } catch (error) {
        if (isForeignKeyRestriction(error)) {
          throw new ApiError(409, 'Cannot delete a category that contains gallery media');
        }
        throw error;
      }
    },

    async listImages(query) {
      const { page, limit, offset } = parsePagination(query);
      const search = query.search?.trim().slice(0, 100) || '';
      const categoryId = query.category_id || undefined;
      const { rows, total } = await imageModel.list(database, {
        page,
        limit,
        offset,
        search,
        categoryId,
      });
      return {
        images: rows,
        meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
      };
    },

    async getImage(id) {
      const image = await imageModel.findById(database, id);
      if (!image) throw new ApiError(404, 'Gallery image not found');
      return image;
    },

    async createImage({ categoryId, title, image }) {
      return transaction(database, async (connection) => {
        const category = await categoryModel.findById(connection, categoryId, { forUpdate: true });
        if (!category) throw new ApiError(404, 'Gallery category not found');
        return imageModel.create(connection, { categoryId, title, image });
      });
    },

    async updateImage(id, fields) {
      const { image: newImage, ...otherFields } = fields;
      const observed = await imageModel.findById(database, id);
      if (!observed) throw new ApiError(404, 'Gallery image not found');
      const { updated, previousImage } = await transaction(database, async (connection) => {
        if (otherFields.categoryId) {
          const category = await categoryModel.findById(
            connection,
            otherFields.categoryId,
            { forUpdate: true },
          );
          if (!category) throw new ApiError(404, 'Gallery category not found');
        }
        const current = await imageModel.findById(connection, id, { forUpdate: true });
        if (!current) throw new ApiError(404, 'Gallery image not found');
        const updateFields = { ...otherFields };
        if (newImage) updateFields.image = newImage;
        const updated = await imageModel.update(connection, id, updateFields);
        return { updated, previousImage: newImage ? current.image : null };
      });
      if (previousImage) await deleteGalleryImageFile(previousImage);
      return updated;
    },

    async deleteImage(id) {
      const image = await transaction(database, async (connection) => {
        const current = await imageModel.findById(connection, id, { forUpdate: true });
        if (!current) throw new ApiError(404, 'Gallery image not found');
        await imageModel.delete(connection, id);
        return current;
      });
      await deleteGalleryImageFile(image.image);
    },
  };
}

export const galleryService = createGalleryService();
