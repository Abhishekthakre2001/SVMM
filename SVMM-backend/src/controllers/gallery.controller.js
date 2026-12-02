import { galleryService } from '../services/gallery.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createGalleryController(service = galleryService) {
  return {
    listCategories: asyncHandler(async (req, res) => {
      const { categories, meta } = await service.listCategories(req.query);
      return sendSuccess(res, 200, 'Gallery categories loaded successfully', categories, meta);
    }),

    getCategory: asyncHandler(async (req, res) =>
      sendSuccess(res, 200, 'Gallery category loaded successfully',
        await service.getCategory(req.params.id))),

    createCategory: asyncHandler(async (req, res) =>
      sendSuccess(res, 201, 'Gallery category created successfully',
        await service.createCategory(req.body.name))),

    updateCategory: asyncHandler(async (req, res) =>
      sendSuccess(res, 200, 'Gallery category updated successfully',
        await service.updateCategory(req.params.id, req.body.name))),

    deleteCategory: asyncHandler(async (req, res) => {
      await service.deleteCategory(req.params.id);
      return sendSuccess(res, 200, 'Gallery category deleted successfully');
    }),

    listImages: asyncHandler(async (req, res) => {
      const { images, meta } = await service.listImages(req.query);
      return sendSuccess(res, 200, 'Gallery images loaded successfully', images, meta);
    }),

    getImage: asyncHandler(async (req, res) =>
      sendSuccess(res, 200, 'Gallery image loaded successfully',
        await service.getImage(req.params.id))),

    createImage: asyncHandler(async (req, res) => {
      const image = await service.createImage({
        categoryId: req.body.category_id,
        title: req.body.ititle,
        image: `/uploads/gallery/${req.file.filename}`,
      });
      return sendSuccess(res, 201, 'Gallery image created successfully', image);
    }),

    updateImage: asyncHandler(async (req, res) => {
      const fields = {};
      if (Object.hasOwn(req.body, 'category_id')) fields.categoryId = req.body.category_id;
      if (Object.hasOwn(req.body, 'ititle')) fields.title = req.body.ititle;
      if (req.file) fields.image = `/uploads/gallery/${req.file.filename}`;
      return sendSuccess(res, 200, 'Gallery image updated successfully',
        await service.updateImage(req.params.id, fields));
    }),

    deleteImage: asyncHandler(async (req, res) => {
      await service.deleteImage(req.params.id);
      return sendSuccess(res, 200, 'Gallery image deleted successfully');
    }),
  };
}

export const galleryController = createGalleryController();
