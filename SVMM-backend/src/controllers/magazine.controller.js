import { magazineService } from '../services/magazine.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createMagazineController(service = magazineService) {
  return {
    create: asyncHandler(async (req, res) => {
      const magazine = await service.create(
        req.body,
        req.file,
      );

      return sendSuccess(
        res,
        201,
        'Magazine uploaded successfully',
        magazine,
      );
    }),

    list: asyncHandler(async (req, res) => {
      const { magazines, meta } = await service.list(req.query);

      return sendSuccess(
        res,
        200,
        'Magazines loaded successfully',
        magazines,
        meta,
      );
    }),

    getById: asyncHandler(async (req, res) => {
      const magazine = await service.getById(req.params.id);

      return sendSuccess(
        res,
        200,
        'Magazine loaded successfully',
        magazine,
      );
    }),

    update: asyncHandler(async (req, res) => {
      const magazine = await service.update(
        req.params.id,
        req.body,
        req.file,
      );

      return sendSuccess(
        res,
        200,
        'Magazine updated successfully',
        magazine,
      );
    }),

    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);

      return sendSuccess(
        res,
        200,
        'Magazine deleted successfully',
      );
    }),
  };
}

export const magazineController = createMagazineController();