import { Router } from 'express';
import { galleryController } from '../controllers/gallery.controller.js';
import { requireRole } from '../middlewares/auth.middleware.js';
import {
  requireGalleryMultipart,
  uploadGalleryImage,
} from '../middlewares/galleryUpload.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import {
  createGalleryCategoryValidator,
  createGalleryImageValidator,
  galleryCategoryListValidator,
  galleryIdValidator,
  galleryListValidator,
  updateGalleryCategoryValidator,
  updateGalleryImageValidator,
} from '../validators/gallery.validator.js';

export function createGalleryRoutes({ controller = galleryController, authenticate }) {
  const router = Router();

  router.get('/gallery-categories', galleryCategoryListValidator, validateRequest, controller.listCategories);
  router.get('/gallery-categories/:id', galleryIdValidator, validateRequest, controller.getCategory);
  router.post('/gallery-categories', authenticate, requireRole('admin'),
    createGalleryCategoryValidator, validateRequest, controller.createCategory);
  router.patch('/gallery-categories/:id', authenticate, requireRole('admin'),
    updateGalleryCategoryValidator, validateRequest, controller.updateCategory);
  router.delete('/gallery-categories/:id', authenticate, requireRole('admin'),
    galleryIdValidator, validateRequest, controller.deleteCategory);

  router.get('/gallery', galleryListValidator, validateRequest, controller.listImages);
  router.get('/gallery/:id', galleryIdValidator, validateRequest, controller.getImage);
  router.post('/gallery', authenticate, requireRole('admin'), requireGalleryMultipart, uploadGalleryImage,
    createGalleryImageValidator, validateRequest, controller.createImage);
  router.patch('/gallery/:id', authenticate, requireRole('admin'), requireGalleryMultipart,
    uploadGalleryImage,
    updateGalleryImageValidator, validateRequest, controller.updateImage);
  router.delete('/gallery/:id', authenticate, requireRole('admin'),
    galleryIdValidator, validateRequest, controller.deleteImage);
  return router;
}

export default createGalleryRoutes;
