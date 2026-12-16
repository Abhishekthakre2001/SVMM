import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { environment } from './config/environment.js';
import { openApiDocument } from './config/swagger.js';
import { logger } from './config/logger.js';
import { pool } from './config/database.js';
import { models } from './models/index.js';
import { authService } from './services/auth.service.js';
import { userService } from './services/user.service.js';
import { contactService } from './services/contact.service.js';
import { galleryService } from './services/gallery.service.js';
import { videoGalleryService } from './services/videoGallery.service.js';
import { createAuthController } from './controllers/auth.controller.js';
import { createUserController } from './controllers/user.controller.js';
import { createContactController } from './controllers/contact.controller.js';
import { createGalleryController } from './controllers/gallery.controller.js';
import { createVideoGalleryController } from './controllers/videoGallery.controller.js';
import { createAuthMiddleware } from './middlewares/auth.middleware.js';
import { apiRateLimiter } from './middlewares/rateLimiter.middleware.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import { ApiError } from './utils/ApiError.js';
import { cleanupUploadedGalleryFile, galleryUploadDirectory } from './utils/galleryFiles.js';
import { sendSuccess } from './utils/response.js';
import { createApiRoutes } from './routes/index.js';
import { magazineService } from './services/magazine.service.js';
import { createMagazineController } from './controllers/magazine.controller.js';
import {
  magazineUploadDirectory,
  cleanupUploadedMagazineFile,
} from './utils/magazineFiles.js';
import { newsService, eventService } from './services/newsEvent.service.js';
import { bulletinService } from './services/bulletin.service.js';
import { createNewsEventController } from './controllers/newsEvent.controller.js';
import { createBulletinController } from './controllers/bulletin.controller.js';
import { cleanupContentUploads, contentUploadDirectories } from './utils/contentFiles.js';
import { financialReportService } from './services/financialReport.service.js';
import { createFinancialReportController } from './controllers/financialReport.controller.js';
import {
  cleanupUploadedFinancialReportFile,
  financialReportUploadDirectory,
} from './utils/financialReportFiles.js';
import { jivBhaveJeevanSevaService } from './services/jivBhaveJeevanSeva.service.js';
import { createJivBhaveJeevanSevaController } from './controllers/jivBhaveJeevanSeva.controller.js';
import { departmentService } from './services/department.service.js';
import { doctorService } from './services/doctor.service.js';
import { createDepartmentController } from './controllers/department.controller.js';
import { createDoctorController } from './controllers/doctor.controller.js';
import { homeHighlightService } from './services/homeHighlight.service.js';
import { createHomeHighlightController } from './controllers/homeHighlight.controller.js';
import { uploadHomeHighlightImage } from './middlewares/contentUpload.middleware.js';
import { dashboardService } from './services/dashboard.service.js';
import { createDashboardController } from './controllers/dashboard.controller.js';
import { donationService } from './services/donation.service.js';
import { createDonationController } from './controllers/donation.controller.js';

export function createApp({
  auth = authService,
  users = userService,
  contacts = contactService,
  gallery = galleryService,
  videoGallery = videoGalleryService,
  magazines = magazineService,
  news = newsService,
  events = eventService,
  bulletins = bulletinService,
  jivBhaveJeevanSeva = jivBhaveJeevanSevaService,
  departments = departmentService,
  doctors = doctorService,
  homeHighlights = homeHighlightService,
  dashboard = dashboardService,
  donations = donationService,
  financialReports = financialReportService,
  userModel = models.users,
  databasePool = pool,
} = {}) {
  const app = express();
  app.set('trust proxy', environment.trustProxyHops);
  const authenticate = createAuthMiddleware({ users: userModel, pool: databasePool });
  const dependencies = {
    authenticate,
    authController: createAuthController(auth),
    userController: createUserController(users),
    contactController: createContactController(contacts),
    galleryController: createGalleryController(gallery),
    videoGalleryController: createVideoGalleryController(videoGallery),
    magazineController: createMagazineController(magazines),
    newsController: createNewsEventController(news, 'news'),
    eventController: createNewsEventController(events, 'events'),
    bulletinController: createBulletinController(bulletins),
    financialReportController: createFinancialReportController(financialReports),
    jivBhaveJeevanSevaController:
      createJivBhaveJeevanSevaController(jivBhaveJeevanSeva),
    departmentController: createDepartmentController(departments),
    doctorController: createDoctorController(doctors),
    homeHighlightController: createHomeHighlightController(homeHighlights),
    dashboardController: createDashboardController(dashboard),
    donationController: createDonationController(donations),
    uploadHomeHighlightImage,
  };
  const routes = createApiRoutes(dependencies);

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || environment.corsOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, 'Origin is not allowed by CORS'));
    },
  }));
  app.use(
    '/api/v1/donations/webhook',
    express.raw({ type: 'application/json', limit: '1mb', inflate: false }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(morgan((tokens, req, res) => JSON.stringify({
    method: tokens.method(req, res),
    path: req.path,
    status: Number(tokens.status(req, res)),
    responseTimeMs: Number(tokens['response-time'](req, res)),
  }), {
    stream: { write: (message) => logger.info(message.trim()) },
    skip: (req) => req.path === '/health',
  }));
  app.use('/uploads/gallery', express.static(galleryUploadDirectory, {
    dotfiles: 'deny',
    index: false,
    redirect: false,
    setHeaders(res) {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  }));
  app.use('/uploads/magazines', express.static(magazineUploadDirectory, {
    dotfiles: 'deny',
    index: false,
    redirect: false,
    setHeaders(res) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', 'inline');
    },
  }));
  app.use('/uploads/financial-reports', express.static(financialReportUploadDirectory, {
    dotfiles: 'deny',
    index: false,
    redirect: false,
    setHeaders(res) {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', 'inline');
    },
  }));
  for (const kind of ['news', 'events', 'bulletins', 'doctors', 'home-highlights']) {
    app.use(`/uploads/${kind}`, express.static(contentUploadDirectories[kind], {
      dotfiles: 'deny',
      index: false,
      redirect: false,
      setHeaders(res) {
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        if (kind === 'bulletins') res.setHeader('Content-Disposition', 'inline');
        if (kind === 'home-highlights') {
          res.setHeader('X-Content-Type-Options', 'nosniff');
        }
      },
    }));
  }
  app.use('/api/v1', apiRateLimiter, routes);
  app.get('/health', (req, res) =>
    sendSuccess(res, 200, 'Service is healthy', { status: 'ok' }));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.use(notFoundHandler);
  app.use((error, req, res, next) => {
    cleanupUploadedGalleryFile(req.file).finally(() => next(error));
  });
  app.use((error, req, res, next) => {
    cleanupUploadedMagazineFile(req.file)
      .finally(() => next(error));
  });
  app.use((error, req, res, next) => {
    cleanupUploadedFinancialReportFile(req.file)
      .catch((cleanupError) => {
        logger.error('Uploaded financial report cleanup failed', {
          code: cleanupError.code,
          message: cleanupError.message,
        });
      })
      .finally(() => next(error));
  });
  app.use((error, req, res, next) => {
    cleanupContentUploads(req)
      .catch((cleanupError) => {
        logger.error('Uploaded content cleanup failed', { code: cleanupError.code });
      })
      .finally(() => next(error));
  });

  app.use(errorHandler);
  app.use(errorHandler);
  return app;
}

export const app = createApp();
