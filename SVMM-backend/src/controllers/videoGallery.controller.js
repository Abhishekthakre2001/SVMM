import { videoGalleryService } from '../services/videoGallery.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createVideoGalleryController(service = videoGalleryService) {
  return {
    list: asyncHandler(async (req, res) => {
      const { videos, meta } = await service.list(req.query);
      return sendSuccess(res, 200, 'Gallery videos loaded successfully', videos, meta);
    }),

    getById: asyncHandler(async (req, res) =>
      sendSuccess(res, 200, 'Gallery video loaded successfully',
        await service.getById(req.params.id))),

    create: asyncHandler(async (req, res) =>
      sendSuccess(res, 201, 'Gallery video created successfully',
        await service.create({
          categoryId: req.body.category_id,
          title: req.body.title,
          description: req.body.description,
          embedCode: req.body.embed_code,
        }))),

    update: asyncHandler(async (req, res) => {
      const fields = {};
      if (Object.hasOwn(req.body, 'category_id')) fields.categoryId = req.body.category_id;
      if (Object.hasOwn(req.body, 'title')) fields.title = req.body.title;
      if (Object.hasOwn(req.body, 'description')) fields.description = req.body.description;
      if (Object.hasOwn(req.body, 'embed_code')) fields.embedCode = req.body.embed_code;
      return sendSuccess(res, 200, 'Gallery video updated successfully',
        await service.update(req.params.id, fields));
    }),

    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);
      return sendSuccess(res, 200, 'Gallery video deleted successfully');
    }),
  };
}

export const videoGalleryController = createVideoGalleryController();
