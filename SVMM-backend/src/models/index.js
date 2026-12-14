import { pool } from '../config/database.js';
import { createUserModel } from './user.model.js';
import { createRefreshTokenModel } from './refreshToken.model.js';
import { createContactModel } from './contact.model.js';
import { createGalleryCategoryModel } from './galleryCategory.model.js';
import { createGalleryModel } from './gallery.model.js';
import { createVideoGalleryModel } from './videoGallery.model.js';
import { newsModel, eventModel } from './newsEvent.model.js';
import { bulletinModel } from './bulletin.model.js';
import { financialReportModel } from './financialReport.model.js';
import { createJivBhaveJeevanSevaModel } from './jivBhaveJeevanSeva.model.js';
import { createDepartmentModel } from './department.model.js';
import { createDoctorModel } from './doctor.model.js';
import { createHomeHighlightModel } from './homeHighlight.model.js';
import { createDonationModel } from './donation.model.js';
import { logger } from '../config/logger.js';

export const models = {
  users: createUserModel(),
  refreshTokens: createRefreshTokenModel(),
  enquiries: createContactModel(),
  galleryCategories: createGalleryCategoryModel(),
  gallery: createGalleryModel(),
  videoGallery: createVideoGalleryModel(),
  jivBhaveJeevanSeva: createJivBhaveJeevanSevaModel(),
  departments: createDepartmentModel(),
  doctors: createDoctorModel(),
  homeHighlights: createHomeHighlightModel(),
  donations: createDonationModel(),
  news: newsModel,
  events: eventModel,
  bulletins: bulletinModel,
  financialReports: financialReportModel,
};

export async function withTransaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      logger.error('Database transaction rollback failed', { code: rollbackError.code });
    }
    throw error;
  } finally {
    connection.release();
  }
}
