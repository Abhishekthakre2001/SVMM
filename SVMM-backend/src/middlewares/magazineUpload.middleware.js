import fs from 'node:fs/promises';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { ApiError } from '../utils/ApiError.js';
import { magazineUploadDirectory } from '../utils/magazineFiles.js';

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, magazineUploadDirectory);
  },

  filename(req, file, cb) {
    cb(null, `${randomUUID()}.pdf`);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1,
  },

  fileFilter(req, file, cb) {
    if (file.mimetype !== 'application/pdf') {
      return cb(new ApiError(422, 'Only PDF files are allowed'));
    }

    cb(null, true);
  },
});

export function uploadMagazinePdf(req, res, next) {
  upload.single('pdf_file')(req, res, (error) => {
    if (!error) {
      if (!req.file) return next();
      return fs.readFile(req.file.path)
        .then((buffer) => {
          if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
            return next(new ApiError(422, 'Uploaded file contents are not a valid PDF'));
          }
          return next();
        })
        .catch(next);
    }

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(422, 'PDF size must not exceed 20 MB'));
      }

      return next(new ApiError(422, error.message));
    }

    next(error);
  });
}