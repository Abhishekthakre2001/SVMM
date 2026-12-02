import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { galleryUploadDirectory } from '../utils/galleryFiles.js';

const mimeByExtension = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const storage = multer.diskStorage({
  destination(req, file, callback) {
    fs.mkdir(galleryUploadDirectory, { recursive: true })
      .then(() => callback(null, galleryUploadDirectory))
      .catch(callback);
  },
  filename(req, file, callback) {
    callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!mimeByExtension[extension] || mimeByExtension[extension] !== file.mimetype) {
      return callback(new ApiError(422, 'Only valid JPG, PNG, or WebP images are allowed'));
    }
    return callback(null, true);
  },
}).single('image');

export function requireGalleryMultipart(req, res, next) {
  if (!req.is('multipart/form-data')) {
    return next(new ApiError(415, 'Content-Type must be multipart/form-data'));
  }
  return next();
}

function hasExpectedSignature(buffer, extension) {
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

export function uploadGalleryImage(req, res, next) {
  upload(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) return next();
    fs.readFile(req.file.path)
      .then((buffer) => {
        if (!hasExpectedSignature(buffer, path.extname(req.file.originalname).toLowerCase())) {
          return next(new ApiError(422, 'Uploaded file contents do not match an allowed image type'));
        }
        return next();
      })
      .catch(next);
  });
}
