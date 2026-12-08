import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { createHomeHighlightService } from '../src/services/homeHighlight.service.js';
import { contentUploadDirectories, removeContentFile } from '../src/utils/contentFiles.js';

describe('homepage highlight service', () => {
  const uploadedImages = [];

  async function createImage() {
    const filename = `${randomUUID()}.png`;
    const imageUrl = `/uploads/home-highlights/${filename}`;
    await fs.writeFile(path.join(contentUploadDirectories['home-highlights'], filename), 'image');
    uploadedImages.push(imageUrl);
    return { filename, imageUrl };
  }

  afterEach(async () => {
    await Promise.all(uploadedImages.splice(0).map((imageUrl) =>
      removeContentFile(imageUrl, 'home-highlights')));
  });

  it('paginates and trims the public/admin search query', async () => {
    const database = {};
    const model = {
      list: jest.fn().mockResolvedValue({
        rows: [{ id: 2, title: 'Cardiac care' }],
        total: 21,
      }),
    };
    const service = createHomeHighlightService({ pool: database, model });

    const result = await service.list({
      page: '2',
      limit: '10',
      search: '  cardiac  ',
    });

    expect(model.list).toHaveBeenCalledWith(database, {
      limit: 10,
      offset: 10,
      search: 'cardiac',
    });
    expect(result).toEqual({
      highlights: [{ id: 2, title: 'Cardiac care' }],
      meta: { page: 2, limit: 10, totalRecords: 21, totalPages: 3 },
    });
  });

  it('returns a not-found error when deleting a missing highlight', async () => {
    const model = {
      findById: jest.fn().mockResolvedValue(null),
      delete: jest.fn().mockResolvedValue(false),
    };
    const service = createHomeHighlightService({ pool: {}, model });

    await expect(service.delete('42')).rejects.toMatchObject({
      statusCode: 404,
      message: 'Homepage highlight not found',
    });
  });

  it('requires an image when creating a highlight', async () => {
      const service = createHomeHighlightService({ pool: {}, model: {} });

      await expect(service.create({ title: 'Title', description: 'Short description' }))
        .rejects.toMatchObject({ statusCode: 422 });
  });

  it('stores the uploaded image URL when creating a highlight', async () => {
      const image = await createImage();
      const model = {
        create: jest.fn().mockResolvedValue({ id: 8, image_url: image.imageUrl }),
      };
      const service = createHomeHighlightService({ pool: {}, model });

      await service.create(
        { title: 'Title', description: 'Short description' },
        image,
      );

      expect(model.create).toHaveBeenCalledWith({}, {
        title: 'Title',
        description: 'Short description',
        image_url: image.imageUrl,
      });
  });

  it('replaces an uploaded image and removes the previous file', async () => {
      const oldImage = await createImage();
      const newImage = await createImage();
      const database = {};
      const model = {
        findById: jest.fn().mockResolvedValue({ id: 8, image_url: oldImage.imageUrl }),
        update: jest.fn().mockResolvedValue({ id: 8, image_url: newImage.imageUrl }),
      };
      const service = createHomeHighlightService({ pool: database, model });

      await service.update('8', { title: 'Updated' }, newImage);

      expect(model.update).toHaveBeenCalledWith(database, '8', {
        title: 'Updated',
        image_url: newImage.imageUrl,
      });
      await expect(fs.access(path.join(
        contentUploadDirectories['home-highlights'],
        path.basename(oldImage.imageUrl),
      ))).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('removes its uploaded image when deleting a highlight', async () => {
      const image = await createImage();
      const database = {};
      const model = {
        findById: jest.fn().mockResolvedValue({ id: 8, image_url: image.imageUrl }),
        delete: jest.fn().mockResolvedValue(true),
      };
      const service = createHomeHighlightService({ pool: database, model });

      await service.delete('8');

      await expect(fs.access(path.join(
        contentUploadDirectories['home-highlights'],
        path.basename(image.imageUrl),
      ))).rejects.toMatchObject({ code: 'ENOENT' });
  });
});
