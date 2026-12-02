import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createNewsEventController(service, kind) {
  const label = kind === 'news' ? 'News item' : 'Event';

  return {
    list: asyncHandler(async (req, res) => {
      const { items, meta } = await service.list(req.query);
      return sendSuccess(res, 200, `${label}s loaded successfully`, items, meta);
    }),

    getById: asyncHandler(async (req, res) =>
      sendSuccess(res, 200, `${label} loaded successfully`,
        await service.getById(req.params.id))),

    create: asyncHandler(async (req, res) => {
      const images = (req.files ?? []).map((file) => `/uploads/${kind}/${file.filename}`);
      const item = await service.create({
        title: req.body.title,
        description: req.body.description,
        date: req.body.date,
        images,
      });
      return sendSuccess(res, 201, `${label} created successfully`, item);
    }),

    update: asyncHandler(async (req, res) => {
      const fields = {};
      for (const field of ['title', 'description', 'date']) {
        if (Object.hasOwn(req.body, field)) fields[field] = req.body[field];
      }
      if (req.files?.length) {
        fields.images = req.files.map((file) => `/uploads/${kind}/${file.filename}`);
      }
      return sendSuccess(res, 200, `${label} updated successfully`,
        await service.update(req.params.id, fields));
    }),

    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);
      return sendSuccess(res, 200, `${label} deleted successfully`);
    }),
  };
}
