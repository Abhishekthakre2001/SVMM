import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const backendDirectory = path.resolve(directory, '..', '..');
const contentKinds = ['news', 'events', 'bulletins', 'doctors', 'home-highlights'];

export const contentUploadDirectories = Object.freeze({
  news: path.join(backendDirectory, 'uploads', 'news'),
  events: path.join(backendDirectory, 'uploads', 'events'),
  bulletins: path.join(backendDirectory, 'uploads', 'bulletins'),
  doctors: path.join(backendDirectory, 'uploads', 'doctors'),
  'home-highlights': path.join(backendDirectory, 'uploads', 'home-highlights'),
});

await Promise.all(Object.values(contentUploadDirectories).map((uploadDirectory) =>
  fs.mkdir(uploadDirectory, { recursive: true })));

const contentFilenamePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:jpg|jpeg|png|webp|pdf)$/i;

function resolveContentFile(value, kind, isAbsolute = false) {
  const uploadDirectory = contentUploadDirectories[kind];
  if (!uploadDirectory || typeof value !== 'string') return null;

  const filename = isAbsolute ? path.basename(value) : value.replace(`/uploads/${kind}/`, '');
  if (!contentFilenamePattern.test(filename)) return null;
  const resolved = path.resolve(uploadDirectory, filename);
  if (path.dirname(resolved) !== path.resolve(uploadDirectory)) return null;
  if (isAbsolute && path.resolve(value) !== resolved) return null;
  if (!isAbsolute && value !== `/uploads/${kind}/${filename}`) return null;
  return resolved;
}

export async function removeContentFile(fileUrl, kind) {
  const resolved = resolveContentFile(fileUrl, kind);
  if (!resolved) throw new Error('Invalid uploaded content file path');
  try {
    await fs.unlink(resolved);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

export async function cleanupContentUploads(req) {
  const uploadedFiles = [
    ...(Array.isArray(req.files) ? req.files : []),
    ...(req.file ? [req.file] : []),
  ];

  await Promise.all(uploadedFiles.map(async (file) => {
    const kind = contentKinds.find((candidate) =>
      path.resolve(file.path).startsWith(`${path.resolve(contentUploadDirectories[candidate])}${path.sep}`));
    if (!kind) return;
    const resolved = resolveContentFile(file.path, kind, true);
    if (!resolved) throw new Error('Invalid temporary content file path');
    try {
      await fs.unlink(resolved);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }));
}
