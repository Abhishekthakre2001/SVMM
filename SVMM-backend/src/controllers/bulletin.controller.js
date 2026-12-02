import { bulletinService } from '../services/bulletin.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createBulletinController(service = bulletinService) {
  return {
    list: asyncHandler(async (req, res) => {
      const { bulletins, meta } = await service.list(req.query);
      return sendSuccess(res, 200, 'Bulletins loaded successfully', bulletins, meta);
    }),

    getById: asyncHandler(async (req, res) =>
      sendSuccess(res, 200, 'Bulletin loaded successfully',
        await service.getById(req.params.id))),

    create: asyncHandler(async (req, res) => {
      const bulletin = await service.create({
        title: req.body.title,
        description: req.body.description,
        pdfFileUrl: `/uploads/bulletins/${req.file.filename}`,
      });
      return sendSuccess(res, 201, 'Bulletin created successfully', bulletin);
    }),

    update: asyncHandler(async (req, res) => {
      const fields = {};
      for (const field of ['title', 'description']) {
        if (Object.hasOwn(req.body, field)) fields[field] = req.body[field];
      }
      if (req.file) fields.pdfFileUrl = `/uploads/bulletins/${req.file.filename}`;
      return sendSuccess(res, 200, 'Bulletin updated successfully',
        await service.update(req.params.id, fields));
    }),

    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);
      return sendSuccess(res, 200, 'Bulletin deleted successfully');
    }),
  };
}

export const bulletinController = createBulletinController();
