import { describe, expect, it, jest } from '@jest/globals';
import { createGalleryService } from '../src/services/gallery.service.js';

function createTransactionMocks() {
  const connection = {
    beginTransaction: jest.fn().mockResolvedValue(undefined),
    commit: jest.fn().mockResolvedValue(undefined),
    rollback: jest.fn().mockResolvedValue(undefined),
    release: jest.fn(),
  };
  const pool = { getConnection: jest.fn().mockResolvedValue(connection) };
  const categoryModel = {
    findById: jest.fn().mockResolvedValue({ id: 4, name: 'Nature' }),
    hasImages: jest.fn().mockResolvedValue(false),
    delete: jest.fn().mockResolvedValue(true),
  };
  const imageModel = {
    create: jest.fn().mockResolvedValue({ id: 8, category_id: 4 }),
    findById: jest.fn()
      .mockResolvedValueOnce({ id: 8, category_id: 4, image: '/uploads/gallery/old.jpg' })
      .mockResolvedValueOnce({ id: 8, category_id: 4, image: '/uploads/gallery/old.jpg' })
      .mockResolvedValue({ id: 8, category_id: 4, image: '/uploads/gallery/new.jpg' }),
    update: jest.fn().mockResolvedValue({ id: 8, category_id: 4, image: '/uploads/gallery/new.jpg' }),
  };
  return {
    connection,
    categoryModel,
    imageModel,
    service: createGalleryService({ pool, categoryModel, imageModel }),
  };
}

describe('gallery service transactions', () => {
  it('returns paginated, searchable categories', async () => {
    const categoryModel = {
      list: jest.fn().mockResolvedValue({
        rows: [{ id: 2, name: 'Landscape' }],
        total: 11,
      }),
    };
    const service = createGalleryService({ pool: {}, categoryModel });

    const result = await service.listCategories({
      page: '2',
      limit: '10',
      search: '  land  ',
    });

    expect(categoryModel.list).toHaveBeenCalledWith({}, {
      limit: 10,
      offset: 10,
      search: 'land',
    });
    expect(result).toEqual({
      categories: [{ id: 2, name: 'Landscape' }],
      meta: { page: 2, limit: 10, totalRecords: 11, totalPages: 2 },
    });
  });

  it('locks the category before inserting an image', async () => {
    const { connection, categoryModel, imageModel, service } = createTransactionMocks();
    await service.createImage({ categoryId: '4', title: 'Forest', image: '/uploads/gallery/new.jpg' });

    expect(categoryModel.findById).toHaveBeenCalledWith(
      connection,
      '4',
      { forUpdate: true },
    );
    expect(imageModel.create).toHaveBeenCalledWith(connection, {
      categoryId: '4',
      title: 'Forest',
      image: '/uploads/gallery/new.jpg',
    });
    expect(connection.commit).toHaveBeenCalledTimes(1);
    expect(connection.release).toHaveBeenCalledTimes(1);
  });

  it('refuses to delete an assigned category and rolls back', async () => {
    const { connection, categoryModel, service } = createTransactionMocks();
    categoryModel.hasImages.mockResolvedValue(true);

    await expect(service.deleteCategory('4')).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(categoryModel.findById).toHaveBeenCalledWith(
      connection,
      '4',
      { forUpdate: true },
    );
    expect(categoryModel.delete).not.toHaveBeenCalled();
    expect(connection.rollback).toHaveBeenCalledTimes(1);
    expect(connection.commit).not.toHaveBeenCalled();
  });

  it('checks category existence before updating an image', async () => {
    const { connection, categoryModel, imageModel, service } = createTransactionMocks();
    categoryModel.findById.mockResolvedValueOnce(null);

    await expect(service.updateImage('8', { categoryId: '99' })).rejects.toMatchObject({
      statusCode: 404,
    });
    expect(imageModel.findById).toHaveBeenCalledTimes(1);
    expect(imageModel.update).not.toHaveBeenCalled();
    expect(connection.rollback).toHaveBeenCalledTimes(1);
  });
});
