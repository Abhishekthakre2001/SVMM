import { homeHighlightService } from '../services/homeHighlight.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createHomeHighlightController(service = homeHighlightService) {
  return {
    create: asyncHandler(async (req, res) => sendSuccess(
      res,
      201,
      'Homepage highlight created successfully',
      await service.create(req.body, req.file),
    )),
    list: asyncHandler(async (req, res) => {
      const { highlights, meta } = await service.list(req.query);
      return sendSuccess(res, 200, 'Homepage highlights fetched successfully', highlights, meta);
    }),
    getById: asyncHandler(async (req, res) => sendSuccess(
      res,
      200,
      'Homepage highlight fetched successfully',
      await service.getById(req.params.id),
    )),
    update: asyncHandler(async (req, res) => sendSuccess(
      res,
      200,
      'Homepage highlight updated successfully',
      await service.update(req.params.id, req.body, req.file),
    )),
    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);
      return sendSuccess(res, 200, 'Homepage highlight deleted successfully');
    }),
  };
}

export const homeHighlightController = createHomeHighlightController();
