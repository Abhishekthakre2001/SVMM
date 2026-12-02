import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const backendDirectory = path.resolve(directory, '..', '..');

export const financialReportUploadDirectory = path.join(
  backendDirectory,
  'uploads',
  'financial-reports',
);

await fs.mkdir(financialReportUploadDirectory, { recursive: true });

const filenamePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.pdf$/i;

function getStoredFilename(fileUrl) {
  if (typeof fileUrl !== 'string') return null;
  const prefix = '/uploads/financial-reports/';
  if (!fileUrl.startsWith(prefix)) return null;
  const filename = fileUrl.slice(prefix.length);
  return filenamePattern.test(filename) ? filename : null;
}

export async function removeFinancialReportFile(fileUrl) {
  const filename = getStoredFilename(fileUrl);
  if (!filename) throw new Error('Invalid financial report file path');
  try {
    await fs.unlink(path.join(financialReportUploadDirectory, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

export async function cleanupUploadedFinancialReportFile(file) {
  if (!file?.filename || !file.path) return;
  const resolvedPath = path.resolve(file.path);
  if (path.dirname(resolvedPath) !== path.resolve(financialReportUploadDirectory)) return;
  if (path.basename(resolvedPath) !== file.filename) {
    throw new Error('Uploaded financial report path does not match its filename');
  }
  if (!filenamePattern.test(file.filename)) {
    throw new Error('Invalid uploaded financial report filename');
  }
  await removeFinancialReportFile(`/uploads/financial-reports/${file.filename}`);
}
