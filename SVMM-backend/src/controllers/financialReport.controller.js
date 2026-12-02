import { financialReportService } from '../services/financialReport.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createFinancialReportController(service = financialReportService) {
  return {
    create: asyncHandler(async (req, res) => {
      const report = await service.create(req.body, req.file);
      return sendSuccess(res, 201, 'Financial report created successfully', report);
    }),

    list: asyncHandler(async (req, res) => {
      const { reports, meta } = await service.list(req.query);
      return sendSuccess(res, 200, 'Financial reports loaded successfully', reports, meta);
    }),

    getById: asyncHandler(async (req, res) =>
      sendSuccess(
        res,
        200,
        'Financial report loaded successfully',
        await service.getById(req.params.id),
      )),

    update: asyncHandler(async (req, res) => {
      const report = await service.update(req.params.id, req.body, req.file);
      return sendSuccess(res, 200, 'Financial report updated successfully', report);
    }),

    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);
      return sendSuccess(res, 200, 'Financial report deleted successfully');
    }),
  };
}

export const financialReportController = createFinancialReportController();
