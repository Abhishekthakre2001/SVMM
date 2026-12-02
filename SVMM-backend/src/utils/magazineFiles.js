import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const magazineUploadDirectory = path.resolve(
  __dirname,
  '../../uploads/magazines',
);

await fs.mkdir(magazineUploadDirectory, { recursive: true });

export async function removeMagazineFile(fileUrl) {
  if (!fileUrl) return;

  const filename = path.basename(fileUrl);

  if (filename !== fileUrl && !fileUrl.endsWith(`/${filename}`)) {
    throw new Error('Invalid magazine file path');
  }

  await fs.unlink(path.join(magazineUploadDirectory, filename))
    .catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
}

export async function cleanupUploadedMagazineFile(file) {
  if (!file?.filename) return;

  await removeMagazineFile(file.filename);
}