import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { createNewsEventService } from '../src/services/newsEvent.service.js';
import { createBulletinService } from '../src/services/bulletin.service.js';
import { contentUploadDirectories, removeContentFile } from '../src/utils/contentFiles.js';

const createdFiles = [];

async function createStoredFile(kind, extension) {
  const fileUrl = `/uploads/${kind}/${randomUUID()}.${extension}`;
  const filePath = path.join(contentUploadDirectories[kind], path.basename(fileUrl));
  await fs.writeFile(filePath, 'test content');
  createdFiles.push({ fileUrl, kind });
  return fileUrl;
}

afterEach(async () => {
  await Promise.all(createdFiles.splice(0).map(({ fileUrl, kind }) =>
    removeContentFile(fileUrl, kind)));
});

function createTransactionMocks() {
  const connection = {
    beginTransaction: jest.fn().mockResolvedValue(undefined),
    commit: jest.fn().mockResolvedValue(undefined),
    rollback: jest.fn().mockResolvedValue(undefined),
    release: jest.fn(),
  };
  return {
    connection,
    pool: { getConnection: jest.fn().mockResolvedValue(connection) },
  };
}

describe('news, event, and bulletin file cleanup', () => {
  it('removes replaced news images only after the database transaction commits', async () => {
    const oldImage = await createStoredFile('news', 'jpg');
    const { connection, pool } = createTransactionMocks();
    const model = {
      findById: jest.fn().mockResolvedValue({ id: 8, images: [oldImage] }),
      update: jest.fn().mockResolvedValue({
        id: 8,
        images: ['/uploads/news/replacement.jpg'],
      }),
    };
    const service = createNewsEventService({ pool, model, kind: 'news' });

    await service.update('8', { title: 'Updated', images: ['/uploads/news/replacement.jpg'] });

    await expect(fs.access(path.join(
      contentUploadDirectories.news,
      path.basename(oldImage),
    ))).rejects.toMatchObject({ code: 'ENOENT' });
    expect(connection.commit).toHaveBeenCalledTimes(1);
    expect(connection.release).toHaveBeenCalledTimes(1);
  });

  it('deletes the uploaded bulletin PDF after deleting its record', async () => {
    const oldPdf = await createStoredFile('bulletins', 'pdf');
    const { connection, pool } = createTransactionMocks();
    const model = {
      findById: jest.fn().mockResolvedValue({ id: 9, pdf_file_url: oldPdf }),
      delete: jest.fn().mockResolvedValue(true),
    };
    const service = createBulletinService({ pool, model });

    await service.delete('9');

    await expect(fs.access(path.join(
      contentUploadDirectories.bulletins,
      path.basename(oldPdf),
    ))).rejects.toMatchObject({ code: 'ENOENT' });
    expect(model.delete).toHaveBeenCalledWith(connection, '9');
    expect(connection.commit).toHaveBeenCalledTimes(1);
  });
});
