import { describe, expect, it, jest } from '@jest/globals';
import { createVideoGalleryService } from '../src/services/videoGallery.service.js';
import { normalizeYoutubeEmbed } from '../src/utils/youtubeEmbed.js';

function createServiceMocks() {
  const connection = {
    beginTransaction: jest.fn().mockResolvedValue(undefined),
    commit: jest.fn().mockResolvedValue(undefined),
    rollback: jest.fn().mockResolvedValue(undefined),
    release: jest.fn(),
  };
  const pool = { getConnection: jest.fn().mockResolvedValue(connection) };
  const categoryModel = {
    findById: jest.fn().mockResolvedValue({ id: 2, name: 'Events' }),
  };
  const videoModel = {
    list: jest.fn().mockResolvedValue({
      rows: [{ id: 3, title: 'Health camp' }],
      total: 1,
    }),
    findById: jest.fn().mockResolvedValue({ id: 3, category_id: 2 }),
    create: jest.fn().mockResolvedValue({
      id: 3,
      embed_url: 'https://www.youtube-nocookie.com/embed/abcdefghijk',
    }),
    update: jest.fn().mockResolvedValue({ id: 3 }),
    delete: jest.fn().mockResolvedValue(true),
  };
  return {
    connection,
    pool,
    categoryModel,
    videoModel,
    service: createVideoGalleryService({ pool, categoryModel, videoModel }),
  };
}

describe('YouTube gallery videos', () => {
  it('normalizes YouTube URLs and iframe markup to a privacy-enhanced embed URL', () => {
    expect(normalizeYoutubeEmbed(
      '<iframe width="560" src="https://www.youtube.com/embed/abcdefghijk?feature=shared"></iframe>',
    )).toBe('https://www.youtube-nocookie.com/embed/abcdefghijk');
    expect(normalizeYoutubeEmbed(
      'https://www.youtube-nocookie.com/embed/abcdefghijk',
    )).toBe('https://www.youtube-nocookie.com/embed/abcdefghijk');
  });

  it('rejects non-YouTube and non-HTTPS embed sources', () => {
    expect(() => normalizeYoutubeEmbed(
      '<iframe src="https://attacker.example/embed/abcdefghijk"></iframe>',
    )).toThrow('Only secure YouTube embed URLs are allowed');
    expect(() => normalizeYoutubeEmbed(
      'http://www.youtube.com/embed/abcdefghijk',
    )).toThrow('Only secure YouTube embed URLs are allowed');
    expect(() => normalizeYoutubeEmbed(
      'https://www.youtube.com/watch?v=abcdefghijk',
    )).toThrow('The embed URL must point to a YouTube video');
  });

  it('returns server-filtered videos with pagination metadata', async () => {
    const { service, videoModel, pool } = createServiceMocks();
    const result = await service.list({
      page: '2',
      limit: '5',
      search: ' camp ',
      category_id: '4',
    });

    expect(videoModel.list).toHaveBeenCalledWith(pool, {
      limit: 5,
      offset: 5,
      search: 'camp',
      categoryId: '4',
    });
    expect(result).toEqual({
      videos: [{ id: 3, title: 'Health camp' }],
      meta: { page: 2, limit: 5, totalRecords: 1, totalPages: 1 },
    });
  });

  it('locks the selected category and stores only a normalized embed URL', async () => {
    const { connection, categoryModel, videoModel, service } = createServiceMocks();
    const embedCode = '<iframe src="https://www.youtube.com/embed/abcdefghijk"></iframe>';

    await service.create({
      categoryId: '2',
      title: 'Health camp',
      description: '',
      embedCode,
    });

    expect(categoryModel.findById).toHaveBeenCalledWith(connection, '2', { forUpdate: true });
    expect(videoModel.create).toHaveBeenCalledWith(connection, {
      categoryId: '2',
      title: 'Health camp',
      description: null,
      embedUrl: 'https://www.youtube-nocookie.com/embed/abcdefghijk',
    });
    expect(connection.commit).toHaveBeenCalledTimes(1);
    expect(connection.release).toHaveBeenCalledTimes(1);
  });

  it('rolls back when a requested category does not exist', async () => {
    const { connection, categoryModel, videoModel, service } = createServiceMocks();
    categoryModel.findById.mockResolvedValue(null);

    await expect(service.create({
      categoryId: '99',
      title: 'Health camp',
      embedCode: 'https://www.youtube.com/embed/abcdefghijk',
    })).rejects.toMatchObject({ statusCode: 404 });

    expect(videoModel.create).not.toHaveBeenCalled();
    expect(connection.rollback).toHaveBeenCalledTimes(1);
    expect(connection.commit).not.toHaveBeenCalled();
  });
});
