import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logger } from '../config/logger.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const backendDirectory = path.resolve(directory, '..', '..');
export const galleryUploadDirectory = path.join(backendDirectory, 'uploads', 'gallery');
const filenamePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:jpg|jpeg|png|webp)$/i;

function safeGalleryPath(value, isAbsolute = false) {
  if (typeof value !== 'string') return null;
  const filename = isAbsolute ? path.basename(value) : value.replace(/^\/uploads\/gallery\//, '');
  if (!filenamePattern.test(filename)) return null;
  const resolved = path.resolve(galleryUploadDirectory, filename);
  if (path.dirname(resolved) !== path.resolve(galleryUploadDirectory)) return null;
  if (isAbsolute && path.resolve(value) !== resolved) return null;
  if (!isAbsolute && value !== `/uploads/gallery/${filename}`) return null;
  return resolved;
}

async function unlinkSafe(resolved) {
  if (!resolved) return;
  try {
    await fs.unlink(resolved);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      logger.warn('Gallery image cleanup failed', { code: error.code });
    }
  }
}

export async function deleteGalleryImageFile(imagePath) {
  await unlinkSafe(safeGalleryPath(imagePath));
}

export async function cleanupUploadedGalleryFile(file) {
  if (file?.path) await unlinkSafe(safeGalleryPath(file.path, true));
}
