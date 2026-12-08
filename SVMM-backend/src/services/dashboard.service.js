import { bulletinService } from './bulletin.service.js';
import { contactService } from './contact.service.js';
import { departmentService } from './department.service.js';
import { doctorService } from './doctor.service.js';
import { financialReportService } from './financialReport.service.js';
import { galleryService } from './gallery.service.js';
import { homeHighlightService } from './homeHighlight.service.js';
import { jivBhaveJeevanSevaService } from './jivBhaveJeevanSeva.service.js';
import { magazineService } from './magazine.service.js';
import { newsService, eventService } from './newsEvent.service.js';
import { userService } from './user.service.js';
import { videoGalleryService } from './videoGallery.service.js';

const firstPage = { page: 1, limit: 1 };

function totalRecords(result, label) {
  const total = result?.meta?.totalRecords;
  if (typeof total !== 'number' || !Number.isSafeInteger(total) || total < 0) {
    throw new TypeError(`The ${label} list did not return a valid record count`);
  }
  return total;
}

export function createDashboardService({
  users = userService,
  departments = departmentService,
  doctors = doctorService,
  highlights = homeHighlightService,
  news = newsService,
  events = eventService,
  bulletins = bulletinService,
  magazines = magazineService,
  financialReports = financialReportService,
  gallery = galleryService,
  galleryVideos = videoGalleryService,
  inquiries = contactService,
  shivBhaveJeevanSeva = jivBhaveJeevanSevaService,
} = {}) {
  return {
    async getSummary() {
      const [
        userResult,
        departmentResult,
        doctorResult,
        highlightResult,
        newsResult,
        eventResult,
        bulletinResult,
        magazineResult,
        auditReportResult,
        annualReportResult,
        galleryImageResult,
        galleryCategoryResult,
        galleryVideoResult,
        inquiryResult,
        sevaResult,
      ] = await Promise.all([
        users.list(firstPage),
        departments.list(firstPage),
        doctors.list(firstPage),
        highlights.list(firstPage),
        news.list(firstPage),
        events.list(firstPage),
        bulletins.list(firstPage),
        magazines.list(firstPage),
        financialReports.list({ ...firstPage, report_type: 'audit' }),
        financialReports.list({ ...firstPage, report_type: 'annual' }),
        gallery.listImages(firstPage),
        gallery.listCategories(firstPage),
        galleryVideos.list(firstPage),
        inquiries.list(firstPage),
        shivBhaveJeevanSeva.list(firstPage),
      ]);

      return {
        users: totalRecords(userResult, 'users'),
        departments: totalRecords(departmentResult, 'departments'),
        doctors: totalRecords(doctorResult, 'doctors'),
        highlights: totalRecords(highlightResult, 'homepage highlights'),
        news: totalRecords(newsResult, 'news'),
        events: totalRecords(eventResult, 'events'),
        bulletins: totalRecords(bulletinResult, 'bulletins'),
        magazines: totalRecords(magazineResult, 'magazines'),
        auditReports: totalRecords(auditReportResult, 'audit reports'),
        annualReports: totalRecords(annualReportResult, 'annual reports'),
        galleryImages: totalRecords(galleryImageResult, 'gallery images'),
        galleryCategories: totalRecords(galleryCategoryResult, 'gallery categories'),
        galleryVideos: totalRecords(galleryVideoResult, 'gallery videos'),
        inquiries: totalRecords(inquiryResult, 'inquiries'),
        shivBhaveJeevanSeva: totalRecords(sevaResult, 'Shiv Bhave Jeevan Seva submissions'),
      };
    },
  };
}

export const dashboardService = createDashboardService();
