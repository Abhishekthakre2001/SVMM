import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { createFinancialReportService } from '../src/services/financialReport.service.js';
import {
  financialReportUploadDirectory,
  removeFinancialReportFile,
} from '../src/utils/financialReportFiles.js';

const createdFiles = [];

async function createStoredPdf() {
  const fileUrl = `/uploads/financial-reports/${randomUUID()}.pdf`;
  await fs.writeFile(path.join(financialReportUploadDirectory, path.basename(fileUrl)), '%PDF-1.4');
  createdFiles.push(fileUrl);
  return fileUrl;
}

afterEach(async () => {
  await Promise.all(createdFiles.splice(0).map(removeFinancialReportFile));
});

describe('financial report service', () => {
  it('applies report type, search, and pagination on the server', async () => {
    const model = {
      list: jest.fn().mockResolvedValue({
        rows: [{ id: 1, report_type: 'audit', title: 'Audit FY 2025-26' }],
        total: 11,
      }),
    };
    const service = createFinancialReportService({ pool: {}, model });

    const result = await service.list({
      report_type: 'audit',
      page: '2',
      limit: '5',
      search: ' FY 2025 ',
    });

    expect(model.list).toHaveBeenCalledWith({}, {
      reportType: 'audit',
      limit: 5,
      offset: 5,
      search: 'FY 2025',
    });
    expect(result.meta).toEqual({ page: 2, limit: 5, totalRecords: 11, totalPages: 3 });
  });

  it('removes the previous PDF after a replacement succeeds', async () => {
    const previousFile = await createStoredPdf();
    const model = {
      findById: jest.fn().mockResolvedValue({
        id: 4,
        report_type: 'annual',
        title: 'Annual Report',
        file_url: previousFile,
      }),
      update: jest.fn().mockResolvedValue({
        id: 4,
        report_type: 'annual',
        title: 'Annual Report updated',
        file_url: '/uploads/financial-reports/replacement.pdf',
      }),
    };
    const service = createFinancialReportService({ pool: {}, model });

    await service.update('4', { title: 'Annual Report updated' }, {
      filename: 'replacement.pdf',
    });

    await expect(fs.access(path.join(
      financialReportUploadDirectory,
      path.basename(previousFile),
    ))).rejects.toMatchObject({ code: 'ENOENT' });
    expect(model.update).toHaveBeenCalledWith({}, '4', {
      title: 'Annual Report updated',
      fileUrl: '/uploads/financial-reports/replacement.pdf',
    });
  });

  it('removes a report PDF when the report is deleted', async () => {
    const pdfFile = await createStoredPdf();
    const model = {
      findById: jest.fn().mockResolvedValue({
        id: 5,
        report_type: 'audit',
        title: 'Audit FY',
        file_url: pdfFile,
      }),
      delete: jest.fn().mockResolvedValue(true),
    };
    const service = createFinancialReportService({ pool: {}, model });

    await service.delete('5');

    await expect(fs.access(path.join(
      financialReportUploadDirectory,
      path.basename(pdfFile),
    ))).rejects.toMatchObject({ code: 'ENOENT' });
    expect(model.delete).toHaveBeenCalledWith({}, '5');
  });
});
