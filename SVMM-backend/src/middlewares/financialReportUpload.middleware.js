import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { financialReportUploadDirectory } from '../utils/financialReportFiles.js';

const upload = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) {
      callback(null, financialReportUploadDirectory);
    },
    filename(req, file, callback) {
      callback(null, `${randomUUID()}.pdf`);
    },
  }),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (path.extname(file.originalname).toLowerCase() !== '.pdf'
      || file.mimetype !== 'application/pdf') {
      return callback(new ApiError(422, 'Only PDF files are allowed'));
    }
    return callback(null, true);
  },
});

export function uploadFinancialReportPdf(req, res, next) {
  upload.single('pdf_file')(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(413, 'PDF size must not exceed 20 MB'));
      }
      if (error instanceof multer.MulterError) {
        return next(new ApiError(422, error.message));
      }
      return next(error);
    }

    if (!req.file) return next();
    return fs.readFile(req.file.path)
      .then((buffer) => {
        if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
          return next(new ApiError(422, 'Uploaded file contents are not a valid PDF'));
        }
        return next();
      })
      .catch(next);
  });
}
