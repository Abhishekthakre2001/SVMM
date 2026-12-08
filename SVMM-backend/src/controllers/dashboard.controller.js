import { dashboardService } from '../services/dashboard.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createDashboardController(service = dashboardService) {
  return {
    summary: asyncHandler(async (req, res) => sendSuccess(
      res,
      200,
      'Dashboard counts fetched successfully',
      await service.getSummary(),
    )),
  };
}

export const dashboardController = createDashboardController();
