import { pool as defaultPool } from '../config/database.js';
import { financialReportModel } from '../models/financialReport.model.js';
import { ApiError } from '../utils/ApiError.js';
import { parsePagination } from '../utils/pagination.js';
import { removeFinancialReportFile } from '../utils/financialReportFiles.js';

const validReportTypes = new Set(['audit', 'annual']);

export function createFinancialReportService({
  pool: database = defaultPool,
  model = financialReportModel,
} = {}) {
  return {
    async create(fields, file) {
      if (!validReportTypes.has(fields.report_type)) {
        throw new ApiError(422, 'Report type must be audit or annual');
      }
      if (!file) throw new ApiError(422, 'A PDF file is required');
      return model.create(database, {
        reportType: fields.report_type,
        title: fields.title,
        fileUrl: `/uploads/financial-reports/${file.filename}`,
      });
    },

    async list(query) {
      const { page, limit, offset } = parsePagination(query);
      const reportType = query.report_type;
      if (reportType && !validReportTypes.has(reportType)) {
        throw new ApiError(422, 'Report type must be audit or annual');
      }
      const search = query.search?.trim().slice(0, 100) || '';
      const { rows, total } = await model.list(database, {
        reportType,
        limit,
        offset,
        search,
      });
      return {
        reports: rows,
        meta: { page, limit, totalRecords: total, totalPages: Math.ceil(total / limit) },
      };
    },

    async getById(id) {
      const report = await model.findById(database, id);
      if (!report) throw new ApiError(404, 'Financial report not found');
      return report;
    },

    async update(id, fields, file) {
      const current = await this.getById(id);
      const updateFields = {};
      if (Object.hasOwn(fields, 'title')) updateFields.title = fields.title;
      if (file) updateFields.fileUrl = `/uploads/financial-reports/${file.filename}`;
      const updated = await model.update(database, id, updateFields);
      if (file) await removeFinancialReportFile(current.file_url);
      return updated;
    },

    async delete(id) {
      const current = await this.getById(id);
      await model.delete(database, id);
      await removeFinancialReportFile(current.file_url);
      return true;
    },
  };
}

export const financialReportService = createFinancialReportService();
