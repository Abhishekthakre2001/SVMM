import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { contentUploadDirectories } from '../utils/contentFiles.js';

const imageMimeTypes = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function hasExpectedImageSignature(buffer, extension) {
  if (extension === '.jpg' || extension === '.jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (extension === '.png') {
    return buffer.length >= 8
      && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  return extension === '.webp'
    && buffer.length >= 12
    && buffer.toString('ascii', 0, 4) === 'RIFF'
    && buffer.toString('ascii', 8, 12) === 'WEBP';
}

function createStorage(kind) {
  return multer.diskStorage({
    destination(req, file, callback) {
      callback(null, contentUploadDirectories[kind]);
    },
    filename(req, file, callback) {
      callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
    },
  });
}

function mapUploadError(error, kind) {
  if (!(error instanceof multer.MulterError)) return error;
  if (error.code === 'LIMIT_FILE_SIZE') {
    return new ApiError(413, kind === 'bulletins'
      ? 'PDF size must not exceed 20 MB'
      : 'Each image must not exceed 5 MB');
  }
  if (error.code === 'LIMIT_FILE_COUNT' || error.code === 'LIMIT_UNEXPECTED_FILE') {
    return new ApiError(422, kind === 'bulletins'
      ? 'Only one PDF file is allowed'
      : 'Upload no more than 10 images');
  }
  return new ApiError(422, error.message);
}

function validateUploads(files, kind, next) {
  Promise.all(files.map(async (file) => {
    const buffer = await fs.readFile(file.path);
    if (kind === 'bulletins') {
      if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
        throw new ApiError(422, 'Uploaded file contents are not a valid PDF');
      }
      return;
    }
    const extension = path.extname(file.originalname).toLowerCase();
    if (!hasExpectedImageSignature(buffer, extension)) {
      throw new ApiError(422, 'Uploaded image contents do not match an allowed image type');
    }
  })).then(() => next()).catch(next);
}

function createImageUpload(kind) {
  const upload = multer({
    storage: createStorage(kind),
    limits: { fileSize: 5 * 1024 * 1024, files: 10 },
    fileFilter(req, file, callback) {
      const extension = path.extname(file.originalname).toLowerCase();
      if (!imageMimeTypes[extension] || imageMimeTypes[extension] !== file.mimetype) {
        return callback(new ApiError(422, 'Only valid JPG, PNG, or WebP images are allowed'));
      }
      return callback(null, true);
    },
  }).array('images', 10);

  return (req, res, next) => upload(req, res, (error) => {
    if (error) return next(mapUploadError(error, kind));
    return validateUploads(req.files ?? [], kind, next);
  });
}

const uploadBulletin = multer({
  storage: createStorage('bulletins'),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (path.extname(file.originalname).toLowerCase() !== '.pdf'
      || file.mimetype !== 'application/pdf') {
      return callback(new ApiError(422, 'Only PDF files are allowed'));
    }
    return callback(null, true);
  },
}).single('pdf_file');

export const uploadNewsImages = createImageUpload('news');
export const uploadEventImages = createImageUpload('events');

export function uploadBulletinPdf(req, res, next) {
  uploadBulletin(req, res, (error) => {
    if (error) return next(mapUploadError(error, 'bulletins'));
    return validateUploads(req.file ? [req.file] : [], 'bulletins', next);
  });
}
