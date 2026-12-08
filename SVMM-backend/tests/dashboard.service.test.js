import { describe, expect, it, jest } from '@jest/globals';
import { createDashboardService } from '../src/services/dashboard.service.js';

function listResult(totalRecords) {
  return { meta: { totalRecords } };
}

describe('admin dashboard service', () => {
  it('returns record counts for each database-backed admin module', async () => {
    const financialReports = {
      list: jest.fn(({ report_type }) =>
        Promise.resolve(listResult(report_type === 'audit' ? 8 : 3))),
    };
    const gallery = {
      listImages: jest.fn().mockResolvedValue(listResult(17)),
      listCategories: jest.fn().mockResolvedValue(listResult(4)),
    };
    const services = {
      users: { list: jest.fn().mockResolvedValue(listResult(2)) },
      departments: { list: jest.fn().mockResolvedValue(listResult(31)) },
      doctors: { list: jest.fn().mockResolvedValue(listResult(57)) },
      highlights: { list: jest.fn().mockResolvedValue(listResult(3)) },
      news: { list: jest.fn().mockResolvedValue(listResult(5)) },
      events: { list: jest.fn().mockResolvedValue(listResult(6)) },
      bulletins: { list: jest.fn().mockResolvedValue(listResult(7)) },
      magazines: { list: jest.fn().mockResolvedValue(listResult(9)) },
      financialReports,
      gallery,
      galleryVideos: { list: jest.fn().mockResolvedValue(listResult(11)) },
      inquiries: { list: jest.fn().mockResolvedValue(listResult(12)) },
      shivBhaveJeevanSeva: { list: jest.fn().mockResolvedValue(listResult(13)) },
    };
    const dashboard = createDashboardService(services);

    await expect(dashboard.getSummary()).resolves.toEqual({
      users: 2,
      departments: 31,
      doctors: 57,
      highlights: 3,
      news: 5,
      events: 6,
      bulletins: 7,
      magazines: 9,
      auditReports: 8,
      annualReports: 3,
      galleryImages: 17,
      galleryCategories: 4,
      galleryVideos: 11,
      inquiries: 12,
      shivBhaveJeevanSeva: 13,
    });
    expect(financialReports.list).toHaveBeenNthCalledWith(1, {
      page: 1,
      limit: 1,
      report_type: 'audit',
    });
    expect(financialReports.list).toHaveBeenNthCalledWith(2, {
      page: 1,
      limit: 1,
      report_type: 'annual',
    });
    expect(gallery.listImages).toHaveBeenCalledWith({ page: 1, limit: 1 });
    expect(gallery.listCategories).toHaveBeenCalledWith({ page: 1, limit: 1 });
  });

  it('throws when a module returns an invalid count', async () => {
    const dashboard = createDashboardService({
      users: { list: jest.fn().mockResolvedValue({ meta: {} }) },
      departments: { list: jest.fn().mockResolvedValue(listResult(0)) },
      doctors: { list: jest.fn().mockResolvedValue(listResult(0)) },
      highlights: { list: jest.fn().mockResolvedValue(listResult(0)) },
      news: { list: jest.fn().mockResolvedValue(listResult(0)) },
      events: { list: jest.fn().mockResolvedValue(listResult(0)) },
      bulletins: { list: jest.fn().mockResolvedValue(listResult(0)) },
      magazines: { list: jest.fn().mockResolvedValue(listResult(0)) },
      financialReports: { list: jest.fn().mockResolvedValue(listResult(0)) },
      gallery: {
        listImages: jest.fn().mockResolvedValue(listResult(0)),
        listCategories: jest.fn().mockResolvedValue(listResult(0)),
      },
      galleryVideos: { list: jest.fn().mockResolvedValue(listResult(0)) },
      inquiries: { list: jest.fn().mockResolvedValue(listResult(0)) },
      shivBhaveJeevanSeva: { list: jest.fn().mockResolvedValue(listResult(0)) },
    });

    await expect(dashboard.getSummary()).rejects.toThrow(
      'The users list did not return a valid record count',
    );
  });
});
