import { Router } from 'express';
import { createAuthRoutes } from './auth.routes.js';
import { createUserRoutes } from './user.routes.js';
import { createContactRoutes } from './contact.routes.js';
import { createGalleryRoutes } from './gallery.routes.js';
import { createVideoGalleryRoutes } from './videoGallery.routes.js';
import { createMagazineRoutes } from './magazine.routes.js';
import { createNewsEventRoutes } from './newsEvent.routes.js';
import { createBulletinRoutes } from './bulletin.routes.js';
import { createFinancialReportRoutes } from './financialReport.routes.js';
import { uploadNewsImages, uploadEventImages } from '../middlewares/contentUpload.middleware.js';

export function createApiRoutes({
  authenticate,
  authController,
  userController,
  contactController,
  galleryController,
  videoGalleryController,
  magazineController,
  newsController,
  eventController,
  bulletinController,
  financialReportController,
}) {
  const router = Router();
  router.use('/auth', createAuthRoutes({ authenticate, controller: authController }));
  router.use('/users', createUserRoutes({ authenticate, controller: userController }));
  router.use('/contacts', createContactRoutes({ authenticate, controller: contactController }));
  router.use('/', createGalleryRoutes({ authenticate, controller: galleryController }));
  router.use('/', createVideoGalleryRoutes({ authenticate, controller: videoGalleryController }));
  router.use('/magazines', createMagazineRoutes({ authenticate, controller: magazineController }),);
  router.use('/news', createNewsEventRoutes({
    authenticate,
    controller: newsController,
    uploadImages: uploadNewsImages,
  }));
  router.use('/events', createNewsEventRoutes({
    authenticate,
    controller: eventController,
    uploadImages: uploadEventImages,
  }));
  router.use('/bulletins', createBulletinRoutes({ authenticate, controller: bulletinController }));
  router.use('/financial-reports', createFinancialReportRoutes({
    authenticate,
    controller: financialReportController,
  }));
  return router;
}
